// MCP-UI host for Nessie's chat UI (renderer).
// Renders MCP-UI UIResource payloads (ui://...) with the official <ui-resource-renderer>
// web component from @mcp-ui/client (bundled in ./vendor/) and handles its onUIAction events:
// prompt, notify, link, intent, tool.
import './vendor/mcp-ui-resource-renderer.js';

const OPEN = '[[MCP_UI]]';
const CLOSE = '[[/MCP_UI]]';
const BLOCK_RE = /\[\[MCP_UI\]\]\s*([\s\S]*?)\s*\[\[\/MCP_UI\]\]/g;

function decodeBlob(b) {
  try { return decodeURIComponent(escape(atob(String(b)))); } catch { try { return atob(String(b)); } catch { return ''; } }
}

export function normalizeResource(item) {
  if (!item || typeof item !== 'object') return null;
  const r = item.resource && typeof item.resource === 'object' ? item.resource : item;
  const uri = typeof r.uri === 'string' ? r.uri : '';
  if (!uri.startsWith('ui://')) return null;
  const mime = String(r.mimeType || 'text/html').toLowerCase();
  const text = typeof r.text === 'string' ? r.text : (typeof r.blob === 'string' ? decodeBlob(r.blob) : '');
  const trimmed = text.trim();
  const isUrl = /^https?:\/\/\S+$/i.test(trimmed);
  if (mime === 'text/uri-list') return isUrl ? { uri, mimeType: 'text/uri-list', text: trimmed } : null;
  if (mime.startsWith('text/html')) {
    // @mcp-ui/server v6 externalUrl resources: profile mime + bare URL as text.
    if (isUrl && mime !== 'text/html' && trimmed.length < 2048) return { uri, mimeType: 'text/uri-list', text: trimmed };
    if (!text) return null;
    return { uri, mimeType: 'text/html', text };
  }
  return null;
}

function collect(value, out, depth = 0) {
  if (!value || depth > 6) return out;
  if (Array.isArray(value)) { for (const v of value) collect(v, out, depth + 1); return out; }
  if (typeof value !== 'object') return out;
  if ((value.type === 'resource' && value.resource) || (typeof value.uri === 'string' && value.uri.startsWith('ui://'))) {
    const n = normalizeResource(value);
    if (n) out.push(n);
    return out;
  }
  for (const k of ['content', 'result', 'results', 'structuredContent', 'resources', 'contents', 'uiResources']) {
    if (value[k]) collect(value[k], out, depth + 1);
  }
  return out;
}

function parseJson(s) {
  try { return JSON.parse(s); } catch {}
  try { return JSON.parse(String(s).replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '')); } catch {}
  return undefined;
}

// Returns { text, resources, hasBlocks }. Text has the [[MCP_UI]] blocks removed.
export function splitMcpUi(text) {
  const src = String(text ?? '');
  if (!src.includes(OPEN)) return { text: src, resources: [], hasBlocks: false };
  const resources = [];
  let clean = src.replace(BLOCK_RE, (_m, body) => {
    const parsed = parseJson(body);
    if (parsed !== undefined) {
      const found = collect(parsed, []);
      if (!found.length) { const n = normalizeResource(parsed); if (n) found.push(n); }
      resources.push(...found);
    }
    return '';
  });
  const i = clean.indexOf(OPEN);
  if (i >= 0) {
    const parsed = parseJson(clean.slice(i + OPEN.length).replace(CLOSE, ''));
    if (parsed !== undefined) { resources.push(...collect(parsed, [])); clean = clean.slice(0, i); }
  }
  return { text: clean.replace(/\n{3,}/g, '\n\n').trim(), resources, hasBlocks: true };
}

// Make HTML cards report their height (ui-size-change) so the sandboxed iframe fits its content.
const AUTOSIZE_SCRIPT = `<script>(function(){function s(){try{var h=Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0);window.parent.postMessage({type:'ui-size-change',payload:{height:h+4}},'*');}catch(e){}}window.addEventListener('load',s);document.addEventListener('DOMContentLoaded',s);[60,250,800,2000].forEach(function(t){setTimeout(s,t);});try{new ResizeObserver(s).observe(document.documentElement);}catch(e){}window.addEventListener('resize',s);})();<\/script>`;
export function withAutoSize(resource) {
  if (!resource || resource.mimeType !== 'text/html') return resource;
  const html = String(resource.text || '');
  if (html.includes('data-nessie-autosize')) return resource;
  const tag = AUTOSIZE_SCRIPT.replace('<script>', '<script data-nessie-autosize>');
  const i = html.toLowerCase().lastIndexOf('</body>');
  return { ...resource, text: i >= 0 ? html.slice(0, i) + tag + html.slice(i) : html + tag };
}

let handlers = {};
export function setMcpUiHandlers(h) { handlers = { ...handlers, ...(h || {}) }; }

let toastTimer = null;
export function mcpUiToast(message, ms = 4500) {
  let t = document.getElementById('mcp-ui-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'mcp-ui-toast';
    document.body.appendChild(t);
  }
  t.textContent = String(message ?? '');
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

function note(card, text) {
  let n = card.querySelector('.mcp-ui-note');
  if (!n) { n = document.createElement('div'); n.className = 'mcp-ui-note'; card.appendChild(n); }
  n.textContent = text;
}

async function handleAction(action, card) {
  const a = action && typeof action === 'object' ? action : {};
  const p = a.payload && typeof a.payload === 'object' ? a.payload : {};
  try {
    switch (a.type) {
      case 'prompt': {
        const prompt = String(p.prompt || '').trim();
        if (!prompt) return { ok: false, error: 'empty prompt' };
        note(card, 'Prompt sent: ' + prompt);
        return handlers.prompt ? await handlers.prompt(prompt) : { ok: false };
      }
      case 'notify': {
        mcpUiToast(p.message || 'Notification from MCP-UI card');
        return { ok: true };
      }
      case 'link': {
        const url = String(p.url || '');
        if (!/^https?:\/\//i.test(url)) { mcpUiToast('Blocked non-web link from MCP-UI card.'); return { ok: false, error: 'blocked' }; }
        const res = await window.companionAPI.mcpUiOpenLink(url);
        mcpUiToast(res && res.ok ? 'Opened link: ' + url : 'Could not open link: ' + ((res && res.error) || 'unknown error'));
        return res;
      }
      case 'tool': {
        const toolName = String(p.toolName || '');
        if (!toolName) return { ok: false, error: 'missing toolName' };
        note(card, 'Running tool: ' + toolName + '…');
        const res = await handlers.tool?.(toolName, p.params || {}, card);
        note(card, 'Tool ' + toolName + (res && res.denied ? ' denied.' : ' finished.'));
        return res;
      }
      case 'intent': {
        const intent = String(p.intent || '');
        if (intent === 'show_time') { mcpUiToast('It is ' + new Date().toLocaleTimeString() + '.'); return { ok: true }; }
        note(card, 'Intent: ' + intent);
        const prompt = `[MCP-UI intent] ${intent} ${JSON.stringify(p.params || {})}`;
        return handlers.prompt ? await handlers.prompt(prompt) : { ok: true };
      }
      default:
        return { ok: false, error: 'unknown action' };
    }
  } catch (e) {
    mcpUiToast('MCP-UI action failed: ' + (e && e.message || e));
    return { ok: false, error: String(e && e.message || e) };
  }
}

function renderResource(resource, container) {
  const card = document.createElement('div');
  card.className = 'mcp-ui-card';
  card.dataset.uri = resource.uri;
  card.dataset.mime = resource.mimeType;
  const head = document.createElement('div');
  head.className = 'mcp-ui-head';
  head.textContent = 'MCP-UI · ' + resource.uri + (resource.mimeType === 'text/uri-list' ? ' · ' + resource.text : '');
  card.appendChild(head);
  const el = document.createElement('ui-resource-renderer');
  el.setAttribute('resource', JSON.stringify(withAutoSize(resource)));
  el.setAttribute('html-props', JSON.stringify({
    autoResizeIframe: { height: true },
    style: { width: '100%', minHeight: resource.mimeType === 'text/uri-list' ? '260px' : '80px', border: '0', borderRadius: '8px', background: '#0b1a2e' },
    iframeProps: { referrerPolicy: 'no-referrer' },
  }));
  el.addEventListener('onUIAction', (ev) => {
    const detail = Array.isArray(ev.detail) ? ev.detail[0] : ev.detail;
    handleAction(detail, card);
  });
  card.appendChild(el);
  container.appendChild(card);
  return card;
}

// Called for every chat bubble. If the text carries [[MCP_UI]] blocks, strip them from the
// bubble text and draw the interactive cards right after the bubble.
export function decorateMessage(div, role, text) {
  const split = splitMcpUi(text);
  if (!split.hasBlocks) return div;
  div.mcpUiRaw = String(text ?? '');
  const by = div.querySelector('.msg-by');
  div.textContent = split.text || (split.resources.length ? '' : '[MCP-UI]');
  if (!div.textContent && !split.resources.length) div.textContent = '[MCP-UI]';
  if (by) div.appendChild(by);
  if (split.resources.length) {
    const wrap = document.createElement('div');
    wrap.className = 'mcp-ui-wrap';
    for (const r of split.resources) renderResource(r, wrap);
    div.mcpUiWrap = wrap;
    // place after the bubble once it is in the log
    queueMicrotask(() => {
      if (div.parentNode) div.after(wrap);
      const log = div.closest('.chat-log');
      if (log) log.scrollTop = log.scrollHeight;
    });
  } else if (!split.text) {
    div.textContent = '[MCP-UI card could not be read]';
  }
  return div;
}

export function renderResourcesAfter(div, resources) {
  if (!resources || !resources.length) return;
  const wrap = document.createElement('div');
  wrap.className = 'mcp-ui-wrap';
  for (const r of resources) { const n = normalizeResource(r); if (n) renderResource(n, wrap); }
  queueMicrotask(() => { if (div.parentNode) div.after(wrap); });
}

// Find UIResources embedded in a tool result (MCP tool responses, JSON printed by a command).
export function findUiResourcesInText(text) {
  const src = String(text ?? '');
  if (!src.includes('ui://')) return [];
  const out = splitMcpUi(src).resources.slice();
  const starts = [];
  for (let i = 0; i < src.length; i++) if (src[i] === '{') starts.push(i);
  const seen = new Set(out.map((r) => r.uri + '|' + r.text.length));
  for (const s of starts.slice(0, 400)) {
    // balanced-brace scan
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let i = s; i < src.length && i - s < 600000; i++) {
      const c = src[i];
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) continue;
    const chunk = src.slice(s, end + 1);
    if (!chunk.includes('ui://')) continue;
    const parsed = parseJson(chunk);
    if (parsed === undefined) continue;
    for (const r of collect(parsed, [])) {
      const k = r.uri + '|' + r.text.length;
      if (!seen.has(k)) { seen.add(k); out.push(r); }
    }
  }
  return out;
}

// MCP-UI support for Nessie (main process).
// Uses @mcp-ui/server createUIResource to build UIResource payloads and extracts UIResources
// from model replies ([[MCP_UI]]...[[/MCP_UI]] blocks) and MCP tool results.
const mcpUiServer = require('@mcp-ui/server');

const OPEN = '[[MCP_UI]]';
const CLOSE = '[[/MCP_UI]]';
const BLOCK_RE = /\[\[MCP_UI\]\]([\s\S]*?)\[\[\/MCP_UI\]\]/g;
const MAX_HTML = 400000;

function decodeBlob(b) {
  try { return Buffer.from(String(b), 'base64').toString('utf8'); } catch { return ''; }
}

// Accepts a UIResource ({type:'resource', resource:{...}}) or a bare resource object.
// Returns a renderer-ready resource { uri, mimeType: 'text/html' | 'text/uri-list', text } or null.
function normalizeResource(item) {
  if (!item || typeof item !== 'object') return null;
  const r = item.resource && typeof item.resource === 'object' ? item.resource : item;
  const uri = typeof r.uri === 'string' ? r.uri : '';
  if (!uri.startsWith('ui://')) return null;
  let mime = String(r.mimeType || 'text/html').toLowerCase();
  let text = typeof r.text === 'string' ? r.text : (typeof r.blob === 'string' ? decodeBlob(r.blob) : '');
  const trimmed = text.trim();
  const isUrl = /^https?:\/\/\S+$/i.test(trimmed);
  if (mime === 'text/uri-list' || (isUrl && /^https?:\/\//i.test(uri.slice(5)) === false && isUrl && !/[<]/.test(trimmed) && (item.__external === true || r.__external === true))) {
    if (!isUrl) return null;
    return { uri, mimeType: 'text/uri-list', text: trimmed };
  }
  if (mime.startsWith('text/html')) {
    // @mcp-ui/server v6 labels externalUrl resources text/html;profile=mcp-app with the URL as text.
    if (isUrl && mime !== 'text/html' && trimmed.length < 2048) return { uri, mimeType: 'text/uri-list', text: trimmed };
    if (!text || text.length > MAX_HTML) return null;
    return { uri, mimeType: 'text/html', text };
  }
  return null;
}

function safeJson(s) {
  try { return JSON.parse(s); } catch {}
  // tolerate code fences inside the block
  try { return JSON.parse(String(s).replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '')); } catch {}
  return undefined;
}

// Pull UIResources out of MCP tool results: content[] entries, structuredContent, _meta.ui, or nested arrays.
function extractFromToolResult(result, out = [], depth = 0) {
  if (!result || depth > 6) return out;
  if (Array.isArray(result)) { for (const x of result) extractFromToolResult(x, out, depth + 1); return out; }
  if (typeof result !== 'object') return out;
  if (result.type === 'resource' && result.resource) {
    const n = normalizeResource(result);
    if (n) out.push(n);
    return out;
  }
  if (typeof result.uri === 'string' && result.uri.startsWith('ui://')) {
    const n = normalizeResource(result);
    if (n) out.push(n);
    return out;
  }
  for (const k of ['content', 'result', 'results', 'structuredContent', 'resources', 'contents', 'uiResources']) {
    if (result[k]) extractFromToolResult(result[k], out, depth + 1);
  }
  return out;
}

// Split reply text into display text + UI resources (blocks removed from the text).
function extractBlocks(text) {
  const src = String(text || '');
  const resources = [];
  if (!src.includes(OPEN)) return { text: src, resources };
  let clean = src.replace(BLOCK_RE, (_m, body) => {
    const parsed = safeJson(body);
    if (parsed !== undefined) {
      const found = [];
      extractFromToolResult(parsed, found);
      if (!found.length) { const n = normalizeResource(parsed); if (n) found.push(n); }
      resources.push(...found);
    }
    return '';
  });
  // Unterminated block (model forgot the closing tag): try to parse the rest.
  const i = clean.indexOf(OPEN);
  if (i >= 0) {
    const parsed = safeJson(clean.slice(i + OPEN.length));
    if (parsed !== undefined) {
      const found = [];
      extractFromToolResult(parsed, found);
      resources.push(...found);
      clean = clean.slice(0, i);
    }
  }
  return { text: clean.replace(/\n{3,}/g, '\n\n').trim(), resources };
}

function block(resource) {
  return `${OPEN}${JSON.stringify({ type: 'resource', resource })}\n${CLOSE}`;
}

const DEMO_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  body{margin:0;padding:12px;font-family:system-ui,sans-serif;background:#0b1a2e;color:#e6f7ff}
  h3{margin:0 0 6px;font-size:15px;color:#7dd3fc}
  p{margin:0 0 10px;font-size:12px;color:#cbd5e1}
  .row{display:flex;flex-wrap:wrap;gap:6px}
  button{background:#0284c7;color:#fff;border:0;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer}
  button:hover{background:#0ea5e9}
  #status{margin-top:8px;font-size:11px;color:#94a3b8}
</style></head><body>
  <h3>MCP-UI demo card</h3>
  <p>This interactive card was built with <code>@mcp-ui/server</code> <code>createUIResource</code> and drawn by <code>&lt;ui-resource-renderer&gt;</code> from <code>@mcp-ui/client</code>.</p>
  <div class="row">
    <button data-a="prompt">Ask Nessie</button>
    <button data-a="notify">Notify</button>
    <button data-a="link">Open link</button>
    <button data-a="tool">Run tool</button>
    <button data-a="intent">Intent</button>
  </div>
  <div id="status">Waiting for a click…</div>
  <script>
    var n = 0;
    function send(type, payload) {
      var id = 'demo-' + (++n);
      window.parent.postMessage({ type: type, payload: payload, messageId: id }, '*');
      document.getElementById('status').textContent = 'Sent ' + type + ' action to Nessie.';
    }
    document.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.a;
        if (a === 'prompt') send('prompt', { prompt: 'Say hello from the MCP-UI demo in one short sentence.' });
        if (a === 'notify') send('notify', { message: 'MCP-UI notify action works.' });
        if (a === 'link') send('link', { url: 'https://github.com/MCP-UI-Org/mcp-ui' });
        if (a === 'tool') send('tool', { toolName: 'system_health', params: {} });
        if (a === 'intent') send('intent', { intent: 'show_time', params: {} });
      };
    });
    window.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'ui-message-response') document.getElementById('status').textContent = 'Nessie handled it.';
    });
    window.parent.postMessage({ type: 'ui-lifecycle-iframe-ready' }, '*');
    setTimeout(function () {
      window.parent.postMessage({ type: 'ui-size-change', payload: { height: document.body.scrollHeight + 8 } }, '*');
    }, 50);
  </script>
</body></html>`;

function demoResources() {
  const card = mcpUiServer.createUIResource({
    uri: 'ui://nessie/mcp-ui-demo',
    content: { type: 'rawHtml', htmlString: DEMO_HTML },
    encoding: 'text',
  });
  const ext = mcpUiServer.createUIResource({
    uri: 'ui://nessie/mcp-ui-demo-external',
    content: { type: 'externalUrl', iframeUrl: 'https://example.com/' },
    encoding: 'text',
  });
  return [normalizeResource(card), normalizeResource(ext)].filter(Boolean);
}

function demoReply() {
  const res = demoResources();
  const text = 'Here is the MCP-UI demo: an interactive card (try its buttons) plus an embedded external page.';
  return { text: [text, ...res.map(block)].join('\n'), toolCall: null, answeredBy: 'mcp-ui', answeredByLabel: 'MCP-UI demo' };
}

function isDemoRequest(message) {
  const m = String(message || '').trim().replace(/^(hey |ok |okay )?nessie[,!.]?\s*/i, '').trim();
  return /^\/?(?:mcp[- ]?ui)(?:\s+demo)?[!.?]*$/i.test(m)
    || /^(?:please\s+)?(?:show|run|open|test|give me|display)(?:\s+me)?(?:\s+the|\s+an?)?\s+mcp[- ]?ui(?:\s+demo|\s+card|\s+test)?[!.?]*$/i.test(m);
}

function isAllowedLink(url) {
  try { const u = new URL(String(url)); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; }
}

module.exports = { normalizeResource, extractBlocks, extractFromToolResult, demoResources, demoReply, isDemoRequest, isAllowedLink, block, OPEN, CLOSE };

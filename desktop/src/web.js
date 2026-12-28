// Lightweight zero-dependency web search & web fetch for Nessie (Ollama, Gemini, Grok).
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function cleanDdgUrl(raw) {
  let u = decodeEntities(String(raw || '').trim());
  if (u.startsWith('//')) u = 'https:' + u;
  try {
    const parsed = new URL(u, 'https://duckduckgo.com');
    const uddg = parsed.searchParams.get('uddg');
    if (uddg) return uddg;
    return parsed.href;
  } catch {
    return u;
  }
}

async function fetchText(url, timeoutMs = 12000, maxBytes = 1500000) {
  const res = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': UA,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  const ct = String(res.headers.get('content-type') || '');
  const buf = Buffer.from(await res.arrayBuffer());
  const truncated = buf.length > maxBytes;
  const text = (truncated ? buf.subarray(0, maxBytes) : buf).toString('utf8');
  return { ok: res.ok, status: res.status, url: res.url || url, contentType: ct, text, truncated };
}

function parseDdgHtml(html, limit) {
  const results = [];
  const blockRe = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  const snipRe = /<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>|<div[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/div>/gi;
  const snips = [];
  let sm;
  while ((sm = snipRe.exec(html))) snips.push(stripTags(sm[1] || sm[2] || ''));
  let m;
  let idx = 0;
  while ((m = blockRe.exec(html)) && results.length < limit) {
    const url = cleanDdgUrl(m[1]);
    const title = stripTags(m[2]);
    if (!title || !url || url.includes('duckduckgo.com/y.js')) { idx++; continue; }
    results.push({ title, url, snippet: snips[idx] || '' });
    idx++;
  }
  return results;
}

function parseDdgLite(html, limit) {
  const results = [];
  const linkRe = /<a[^>]*class=['"]result-link['"][^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/gi;
  const snipRe = /<td[^>]*class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/gi;
  const snips = [];
  let sm;
  while ((sm = snipRe.exec(html))) snips.push(stripTags(sm[1]));
  let m;
  let idx = 0;
  while ((m = linkRe.exec(html)) && results.length < limit) {
    const url = cleanDdgUrl(m[1]);
    const title = stripTags(m[2]);
    if (!title || !url) { idx++; continue; }
    results.push({ title, url, snippet: snips[idx] || '' });
    idx++;
  }
  return results;
}

async function webSearch({ query, limit } = {}) {
  const q = String(query || '').trim();
  if (!q) return { ok: false, error: 'Empty search query.' };
  const cap = Math.min(Math.max(Number(limit) || 6, 1), 10);
  try {
    // 1. DuckDuckGo HTML
    try {
      const r1 = await fetchText(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, 12000);
      const res1 = parseDdgHtml(r1.text, cap);
      if (res1.length) return { ok: true, engine: 'duckduckgo', query: q, count: res1.length, results: res1 };
    } catch {}

    // 2. DuckDuckGo Lite fallback
    try {
      const r2 = await fetchText(`https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(q)}`, 12000);
      const res2 = parseDdgLite(r2.text, cap);
      if (res2.length) return { ok: true, engine: 'duckduckgo-lite', query: q, count: res2.length, results: res2 };
    } catch {}

    // 3. Wikipedia OpenSearch fallback
    const r3 = await fetchText(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=${cap}&format=json`, 10000);
    const data = JSON.parse(r3.text);
    const titles = data[1] || [];
    const descs = data[2] || [];
    const urls = data[3] || [];
    const results = titles.map((t, i) => ({ title: t, url: urls[i] || '', snippet: descs[i] || '' }));
    return { ok: true, engine: 'wikipedia-fallback', query: q, count: results.length, results };
  } catch (e) {
    return { ok: false, query: q, error: e.message || String(e) };
  }
}

function htmlToReadable(html, baseUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : '';

  // Collect useful links before stripping
  const links = [];
  const seen = new Set();
  const linkRe = /<a[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let lm;
  while ((lm = linkRe.exec(html)) && links.length < 20) {
    const text = stripTags(lm[2]).slice(0, 80);
    if (!text || text.length < 2) continue;
    try {
      const abs = new URL(decodeEntities(lm[1]), baseUrl).href;
      if (!/^https?:\/\//i.test(abs) || seen.has(abs)) continue;
      seen.add(abs);
      links.push({ text, url: abs });
    } catch {}
  }

  let body = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<!--([\s\S]*?)-->/g, ' ')
    .replace(/<\/?(p|div|br|li|tr|h[1-6]|section|article|blockquote|pre)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  body = decodeEntities(body)
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { title, text: body, links };
}

async function webFetch({ url, maxChars } = {}) {
  let u = String(url || '').trim();
  if (!u) return { ok: false, error: 'Missing url.' };
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  const cap = Math.min(Math.max(Number(maxChars) || 10000, 500), 30000);
  try {
    const r = await fetchText(u, 15000, 2000000);
    if (!r.ok) return { ok: false, url: r.url, status: r.status, error: `HTTP ${r.status}` };
    if (/html|xml/i.test(r.contentType) || /^\s*</.test(r.text)) {
      const parsed = htmlToReadable(r.text, r.url);
      const truncated = parsed.text.length > cap;
      return {
        ok: true,
        url: r.url,
        status: r.status,
        title: parsed.title,
        content: parsed.text.slice(0, cap),
        truncated,
        links: parsed.links,
      };
    }
    const truncated = r.text.length > cap;
    return { ok: true, url: r.url, status: r.status, contentType: r.contentType, content: r.text.slice(0, cap), truncated };
  } catch (e) {
    return { ok: false, url: u, error: e.message || String(e) };
  }
}

module.exports = { webSearch, webFetch };

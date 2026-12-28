// Nessie extras: persistent memory, clipboard, local file read/search, Chrome, system health, notes.
// Read-only or writes only inside ~/.local/share/desktop-companion. No shell interpolation.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile, spawn } = require('child_process');

const DATA_DIR = path.join(os.homedir(), '.local', 'share', 'nessie-companion');
const MEM_FILE = path.join(DATA_DIR, 'memory.json');
const NOTES_FILE = path.join(DATA_DIR, 'notes.md');
const HOME = os.homedir();

function ensureDir() { fs.mkdirSync(DATA_DIR, { recursive: true }); }
function run(bin, args, { input, timeout = 8000 } = {}) {
  return new Promise((resolve) => {
    const child = execFile(bin, args, { timeout, maxBuffer: 4 * 1024 * 1024, env: process.env }, (err, stdout, stderr) => {
      resolve({ ok: !err, stdout: String(stdout || ''), stderr: String(stderr || (err ? err.message : '')) });
    });
    if (input != null) { try { child.stdin.end(String(input)); } catch {} }
  });
}
const cap = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n) + '\n…[truncated]' : s; };
const nowET = () => new Date().toLocaleString('en-US', { timeZone: 'America/New_York' });

// ---------- Memory ----------
function loadMemory() {
  try { const j = JSON.parse(fs.readFileSync(MEM_FILE, 'utf8')); return Array.isArray(j.facts) ? j.facts : []; } catch { return []; }
}
function saveMemory(facts) {
  ensureDir();
  const tmp = MEM_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ facts }, null, 2));
  fs.renameSync(tmp, MEM_FILE);
}
function memoryRemember({ fact, text } = {}) {
  const f = String(fact || text || '').trim().replace(/\s+/g, ' ').slice(0, 300);
  if (!f) return { ok: false, error: 'Nothing to remember.' };
  const facts = loadMemory();
  if (facts.some((x) => x.text.toLowerCase() === f.toLowerCase())) return { ok: true, message: 'Already remembered.', fact: f };
  facts.push({ id: Date.now().toString(36), text: f, at: new Date().toISOString() });
  saveMemory(facts.slice(-200));
  return { ok: true, message: 'Remembered.', fact: f };
}
function memoryRecall({ query } = {}) {
  const facts = loadMemory();
  const q = String(query || '').toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  let out = facts;
  if (q.length) {
    const scored = facts.map((x) => ({ x, s: q.filter((w) => x.text.toLowerCase().includes(w)).length })).filter((o) => o.s > 0);
    if (scored.length) out = scored.sort((a, b) => b.s - a.s).map((o) => o.x);
  }
  return { ok: true, count: out.length, facts: out.slice(-30).map((x) => x.text) };
}
function memoryForget({ query, fact } = {}) {
  const q = String(query || fact || '').trim().toLowerCase();
  if (!q) return { ok: false, error: 'Say what to forget.' };
  const facts = loadMemory();
  const keep = facts.filter((x) => !x.text.toLowerCase().includes(q) && x.id !== q);
  saveMemory(keep);
  return { ok: true, removed: facts.length - keep.length };
}
function memoryPromptBlock(maxChars = 700) {
  const facts = loadMemory();
  if (!facts.length) return '';
  let out = '';
  for (let i = facts.length - 1; i >= 0; i--) {
    const line = '- ' + facts[i].text + '\n';
    if (out.length + line.length > maxChars) break;
    out = line + out;
  }
  return out ? '\nThings the user asked you to remember:\n' + out.trimEnd() : '';
}

// ---------- Notes ----------
function noteAdd({ text, note } = {}) {
  const t = String(text || note || '').trim();
  if (!t) return { ok: false, error: 'Empty note.' };
  ensureDir();
  fs.appendFileSync(NOTES_FILE, '- [' + nowET() + ' ET] ' + t.replace(/\s*\n\s*/g, ' ') + '\n');
  return { ok: true, message: 'Note saved.', note: t };
}
function notesList({ query } = {}) {
  let lines = [];
  try { lines = fs.readFileSync(NOTES_FILE, 'utf8').split('\n').filter(Boolean); } catch {}
  const q = String(query || '').toLowerCase().trim();
  if (q) lines = lines.filter((l) => l.toLowerCase().includes(q));
  return { ok: true, count: lines.length, notes: lines.slice(-25) };
}

// ---------- Clipboard ----------
async function clipboardRead() {
  const r = await run('wl-paste', ['--no-newline'], { timeout: 4000 });
  if (!r.ok && !r.stdout) return { ok: false, error: r.stderr.trim() || 'Clipboard empty or unavailable.' };
  return { ok: true, text: cap(r.stdout, 3000) || '(clipboard is empty)' };
}
async function clipboardWrite({ text } = {}) {
  const t = String(text ?? '');
  if (!t) return { ok: false, error: 'Nothing to copy.' };
  const r = await run('wl-copy', [], { input: t, timeout: 4000 });
  return r.ok ? { ok: true, message: 'Copied ' + t.length + ' characters to the clipboard.' } : { ok: false, error: r.stderr };
}

// ---------- Local files (read-only, inside home) ----------
const SECRET_RE = /(^|\/)(\.ssh|\.gnupg|shadow|id_rsa|id_ed25519|\.env|keyring|credentials?|secrets?|token)(\/|$|\.|-|_)/i;
function sandboxRoot() {
  let d = String(process.env.SANDBOX_DIR || '').trim();
  if (d.startsWith('~/')) d = path.join(HOME, d.slice(2));
  return d || path.join(__dirname, '..', 'sandbox');
}
function resolveHome(p) {
  let s = String(p || '').trim() || HOME;
  if (s === '~') s = HOME;
  if (s.startsWith('~/')) s = path.join(HOME, s.slice(2));
  s = s.replace(/^\/home\/[^\/]+(?=\/|$)/, HOME);
  const abs = path.resolve(HOME, s);
  if (abs !== HOME && !abs.startsWith(HOME + path.sep)) return null;
  return abs;
}
async function localReadFile({ path: p } = {}) {
  const abs = resolveHome(p);
  if (!abs) return { ok: false, error: 'Only files in your home folder can be read.' };
  if (SECRET_RE.test(abs)) return { ok: false, error: 'That looks like a secret/credential file; I will not read it.' };
  let st;
  try { st = fs.statSync(abs); } catch { return { ok: false, error: 'Not found: ' + abs }; }
  if (st.isDirectory()) return localListDir({ path: abs });
  if (/\.pdf$/i.test(abs)) {
    const r = await run('pdftotext', ['-l', '10', abs, '-'], { timeout: 15000 });
    return { ok: r.ok, path: abs, content: cap(r.stdout, 3500), error: r.ok ? undefined : r.stderr };
  }
  const fd = fs.openSync(abs, 'r');
  const buf = Buffer.alloc(Math.min(st.size, 200000));
  fs.readSync(fd, buf, 0, buf.length, 0);
  fs.closeSync(fd);
  if (buf.subarray(0, 4096).includes(0)) return { ok: true, path: abs, size: st.size, content: '(binary file)' };
  return { ok: true, path: abs, size: st.size, content: cap(buf.toString('utf8'), 3500) };
}
async function localListDir({ path: p } = {}) {
  const abs = resolveHome(p);
  if (!abs) return { ok: false, error: 'Only folders in your home folder can be listed.' };
  try {
    const entries = fs.readdirSync(abs, { withFileTypes: true }).filter((d) => !d.name.startsWith('.')).slice(0, 150)
      .map((d) => d.name + (d.isDirectory() ? '/' : ''));
    return { ok: true, path: abs, entries };
  } catch (e) { return { ok: false, error: e.message }; }
}
async function localSearchFiles({ query, path: p } = {}) {
  const q = String(query || '').trim();
  if (!q) return { ok: false, error: 'Empty search.' };
  const root = resolveHome(p);
  if (!root) return { ok: false, error: 'Only your home folder can be searched.' };
  const safe = q.replace(/[*?\[\]\/]/g, '');
  const r = await run('find', [root, '-maxdepth', '6', '(', '-name', '.*', '-o', '-name', 'node_modules', ')', '-prune', '-o', '-iname', '*' + safe + '*', '-print'], { timeout: 15000 });
  let hits = r.stdout.split('\n').filter(Boolean);
  let content = [];
  if (hits.length < 5 && q.length >= 3) {
    const g = await run('grep', ['-rIl', '--exclude-dir=.*', '--exclude-dir=node_modules', '-m', '1', '-F', '--', q, root], { timeout: 15000 });
    content = g.stdout.split('\n').filter(Boolean).filter((h) => !SECRET_RE.test(h)).slice(0, 15);
  }
  hits = hits.filter((h) => !SECRET_RE.test(h)).slice(0, 25);
  return { ok: true, query: q, nameMatches: hits, contentMatches: content };
}

// ---------- Save a file to the user's real folders (Desktop, Downloads, etc.) ----------
const USER_FOLDERS = {
  desktop: path.join(HOME, 'Desktop'),
  downloads: path.join(HOME, 'Downloads'),
  documents: path.join(HOME, 'Documents'),
  pictures: path.join(HOME, 'Pictures'),
  music: path.join(HOME, 'Music'),
  videos: path.join(HOME, 'Videos'),
  home: HOME,
};
function safeBaseName(n) {
  let b = String(n || '').replace(/[\x00-\x1f]/g, '').replace(/.*[\/]/, '').replace(/^\.+/, '').trim();
  return b || ('nessie-' + Date.now());
}
function resolveInputFile(p) {
  let s = String(p || '').trim();
  if (!s) return null;
  const direct = resolveHome(s);
  if (direct && fs.existsSync(direct)) return direct;
  const sb = path.resolve(sandboxRoot(), s);
  if (sb.startsWith(sandboxRoot() + path.sep) && fs.existsSync(sb)) return sb;
  return direct;
}
// Put a real file where the user can see it. folder: desktop|downloads|documents|pictures|music|videos|home.
// Provide content (text to write) OR from (a path to copy, e.g. a sandbox file). Writes to his ACTUAL folders, not the sandbox.
async function saveToFolder({ folder, name, content, from, append } = {}) {
  const key = String(folder || 'desktop').toLowerCase().replace(/[^a-z]/g, '').replace(/folder$/, '');
  const dest = USER_FOLDERS[key];
  if (!dest) return { ok: false, error: 'Unknown folder "' + folder + '". Use: desktop, downloads, documents, pictures, music, videos, or home.' };
  try { fs.mkdirSync(dest, { recursive: true }); } catch (e) { return { ok: false, error: e.message }; }
  let src = from ? String(from).trim() : '';
  if (src) src = resolveInputFile(src) || src;
  const fname = safeBaseName(name || (src ? path.basename(src) : ''));
  const target = path.join(dest, fname);
  try {
    if (src) {
      if (!fs.existsSync(src)) return { ok: false, error: 'Source not found: ' + from };
      if (fs.statSync(src).isDirectory()) return { ok: false, error: 'Source is a folder, not a file: ' + from };
      fs.copyFileSync(src, target);
    } else if (content != null) {
      const data = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
      if (append === true || String(append).toLowerCase() === 'true') fs.appendFileSync(target, data);
      else fs.writeFileSync(target, data);
    } else {
      return { ok: false, error: 'Provide content (text to write) or from (a file path to copy).' };
    }
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, path: target, size, message: 'Saved to ' + target };
  } catch (e) { return { ok: false, error: e.message }; }
}

// ---------- File conversion (ffmpeg, magick, pandoc, poppler, libreoffice) ----------
const MEDIA_EXTS = new Set(['mp4', 'mkv', 'webm', 'mov', 'avi', 'm4v', 'flv', 'ts', 'wmv', 'mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac', 'opus', 'wma']);
const IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'bmp', 'tiff', 'tif', 'gif', 'ico', 'heic', 'avif', 'svg']);
const OFFICE_EXTS = new Set(['doc', 'docx', 'odt', 'rtf', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx', 'odp']);
const PANDOC_EXTS = new Set(['md', 'markdown', 'rst', 'tex', 'latex', 'html', 'htm', 'epub', 'org', 'txt', 'docx', 'odt', 'rtf']);

async function convertFile({ input, output_format, output_folder, output_name } = {}) {
  const src = resolveInputFile(input);
  if (!src) return { ok: false, error: 'Input path must be inside your home folder or sandbox.' };
  if (SECRET_RE.test(src)) return { ok: false, error: 'Refusing to convert a secret/credential file.' };
  let st;
  try { st = fs.statSync(src); } catch { return { ok: false, error: 'Input file not found: ' + input }; }
  if (st.isDirectory()) return { ok: false, error: 'Input is a directory, not a file: ' + src };

  const fmt = String(output_format || '').trim().toLowerCase().replace(/^\./, '').replace(/[^a-z0-9]/g, '');
  if (!fmt) return { ok: false, error: 'Provide output_format (e.g. mp4, mp3, png, jpg, pdf, txt, docx, html).' };

  let destDir = path.dirname(src);
  if (output_folder) {
    const key = String(output_folder).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/folder$/, '');
    if (!USER_FOLDERS[key]) return { ok: false, error: 'Unknown output_folder "' + output_folder + '". Use desktop, downloads, documents, pictures, music, videos, or home.' };
    destDir = USER_FOLDERS[key];
  }
  try { fs.mkdirSync(destDir, { recursive: true }); } catch (e) { return { ok: false, error: e.message }; }

  const inExt = path.extname(src).toLowerCase().replace(/^\./, '');
  const baseNoExt = path.basename(src, path.extname(src));
  let outName = output_name ? safeBaseName(output_name) : (baseNoExt + '.' + fmt);
  if (!outName.toLowerCase().endsWith('.' + fmt)) outName += '.' + fmt;
  const target = path.join(destDir, outName);

  // 1. Audio / Video -> ffmpeg
  if (MEDIA_EXTS.has(inExt) && (MEDIA_EXTS.has(fmt) || fmt === 'gif')) {
    const r = await run('ffmpeg', ['-y', '-i', src, target], { timeout: 180000 });
    if (!r.ok) return { ok: false, tool: 'ffmpeg', error: cap(r.stderr || r.stdout, 600) };
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, tool: 'ffmpeg', input: src, output: target, size, message: 'Converted to ' + target };
  }
  // 2. PDF -> txt or images (poppler)
  if (inExt === 'pdf' && fmt === 'txt') {
    const r = await run('pdftotext', ['-layout', src, target], { timeout: 60000 });
    if (!r.ok) return { ok: false, tool: 'pdftotext', error: cap(r.stderr, 600) };
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, tool: 'pdftotext', input: src, output: target, size, message: 'Extracted PDF text to ' + target };
  }
  if (inExt === 'pdf' && (fmt === 'png' || fmt === 'jpg' || fmt === 'jpeg')) {
    const prefix = path.join(destDir, safeBaseName(output_name ? output_name.replace(/\.[^.]+$/, '') : baseNoExt));
    const flag = fmt === 'png' ? '-png' : '-jpeg';
    const r = await run('pdftoppm', [flag, '-r', '150', src, prefix], { timeout: 120000 });
    if (!r.ok) return { ok: false, tool: 'pdftoppm', error: cap(r.stderr, 600) };
    const files = fs.readdirSync(destDir).filter((f) => f.startsWith(path.basename(prefix) + '-') && f.toLowerCase().endsWith('.' + (fmt === 'jpeg' ? 'jpg' : fmt))).sort().map((f) => path.join(destDir, f));
    return { ok: true, tool: 'pdftoppm', input: src, outputs: files.slice(0, 30), count: files.length, message: 'Rendered ' + files.length + ' PDF page(s) into ' + destDir };
  }
  // 3. Images -> ImageMagick
  if (IMAGE_EXTS.has(inExt) && (IMAGE_EXTS.has(fmt) || fmt === 'pdf')) {
    const r = await run('magick', [src, target], { timeout: 60000 });
    if (!r.ok) return { ok: false, tool: 'magick', error: cap(r.stderr, 600) };
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, tool: 'magick', input: src, output: target, size, message: 'Converted image to ' + target };
  }
  // 4. Office docs (or HTML/MD -> PDF) -> LibreOffice
  if (OFFICE_EXTS.has(inExt) && ['pdf', 'docx', 'odt', 'txt', 'csv', 'xlsx', 'pptx', 'html', 'rtf'].includes(fmt)) {
    const r = await run('libreoffice', ['--headless', '--convert-to', fmt, '--outdir', destDir, src], { timeout: 120000 });
    if (!r.ok) return { ok: false, tool: 'libreoffice', error: cap(r.stderr || r.stdout, 600) };
    const produced = path.join(destDir, baseNoExt + '.' + fmt);
    if (produced !== target && fs.existsSync(produced)) fs.renameSync(produced, target);
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, tool: 'libreoffice', input: src, output: target, size, message: 'Converted document to ' + target };
  }
  // 5. Markdown/HTML/RST/EPUB -> PDF via pandoc + libreoffice
  if (PANDOC_EXTS.has(inExt) && fmt === 'pdf') {
    const tmpHtml = path.join(os.tmpdir(), 'nessie-conv-' + Date.now() + '.html');
    const p1 = await run('pandoc', [src, '-s', '-o', tmpHtml], { timeout: 60000 });
    if (!p1.ok) return { ok: false, tool: 'pandoc', error: cap(p1.stderr, 600) };
    const p2 = await run('libreoffice', ['--headless', '--convert-to', 'pdf', '--outdir', destDir, tmpHtml], { timeout: 120000 });
    try { fs.unlinkSync(tmpHtml); } catch {}
    if (!p2.ok) return { ok: false, tool: 'libreoffice', error: cap(p2.stderr || p2.stdout, 600) };
    const produced = path.join(destDir, path.basename(tmpHtml, '.html') + '.pdf');
    if (fs.existsSync(produced)) fs.renameSync(produced, target);
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, tool: 'pandoc+libreoffice', input: src, output: target, size, message: 'Converted to PDF: ' + target };
  }
  // 6. General text/markup -> pandoc
  if (PANDOC_EXTS.has(inExt) && PANDOC_EXTS.has(fmt)) {
    const r = await run('pandoc', [src, '-o', target], { timeout: 60000 });
    if (!r.ok) return { ok: false, tool: 'pandoc', error: cap(r.stderr, 600) };
    let size = 0; try { size = fs.statSync(target).size; } catch {}
    return { ok: true, tool: 'pandoc', input: src, output: target, size, message: 'Converted via pandoc to ' + target };
  }
  return { ok: false, error: 'Unsupported conversion: .' + inExt + ' -> .' + fmt + '. You can try run_bash with ffmpeg, magick, pandoc, or libreoffice directly.' };
}

// ---------- Open URL / search in Chrome (never Firefox) ----------
function openInChrome({ target, url } = {}) {
  const t = String(target || url || '').trim();
  let arg;
  if (!t || /^chrome$/i.test(t)) arg = null;
  else if (/^https?:\/\//i.test(t)) arg = t;
  else if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)) arg = 'https://' + t;
  else arg = 'https://www.google.com/search?q=' + encodeURIComponent(t);
  try {
    const child = spawn('flatpak', ['run', 'com.google.Chrome', ...(arg ? [arg] : [])], { detached: true, stdio: 'ignore', env: process.env });
    child.on('error', () => {});
    child.unref();
    return { ok: true, message: arg ? 'Opened ' + arg + ' in Chrome.' : 'Opened Chrome.' };
  } catch (e) { return { ok: false, error: e.message }; }
}

// ---------- System health ----------
async function systemHealth() {
  const rd = (p) => fs.promises.readFile(p, 'utf8');
  const [load, mem, disk, up, batt, temp, failed, top] = await Promise.all([
    rd('/proc/loadavg').catch(() => ''),
    run('free', ['-h']),
    run('df', ['-h', '/']),
    run('uptime', ['-p']),
    (async () => {
      try {
        const b = '/sys/class/power_supply/BAT0';
        return (await rd(b + '/capacity')).trim() + '% (' + (await rd(b + '/status')).trim() + ')';
      } catch { return 'n/a'; }
    })(),
    (async () => {
      try {
        const zones = (await fs.promises.readdir('/sys/class/thermal')).filter((z) => z.startsWith('thermal_zone'));
        const vals = [];
        for (const z of zones.slice(0, 6)) {
          const t = Number((await rd('/sys/class/thermal/' + z + '/temp')).trim()) / 1000;
          if (t > 0) vals.push(Math.round(t));
        }
        return vals.length ? Math.max(...vals) + ' C' : 'n/a';
      } catch { return 'n/a'; }
    })(),
    run('systemctl', ['--failed', '--no-legend', '--plain']),
    run('ps', ['-eo', 'pcpu,pmem,comm', '--sort=-pcpu']),
  ]);
  const memLine = mem.stdout.split('\n').find((l) => l.startsWith('Mem:')) || '';
  return {
    ok: true,
    uptime: up.stdout.trim(),
    load: load.trim().split(' ').slice(0, 3).join(' ') + ' (' + os.cpus().length + ' threads)',
    memory: memLine.replace(/\s+/g, ' '),
    disks: disk.stdout.trim().split('\n').slice(1).join(' | ').replace(/\s+/g, ' '),
    battery: batt,
    maxTemp: temp,
    failedUnits: failed.stdout.trim() ? failed.stdout.trim().split('\n').slice(0, 8) : 'none',
    topCpu: top.stdout.trim().split('\n').slice(1, 5).map((l) => l.trim().replace(/\s+/g, ' ')),
  };
}

const EXTRA_TOOLS = ['memory_remember', 'memory_recall', 'memory_forget', 'note_add', 'notes_list', 'clipboard_read', 'clipboard_write', 'local_read_file', 'local_list_dir', 'local_search_files', 'save_to_folder', 'convert_file', 'open_in_chrome', 'system_health'];
async function callExtraTool(name, a = {}) {
  switch (name) {
    case 'memory_remember': return memoryRemember(a);
    case 'memory_recall': return memoryRecall(a);
    case 'memory_forget': return memoryForget(a);
    case 'note_add': return noteAdd(a);
    case 'notes_list': return notesList(a);
    case 'clipboard_read': return clipboardRead();
    case 'clipboard_write': return clipboardWrite(a);
    case 'local_read_file': return localReadFile(a);
    case 'local_list_dir': return localListDir(a);
    case 'local_search_files': return localSearchFiles(a);
    case 'save_to_folder': return saveToFolder(a);
    case 'convert_file': return convertFile(a);
    case 'open_in_chrome': return openInChrome(a);
    case 'system_health': return systemHealth();
    default: return { ok: false, error: 'Unknown tool: ' + name };
  }
}

// ---------- Deterministic shortcuts: instant, no LLM round trip ----------
async function tryShortcut(message) {
  const raw = String(message || '').trim();
  if (!raw || raw.startsWith('[Tool Output]')) return null;
  const m = raw.replace(/^(hey |ok |okay )?nessie[,!.]?\s*/i, '').trim();
  let x;
  if ((x = m.match(/^(?:please\s+)?(?:remember|memorize|don't forget|do not forget|keep in mind)(?:\s+that)?[:,]?\s+(.+)$/is))) {
    const r = memoryRemember({ fact: x[1] });
    return r.ok ? "Got it, I'll remember: " + r.fact : r.error;
  }
  if (/^(?:what do you remember|what have you remembered|list (?:your )?memor(?:y|ies)|show (?:your )?memor(?:y|ies)|recall (?:your )?memor(?:y|ies))\b[^]*$/i.test(m)) {
    const q = (m.match(/(?:about|regarding)\s+(.+?)\??$/i) || [])[1] || '';
    const r = memoryRecall({ query: q });
    return r.facts.length ? 'I remember:\n' + r.facts.map((f) => '- ' + f).join('\n') : "I don't have anything remembered yet.";
  }
  if ((x = m.match(/^(?:please\s+)?forget(?:\s+that|\s+about)?[:,]?\s+(.+)$/is))) {
    const what = x[1].replace(/[.?!]$/, '');
    const r = memoryForget({ query: what });
    return r.removed ? 'Forgot ' + r.removed + ' thing' + (r.removed === 1 ? '' : 's') + ' matching "' + what + '".' : 'Nothing remembered matches "' + what + '".';
  }
  if ((x = m.match(/^(?:please\s+)?(?:take a note|make a note|add a note|note that|write down|remind me)(?:\s+that|\s+to)?[:,]?\s+(.+)$/is))) {
    const r = noteAdd({ text: x[1] });
    return r.ok ? 'Noted: ' + r.note : r.error;
  }
  if (/^(?:show|read|list|what are)(?:\s+me)?\s+(?:my\s+)?(?:notes|reminders)\b.*$/i.test(m)) {
    const r = notesList({});
    return r.notes.length ? 'Your notes:\n' + r.notes.join('\n') : 'You have no notes yet.';
  }
  if (/^(?:what(?:'s| is) (?:in|on) (?:my |the )?clipboard|read (?:my |the )?clipboard)\??$/i.test(m)) {
    const r = await clipboardRead();
    return r.ok ? 'Clipboard:\n' + r.text : "Couldn't read the clipboard: " + r.error;
  }
  if (/clipboard/i.test(m) && (x = m.match(/^(?:please\s+)?copy\s+(?:this\s+)?(?:to (?:my |the )?clipboard[:,]?\s*)?["“]?(.+?)["”]?$/is))) {
    const t = x[1].replace(/\s*to (?:my |the )?clipboard\.?$/i, '').trim();
    const r = await clipboardWrite({ text: t });
    return r.ok ? r.message : "Couldn't copy: " + r.error;
  }
  if (/\b(system (?:health|status|diagnostics)|how(?:'s| is) (?:my |the )?(?:system|laptop|computer|pc)(?: doing| running)?|health check)\b/i.test(m) && m.length < 80) {
    const h = await systemHealth();
    return 'System health: ' + h.uptime + '. Load ' + h.load + '. Memory ' + h.memory + '. Disk: ' + h.disks + '. Battery ' + h.battery + '. Hottest sensor ' + h.maxTemp + '. Failed services: ' + (Array.isArray(h.failedUnits) ? h.failedUnits.join('; ') : h.failedUnits) + '. Top CPU: ' + h.topCpu.join(', ') + '.';
  }
  if ((x = m.match(/^(?:please\s+)?open\s+(.+?)\s+(?:in|with|using)\s+(?:google\s+)?chrome\.?$/i)) || (x = m.match(/^(?:please\s+)?(?:open|launch|start)\s+(?:google\s+)?chrome\.?$/i))) {
    const r = openInChrome({ target: x[1] || 'chrome' });
    return r.message || r.error;
  }
  if ((x = m.match(/^(?:please\s+)?(?:go to|open)\s+((?:https?:\/\/)?[\w-]+(?:\.[\w-]+)+(?:\/\S*)?)\.?$/i))) {
    return openInChrome({ target: x[1] }).message;
  }
  // Deterministic folder listing: "list the files in my Downloads folder" etc. (no LLM needed).
  if ((x = m.match(/^(?:please\s+|can you\s+|could you\s+)?(?:list|show|what(?:'s| is| are)(?: in)?|display)(?:\s+me)?(?:\s+(?:all\s+)?(?:the\s+)?(?:files|contents|stuff)(?:\s+(?:in|of|inside))?)?(?:\s+(?:in|of|inside))?\s+(?:my\s+|the\s+)?(downloads|documents|desktop|pictures|videos|music|home)(?:\s+(?:folder|directory|dir))?\s*[?.!]*$/i))) {
    const dir = x[1].toLowerCase() === 'home' ? HOME : path.join(HOME, x[1][0].toUpperCase() + x[1].slice(1).toLowerCase());
    const r = await localListDir({ path: dir });
    if (!r.ok) return 'Could not list ' + dir + ': ' + r.error;
    if (!r.entries.length) return 'Your ' + x[1] + ' folder is empty.';
    const more = r.entries.length > 40 ? ' (showing 40 of ' + r.entries.length + ')' : '';
    return 'Files in ' + r.path + more + ':\n' + r.entries.slice(0, 40).join('\n');
  }
  // Deterministic disk space.
  if (/\b(free|available)\s+(disk\s+)?(space|storage)\b|\bdisk\s+(space|usage)\b|\bhow much (disk|storage)\b/i.test(m) && m.length < 90) {
    const r = await run('df', ['-h', '--output=target,size,used,avail,pcent', '/', '/home', '/boot/efi'], { timeout: 8000 });
    if (r.ok) return 'Disk space:\n' + r.stdout.trim();
  }
  // Deterministic git clone into the sandbox: "clone https://github.com/x/y into your sandbox".
  if (/\bclone\b/i.test(m) && (x = m.match(/https?:\/\/[^\s"'<>]+/i)) && !/\b(and|then|build|remake|change|modify|edit)\b/i.test(m.replace(x[0], ''))) {
    const url = x[0].replace(/[.,;)]+$/, '');
    if (/^https?:\/\/[\w.-]+\/[\w.~-]+\/[\w.~-]+/i.test(url)) {
      const sandbox = require('./sandbox');
      const name = url.replace(/\.git$/, '').split('/').pop().replace(/[^\w.-]/g, '') || 'repo';
      const r = await sandbox.sandboxRun({ command: 'rm -rf -- ' + JSON.stringify(name + '.tmpclone') + '; git clone -- ' + JSON.stringify(url) + ' ' + JSON.stringify(name), cwd: '.', timeout: 300000 });
      if (r.exitCode === 0) {
        const ls = await sandbox.sandboxRun({ command: 'ls -A ' + JSON.stringify(name), cwd: '.' });
        return 'Cloned ' + url + ' into my sandbox at ' + name + '/. Contents:\n' + String(ls.stdout || '').trim().slice(0, 800);
      }
      return 'Git clone failed for ' + url + ':\n' + String(r.stderr || r.stdout || '').trim().slice(-600);
    }
  }
  return null;
}

module.exports = { EXTRA_TOOLS, callExtraTool, tryShortcut, memoryPromptBlock, loadMemory, DATA_DIR };

// Nessie sandbox: file staging for attachments + sandbox-scoped tools (run/read/write/list/rea).
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFile, execFileSync } = require('child_process');
const { webSearch, webFetch } = require('./web');

const APP_ROOT = path.join(__dirname, '..');
const NODE_BIN = path.join(os.homedir(), '.local/opt/node/bin');

function expandHome(p) {
  if (!p) return p;
  p = String(p).replace(/\/sandbox\/\/?~(?=\/|$)/, '/sandbox').replace(/^(?:\.\/)?~(?=\/|$)/, '.'); // models write '.../sandbox/~/Documents'
  if (p === '~') return os.homedir();
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return p;
}

function sandboxDir() {
  const d = expandHome(String(process.env.SANDBOX_DIR || '').trim()) || path.join(APP_ROOT, 'sandbox');
  return path.resolve(d);
}

function ensureSandbox() {
  const root = sandboxDir();
  for (const sub of ['', 'uploads', 'projects', 'rea', 'tools', 'kb', '.home', '.home/.npm', '.home/.npm-global', '.home/.cache', '.home/.cache/pip', '.home/.local/bin', '.tmp']) {
    fs.mkdirSync(path.join(root, sub), { recursive: true });
  }
  return root;
}

function realOrNearest(p) {
  // realpath of p, or of its nearest existing ancestor + the remaining tail (for files about to be created)
  let cur = p;
  const tail = [];
  while (!fs.existsSync(cur)) {
    const parent = path.dirname(cur);
    if (parent === cur) break;
    tail.unshift(path.basename(cur));
    cur = parent;
  }
  let real = cur;
  try { real = fs.realpathSync(cur); } catch {}
  return path.join(real, ...tail);
}

function insideRoot(p, root) {
  const r = realOrNearest(root);
  const t = realOrNearest(p);
  return t === r || t.startsWith(r + path.sep);
}

// Resolve a user/model supplied path and require it to stay inside the sandbox.
function resolveInSandbox(p, base) {
  const root = ensureSandbox();
  let s = expandHome(String(p == null || p === '' ? '.' : p).trim());
  const baseDir = base ? resolveInSandbox(base) : root;
  const abs = path.isAbsolute(s) ? path.resolve(s) : path.resolve(baseDir, s);
  if (!insideRoot(abs, root)) {
    const err = new Error(`Path is outside the sandbox (${root}): ${p}`);
    err.outside = true;
    throw err;
  }
  return abs;
}

function sandboxEnv() {
  const root = ensureSandbox();
  const home = path.join(root, '.home');
  return {
    ...process.env,
    HOME: home,
    TMPDIR: path.join(root, '.tmp'),
    SANDBOX_DIR: root,
    PATH: [
      path.join(root, 'tools'),
      path.join(root, '.venv', 'bin'),
      path.join(home, '.local', 'bin'),
      path.join(home, '.npm-global', 'bin'),
      NODE_BIN,
      path.join(os.homedir(), '.local/bin'),
      process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
    ].join(':'),
    npm_config_cache: path.join(home, '.npm'),
    npm_config_prefix: path.join(home, '.npm-global'),
    PIP_CACHE_DIR: path.join(home, '.cache', 'pip'),
    XDG_CACHE_HOME: path.join(home, '.cache'),
    XDG_CONFIG_HOME: path.join(home, '.config'),
    XDG_DATA_HOME: path.join(home, '.local', 'share'),
  };
}

let bwrapOk = null;
function hasBwrap() {
  if (bwrapOk !== null) return bwrapOk;
  try { execFileSync('bwrap', ['--ro-bind', '/', '/', '--dev', '/dev', '--unshare-user', 'true'], { timeout: 5000, stdio: 'ignore' }); bwrapOk = true; }
  catch { bwrapOk = false; }
  return bwrapOk;
}

// Build argv that runs `bash -c command` confined: whole FS read-only, only the sandbox writable.
function confinedArgv(command, cwd) {
  const root = ensureSandbox();
  if (String(process.env.SANDBOX_BWRAP || 'on').toLowerCase() === 'off' || !hasBwrap()) {
    return { argv: ['bash', '-c', command], confined: false };
  }
  const args = ['bwrap', '--ro-bind', '/', '/', '--bind', root, root, '--dev', '/dev', '--proc', '/proc',
    '--unshare-user', '--die-with-parent', '--chdir', cwd, 'bash', '-c', command];
  return { argv: args, confined: true };
}

function runArgv(argv, opts) {
  return new Promise((resolve) => {
    const [bin, ...rest] = argv;
    execFile(bin, rest, { timeout: opts.timeout || 300000, maxBuffer: 8 * 1024 * 1024, env: opts.env, cwd: opts.cwd }, (error, stdout, stderr) => {
      resolve({
        exitCode: error ? (typeof error.code === 'number' ? error.code : 1) : 0,
        stdout: String(stdout || '').slice(-20000),
        stderr: String(stderr || (error && !stdout && !stderr ? error.message : '') || '').slice(-20000),
        timedOut: Boolean(error && error.killed),
      });
    });
  });
}

const SUDO_RE = /(^|[\s;&|(`$])(sudo|doas|pkexec|su)(\s|$)/;

function shellQuote(s) { return `'${String(s).replace(/'/g, `'\\''`)}'`; }

function sandboxFlag(command, cwd) {
  try { resolveInSandbox(cwd || '.'); } catch (e) { if (e.outside) return 'works outside the sandbox'; }
  if (SUDO_RE.test(command)) return 'uses sudo / privilege escalation';
  return null;
}

async function sandboxRun({ command, cwd, timeout, unconfined } = {}) {
  if (typeof command !== 'string' || !command.trim()) return { exitCode: 1, stdout: '', stderr: 'Empty command.' };
  let dir;
  const cwdIn = ['/', '/sandbox', 'sandbox', '~', ''].includes(String(cwd || '').trim()) ? '.' : cwd; // models sometimes pass cwd '/'
  try { dir = resolveInSandbox(cwdIn || '.'); } catch (e) {
    if (!(unconfined && e.outside)) return { exitCode: 1, stdout: '', stderr: e.message };
    dir = path.resolve(expandHome(String(cwd)));
  }
  fs.mkdirSync(dir, { recursive: true });
  let { argv, confined } = confinedArgv(command, dir);
  if (unconfined) { argv = ['bash', '-c', command]; confined = false; }
  const res = await runArgv(argv, { env: sandboxEnv(), cwd: dir, timeout: Math.min(Number(timeout) || 300000, 900000) });
  res.confined = confined;
  res.cwd = dir;
  return res;
}

function escapesSandbox(command) {
  const root = sandboxDir();
  const paths = String(command).match(/(^|[\s'"=:(])(\/[^\s'":;|&)]*|~\/[^\s'":;|&)]*|\.\.\/[^\s'":;|&)]*)/g) || [];
  return paths.some((raw) => {
    const p = expandHome(raw.trim().replace(/^['"=:(]/, ''));
    if (/^\/(usr|bin|lib|lib64|sbin|dev\/(null|zero|urandom|stdin|stdout|stderr)|proc|sys\/devices\/system\/cpu)\b/.test(p)) return false;
    const abs = path.isAbsolute(p) ? p : path.resolve(root, p);
    return !insideRoot(abs, root);
  });
}

function reaCommand({ args } = {}) {
  const argv = Array.isArray(args) ? args.map(String) : splitArgs(String(args || ''));
  return ['rea', ...argv.map(shellQuote)].join(' ');
}

async function reaRun({ args, cwd, timeout, unconfined } = {}) {
  const cmd = reaCommand({ args });
  return sandboxRun({ command: cmd, cwd: cwd || 'rea', timeout: timeout || 600000, unconfined });
}

function splitArgs(s) {
  const out = [];
  const re = /"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(s))) out.push(m[1] !== undefined ? m[1].replace(/\\(.)/g, '$1') : (m[2] !== undefined ? m[2] : m[3]));
  return out;
}

async function sandboxWriteFile({ path: p, content, append } = {}) {
  try {
    const abs = resolveInSandbox(p);
    if (abs === realOrNearest(sandboxDir())) return { ok: false, error: 'Refusing to overwrite the sandbox root.' };
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const data = typeof content === 'string' ? content : JSON.stringify(content ?? '', null, 2);
    const doAppend = append === true || String(append).toLowerCase() === 'true';
    if (doAppend) fs.appendFileSync(abs, data); else fs.writeFileSync(abs, data);
    return { ok: true, path: abs, bytes: Buffer.byteLength(data) };
  } catch (e) {
    return { ok: false, error: e.message, outside: Boolean(e.outside) };
  }
}

async function sandboxReadFile({ path: p, maxBytes } = {}) {
  try {
    const abs = resolveInSandbox(p);
    const st = fs.statSync(abs);
    if (st.isDirectory()) return sandboxList({ path: p });
    const cap = Math.min(Number(maxBytes) || 200000, 1000000);
    const fd = fs.openSync(abs, 'r');
    const buf = Buffer.alloc(Math.min(st.size, cap));
    fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    const binary = buf.subarray(0, 8000).includes(0);
    return { ok: true, path: abs, size: st.size, truncated: st.size > buf.length, binary,
      content: binary ? `(binary file; hex preview) ${buf.subarray(0, 256).toString('hex')}` : buf.toString('utf8') };
  } catch (e) {
    return { ok: false, error: e.message, outside: Boolean(e.outside) };
  }
}

async function sandboxList({ path: p } = {}) {
  try {
    const abs = resolveInSandbox(p || '.');
    const entries = fs.readdirSync(abs, { withFileTypes: true }).slice(0, 500).map((d) => {
      let size = null;
      try { size = d.isFile() ? fs.statSync(path.join(abs, d.name)).size : null; } catch {}
      return `${d.isDirectory() ? '[dir] ' : ''}${d.name}${size != null ? ` (${size} B)` : ''}`;
    });
    return { ok: true, path: abs, entries };
  } catch (e) {
    return { ok: false, error: e.message, outside: Boolean(e.outside) };
  }
}

async function lookupManjaroKb({ query, file } = {}) {
  const kbDir = path.join(ensureSandbox(), 'kb');
  const files = file === 'handbook' ? ['manjaro-handbook.md']
    : file === 'apps' ? ['installed-apps-and-tools.md']
    : ['manjaro-handbook.md', 'installed-apps-and-tools.md'];
  const q = String(query || '').trim().toLowerCase();
  const terms = q.split(/\s+/).filter((t) => t.length >= 2);
  const hits = [];

  for (const fname of files) {
    const full = path.join(kbDir, fname);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, 'utf8');
    if (!terms.length) {
      const headings = text.split('\n').filter((l) => l.startsWith('## '));
      hits.push({ file: fname, score: 1, snippet: headings.join('\n') });
      continue;
    }
    if (fname === 'installed-apps-and-tools.md') {
      const lines = text.split('\n').filter((l) => terms.some((t) => l.toLowerCase().includes(t)));
      if (lines.length) {
        hits.push({ file: fname, score: lines.length, snippet: lines.slice(0, 40).join('\n') });
      }
    } else {
      const sections = text.split(/\n(?=## )/);
      for (const sec of sections) {
        const low = sec.toLowerCase();
        let score = 0;
        for (const t of terms) if (low.includes(t)) score++;
        if (score > 0) hits.push({ file: fname, score, snippet: sec.trim() });
      }
    }
  }
  hits.sort((a, b) => b.score - a.score);
  let out = '';
  for (const h of hits) {
    const chunk = `[${h.file}]\n${h.snippet}\n\n`;
    if (out.length + chunk.length > 6000) {
      if (!out) out = chunk.slice(0, 6000);
      break;
    }
    out += chunk;
  }
  return { ok: true, query: q, matches: hits.length, content: out.trim() || 'No matching KB entries found. Try run_bash with pacman -Qs or man.' };
}

const SANDBOX_TOOLS = ['sandbox_run', 'sandbox_write_file', 'sandbox_read_file', 'sandbox_list', 'rea_run', 'web_search', 'web_fetch', 'lookup_manjaro_kb'];

async function callSandboxTool(name, args = {}) {
  switch (name) {
    case 'sandbox_run': return sandboxRun(args);
    case 'sandbox_write_file': return sandboxWriteFile(args);
    case 'sandbox_read_file': return sandboxReadFile(args);
    case 'sandbox_list': return sandboxList(args);
    case 'rea_run': return reaRun(args);
    case 'web_search': return webSearch(args);
    case 'web_fetch': return webFetch(args);
    case 'lookup_manjaro_kb': return lookupManjaroKb(args);
    default: return { ok: false, error: `Unknown sandbox tool: ${name}` };
  }
}

// ---------- Attachments ----------
const IMAGE_EXT = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };
const TEXT_EXT = new Set(['.txt', '.md', '.markdown', '.log', '.json', '.csv', '.tsv', '.xml', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.env', '.sh', '.bash', '.zsh', '.fish', '.py', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.html', '.htm', '.css', '.scss', '.c', '.h', '.cpp', '.hpp', '.cc', '.rs', '.go', '.java', '.kt', '.rb', '.php', '.pl', '.lua', '.sql', '.diff', '.patch', '.service', '.desktop', '.gradle', '.properties', '.srt', '.vtt', '.smali']);
const MIME_BY_EXT = {
  '.pdf': 'application/pdf', '.apk': 'application/vnd.android.package-archive', '.zip': 'application/zip', '.gz': 'application/gzip', '.tgz': 'application/gzip', '.tar': 'application/x-tar', '.xz': 'application/x-xz', '.7z': 'application/x-7z-compressed', '.rar': 'application/vnd.rar',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac', '.m4a': 'audio/mp4', '.aac': 'audio/aac',
  '.mp4': 'video/mp4', '.mkv': 'video/x-matroska', '.webm': 'video/webm', '.mov': 'video/quicktime', '.avi': 'video/x-msvideo',
  '.vrm': 'model/gltf-binary', '.uf2': 'application/octet-stream', '.bin': 'application/octet-stream', '.elf': 'application/x-executable', '.so': 'application/x-sharedlib', '.deb': 'application/vnd.debian.binary-package',
};
const TEXT_INLINE_CAP = 100 * 1024;
const IMAGE_INLINE_CAP = 15 * 1024 * 1024;

function safeName(name) {
  return String(name || 'file').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+/, '').slice(0, 120) || 'file';
}

function stamp(d = new Date()) {
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${p(d.getMilliseconds(), 3)}`;
}

function looksText(buf) {
  const s = buf.subarray(0, 8000);
  if (s.includes(0)) return false;
  let bad = 0;
  for (const b of s) if (b < 7 || (b > 13 && b < 32)) bad++;
  return bad / Math.max(1, s.length) < 0.05;
}

function kindOf(file, head) {
  const ext = path.extname(file).toLowerCase();
  if (IMAGE_EXT[ext]) return 'image';
  if (/^\.(mp3|wav|ogg|opus|flac|m4a|aac|wma)$/.test(ext)) return 'audio';
  if (/^\.(mp4|mkv|webm|mov|avi|m4v|wmv|flv|3gp)$/.test(ext)) return 'video';
  if (ext === '.pdf') return 'pdf';
  if (TEXT_EXT.has(ext) || (!MIME_BY_EXT[ext] && looksText(head))) return 'text';
  return 'binary';
}

function mimeOf(file, kind) {
  const ext = path.extname(file).toLowerCase();
  return IMAGE_EXT[ext] || MIME_BY_EXT[ext] || (kind === 'text' ? 'text/plain' : 'application/octet-stream');
}

function humanSize(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

// items: [{ path }] or [{ name, data(Buffer/Uint8Array) }] (drag-drop without a path)
async function stageAttachments(items) {
  const root = ensureSandbox();
  const up = path.join(root, 'uploads');
  const out = [];
  for (const it of Array.isArray(items) ? items : []) {
    try {
      let name; let staged; let size;
      const base = stamp();
      if (it && typeof it.path === 'string' && it.path) {
        const st = fs.statSync(it.path);
        if (!st.isFile()) { out.push({ ok: false, name: path.basename(it.path), error: 'Not a regular file' }); continue; }
        name = path.basename(it.path);
        staged = path.join(up, `${base}-${safeName(name)}`);
        fs.copyFileSync(it.path, staged);
        size = st.size;
      } else if (it && it.data) {
        name = safeName(it.name);
        staged = path.join(up, `${base}-${name}`);
        const buf = Buffer.from(it.data);
        fs.writeFileSync(staged, buf);
        size = buf.length;
      } else {
        continue;
      }
      const fd = fs.openSync(staged, 'r');
      const head = Buffer.alloc(Math.min(size, 8000));
      fs.readSync(fd, head, 0, head.length, 0);
      fs.closeSync(fd);
      const kind = kindOf(name, head);
      const mime = mimeOf(name, kind);
      const rec = { ok: true, name, path: staged, size, sizeText: humanSize(size), kind, mime };
      if (kind === 'image' && size <= IMAGE_INLINE_CAP) {
        rec.imageBase64 = fs.readFileSync(staged).toString('base64');
        rec.imageMime = mime;
      }
      if (kind === 'text') {
        const buf = fs.readFileSync(staged);
        rec.text = buf.subarray(0, TEXT_INLINE_CAP).toString('utf8');
        rec.truncated = buf.length > TEXT_INLINE_CAP;
      }
      out.push(rec);
    } catch (e) {
      out.push({ ok: false, name: (it && (it.name || it.path)) || 'file', error: e.message });
    }
  }
  return out;
}

function describeAttachments(staged) {
  const ok = (staged || []).filter((a) => a.ok);
  const bad = (staged || []).filter((a) => !a.ok);
  if (!ok.length && !bad.length) return '';
  const lines = [`[Attached files: ${ok.length}. Copies are staged in ${path.join(sandboxDir(), 'uploads')}]`];
  ok.forEach((a, i) => {
    lines.push(`${i + 1}. ${a.name} — ${a.kind}, ${a.mime}, ${a.sizeText} — sandbox path: ${a.path}${a.kind === 'image' && a.imageBase64 ? ' (image shown inline)' : ''}`);
    if (a.kind === 'text' && a.text != null) {
      lines.push(`--- begin ${a.name}${a.truncated ? ' (first 100 KB)' : ''} ---`, a.text.replace(/\s+$/, ''), `--- end ${a.name} ---`);
    }
  });
  bad.forEach((a) => lines.push(`(could not attach ${a.name}: ${a.error})`));
  return lines.join('\n');
}

module.exports = {
  sandboxDir, ensureSandbox, resolveInSandbox, sandboxRun, reaRun, sandboxWriteFile, sandboxReadFile, sandboxList, lookupManjaroKb, webSearch, webFetch,
  callSandboxTool, SANDBOX_TOOLS, sandboxFlag, reaCommand, stageAttachments, describeAttachments, hasBwrap, escapesSandbox, SUDO_RE,
};

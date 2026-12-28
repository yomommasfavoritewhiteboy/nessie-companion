#!/usr/bin/env node
// Nessie phone bridge: authenticated HTTP API on 0.0.0.0:8787 for the Nessie Companion Android app.
// Reads (never writes) ~/apps/desktop-companion (.env, src/ai/providers.js) and desktop Nessie's
// ~/.local/share/desktop-companion/provider-settings.json.
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const HOME = os.homedir();
const COMPANION = process.env.COMPANION_DIR || path.join(HOME, 'apps/nessie-companion');
const DATA_DIR = process.env.NESSIE_DATA_DIR || path.join(HOME, '.local/share/nessie-companion');
const TOKEN_FILE = process.env.BRIDGE_TOKEN_FILE || path.join(DATA_DIR, 'phone-bridge.token');
const DESKTOP_SETTINGS_FILE = path.join(DATA_DIR, 'provider-settings.json');
const HOST = process.env.BRIDGE_HOST || '0.0.0.0';
const PORT = Number(process.env.BRIDGE_PORT || 8787);
const PROVIDERS = ['auto', 'ollama', 'gemini', 'grok', 'ollama-cloud'];
const CLOUD_PROVIDERS = ['gemini', 'grok', 'ollama-cloud'];
const DEFAULT_OLLAMA_CLOUD_MODEL = 'deepseek-v4.1-flash';
const PROVIDERS_JS = path.join(COMPANION, 'src/ai/providers.js');

function loadEnv(file) {
  let txt = '';
  try { txt = fs.readFileSync(file, 'utf8'); } catch { return; }
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    else v = v.replace(/\s+#.*$/, '');
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}
loadEnv(path.join(COMPANION, '.env'));


// ---- Phone attachments ----
const UPLOAD_DIR = process.env.BRIDGE_UPLOAD_DIR || path.join(COMPANION, 'sandbox/phone-uploads');
const TEXT_CAP = 32 * 1024;
const MAX_ATTACHMENTS = 10;
const TEXT_EXT = new Set(['txt','md','markdown','json','csv','tsv','log','js','mjs','cjs','ts','tsx','jsx','py','sh','bash','zsh','c','h','cpp','hpp','cc','java','kt','kts','go','rs','rb','php','pl','lua','sql','xml','html','htm','css','scss','yml','yaml','toml','ini','cfg','conf','env','gradle','properties','diff','patch','srt','vtt','rst','tex','service','desktop','qml','vue','svelte','r','m','swift','dart']);
function sanitizeName(n) {
  let b = path.basename(String(n || 'file')).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '').slice(-80);
  return b || 'file';
}
function stamp() {
  const d = new Date(), p = (x, w = 2) => String(x).padStart(w, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}
function isTextLike(name, mime, buf) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (TEXT_EXT.has(ext)) return true;
  if (/^text\//.test(mime) || /(json|xml|javascript|x-sh|yaml|csv)/.test(mime)) return true;
  if (/^(image|audio|video)\//.test(mime) || /pdf|zip|octet-stream/.test(mime)) return false;
  const sample = buf.subarray(0, 4096);
  if (!sample.length) return true;
  let bad = 0;
  for (const b of sample) if (b === 0) return false; else if (b < 9 || (b > 13 && b < 32)) bad++;
  return bad / sample.length < 0.05;
}
function extractPdfText(file) {
  try {
    const out = require('child_process').execFileSync('pdftotext', ['-layout', '-l', '40', file, '-'], { timeout: 15000, maxBuffer: 4 * 1024 * 1024 });
    return out.toString('utf8').trim();
  } catch { return ''; }
}
// Saves each attachment and builds prompt context. Returns { context, images, saved }.
function handleAttachments(list) {
  const saved = [], images = [], parts = [];
  if (!Array.isArray(list) || !list.length) return { context: '', images, saved };
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  for (const a of list.slice(0, MAX_ATTACHMENTS)) {
    if (!a || typeof a.data !== 'string') continue;
    const orig = String(a.name || 'file').slice(0, 200);
    const mime = String(a.mime || 'application/octet-stream').slice(0, 100);
    let buf;
    try { buf = Buffer.from(a.data, 'base64'); } catch { continue; }
    const safe = sanitizeName(orig);
    let file = path.join(UPLOAD_DIR, stamp() + '_' + safe);
    for (let i = 1; fs.existsSync(file); i++) file = path.join(UPLOAD_DIR, stamp() + '_' + i + '_' + safe);
    fs.writeFileSync(file, buf, { mode: 0o600 });
    saved.push({ name: orig, mime, size: buf.length, path: file });
    let meta = '- ' + orig + ' (' + mime + ', ' + buf.length + ' bytes), saved on ' + os.hostname() + ' at ' + file;
    if (/^image\/(png|jpe?g|webp|gif)/.test(mime) || /\.(png|jpe?g|webp|gif)$/i.test(orig)) {
      images.push({ name: orig, imageBase64: buf.toString('base64'), imageMime: /^image\//.test(mime) ? mime : 'image/png' });
      parts.push(meta + ' [image attached]');
    } else if (mime === 'application/pdf' || /\.pdf$/i.test(orig)) {
      const t = extractPdfText(file);
      parts.push(meta + (t ? '\n--- PDF text of ' + orig + ' ---\n' + t.slice(0, TEXT_CAP) + (t.length > TEXT_CAP ? '\n[...truncated]' : '') + '\n--- end ---' : ' [PDF: no extractable text]'));
    } else if (isTextLike(orig, mime, buf)) {
      const t = buf.toString('utf8');
      parts.push(meta + '\n--- contents of ' + orig + ' ---\n' + t.slice(0, TEXT_CAP) + (t.length > TEXT_CAP ? '\n[...truncated at 32 KB]' : '') + '\n--- end of ' + orig + ' ---');
    } else {
      parts.push(meta + ' [binary file; contents not shown]');
    }
  }
  if (list.length > MAX_ATTACHMENTS) parts.push('- (' + (list.length - MAX_ATTACHMENTS) + ' more attachments ignored; max ' + MAX_ATTACHMENTS + ')');
  const context = parts.length ? '\n\n[Attached files from phone]\n' + parts.join('\n') : '';
  return { context, images, saved };
}


// ---- Streaming uploads (up to 2 GB per file, piped straight to disk) ----
const MAX_UPLOAD = 2 * 1024 * 1024 * 1024;
const IMAGE_INLINE_MAX = 10 * 1024 * 1024;
function uniqueUploadPath(orig) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const safe = sanitizeName(orig);
  let file = path.join(UPLOAD_DIR, stamp() + '_' + safe);
  for (let i = 1; fs.existsSync(file); i++) file = path.join(UPLOAD_DIR, stamp() + '_' + i + '_' + safe);
  return file;
}
function receiveUpload(req, res) {
  let orig = String(req.headers['x-file-name'] || 'file');
  try { orig = decodeURIComponent(orig); } catch {}
  orig = orig.slice(0, 200);
  const mime = String(req.headers['x-file-mime'] || req.headers['content-type'] || 'application/octet-stream').slice(0, 100);
  const declared = Number(req.headers['content-length'] || 0);
  if (declared > MAX_UPLOAD) return send(res, 413, { ok: false, error: 'File too large (max 2 GB).' });
  let file;
  try { file = uniqueUploadPath(orig); } catch (e) { return send(res, 500, { ok: false, error: 'Cannot create upload folder' }); }
  const out = fs.createWriteStream(file, { mode: 0o600 });
  let size = 0, finished = false;
  const cleanup = () => { try { out.destroy(); } catch {} fs.unlink(file, () => {}); };
  const fail = (code, msg) => {
    if (finished) return;
    finished = true;
    cleanup();
    if (!res.headersSent) send(res, code, { ok: false, error: msg });
    req.resume();
  };
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX_UPLOAD) { fail(413, 'File too large (max 2 GB).'); req.destroy(); }
  });
  req.on('aborted', () => fail(400, 'Upload aborted'));
  req.on('error', () => fail(400, 'Upload error'));
  out.on('error', (e) => fail(500, 'Write failed: ' + String(e.code || e.message)));
  out.on('finish', () => {
    if (finished) { fs.unlink(file, () => {}); return; }
    finished = true;
    console.log('[bridge] upload saved ' + path.basename(file) + ' ' + size + 'B from ' + req.socket.remoteAddress);
    send(res, 200, { ok: true, name: orig, mime, size, savedPath: file });
  });
  req.pipe(out);
}
function readHead(file, n) {
  const fd = fs.openSync(file, 'r');
  try { const b = Buffer.alloc(n); const got = fs.readSync(fd, b, 0, n, 0); return b.subarray(0, got); }
  finally { fs.closeSync(fd); }
}
// Resolve a client-supplied savedPath strictly inside UPLOAD_DIR (no traversal, no symlink escape).
function resolveUploaded(p) {
  if (typeof p !== 'string' || !p) return null;
  const base = fs.realpathSync(UPLOAD_DIR);
  let real;
  try { real = fs.realpathSync(path.isAbsolute(p) ? p : path.join(UPLOAD_DIR, p)); } catch { return null; }
  if (!real.startsWith(base + path.sep)) return null;
  const st = fs.statSync(real);
  return st.isFile() ? { path: real, size: st.size } : null;
}
function describeSavedFile(orig, mime, file, size, images, parts) {
  const meta = '- ' + orig + ' (' + mime + ', ' + size + ' bytes), saved on ' + os.hostname() + ' at ' + file;
  const isImg = /^image\/(png|jpe?g|webp|gif)/.test(mime) || /\.(png|jpe?g|webp|gif)$/i.test(orig);
  if (isImg) {
    if (size <= IMAGE_INLINE_MAX) {
      images.push({ name: orig, imageBase64: fs.readFileSync(file).toString('base64'), imageMime: /^image\//.test(mime) ? mime : 'image/png' });
      parts.push(meta + ' [image attached]');
    } else parts.push(meta + ' [large image; not inlined]');
  } else if (mime === 'application/pdf' || /\.pdf$/i.test(orig)) {
    const t = extractPdfText(file);
    parts.push(meta + (t ? '\n--- PDF text of ' + orig + ' ---\n' + t.slice(0, TEXT_CAP) + (t.length > TEXT_CAP ? '\n[...truncated]' : '') + '\n--- end ---' : ' [PDF: no extractable text]'));
  } else {
    const head = readHead(file, TEXT_CAP);
    if (isTextLike(orig, mime, head)) {
      parts.push(meta + '\n--- contents of ' + orig + (size > TEXT_CAP ? ' (first 32 KB)' : '') + ' ---\n' + head.toString('utf8') + (size > TEXT_CAP ? '\n[...truncated at 32 KB]' : '') + '\n--- end of ' + orig + ' ---');
    } else parts.push(meta + ' [binary file; contents not shown]');
  }
}
function handleUploadedFiles(list) {
  const saved = [], images = [], parts = [], rejected = [];
  if (!Array.isArray(list) || !list.length) return { context: '', images, saved, rejected };
  for (const a of list.slice(0, MAX_ATTACHMENTS)) {
    const r = a && resolveUploaded(a.savedPath);
    if (!r) { rejected.push(String(a && a.name || 'file')); continue; }
    const orig = String(a.name || path.basename(r.path)).slice(0, 200);
    const mime = String(a.mime || 'application/octet-stream').slice(0, 100);
    saved.push({ name: orig, mime, size: r.size, path: r.path });
    describeSavedFile(orig, mime, r.path, r.size, images, parts);
  }
  if (rejected.length) parts.push('- (rejected, not in phone-uploads: ' + rejected.join(', ') + ')');
  const context = parts.length ? '\n\n[Attached files from phone]\n' + parts.join('\n') : '';
  return { context, images, saved, rejected };
}


// ---- Background jobs (real async tasks; results posted to the shared chat thread) ----
const JOBS_FILE = process.env.BG_JOBS_FILE || path.join(DATA_DIR, 'jobs.json');
const JOB_LOG_DIR = process.env.BG_JOB_LOG_DIR || path.join(DATA_DIR, 'job-logs');
const JOB_DEFAULT_CWD = path.join(COMPANION, 'sandbox');
const JOB_TIMEOUT_MIN = Number(process.env.BG_JOB_TIMEOUT_MIN || 30);
const JOB_KEEP = 200;
const jobRuntime = new Map(); // id -> true while watched

function readJobs() {
  try { const j = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf8')); return { nextId: Number(j.nextId) || 1, jobs: Array.isArray(j.jobs) ? j.jobs : [] }; }
  catch { return { nextId: 1, jobs: [] }; }
}
function writeJobs(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (db.jobs.length > JOB_KEEP) {
    const running = db.jobs.filter((j) => j.status === 'running');
    const finished = db.jobs.filter((j) => j.status !== 'running');
    const keepFin = finished.slice(-Math.max(0, JOB_KEEP - running.length));
    for (const j of finished.slice(0, finished.length - keepFin.length)) { try { fs.unlinkSync(jobLogPath(j.id)); } catch {} try { fs.unlinkSync(jobExitPath(j.id)); } catch {} }
    db.jobs = [...keepFin, ...running].sort((a, b) => a.id - b.id);
  }
  const tmp = JOBS_FILE + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1), { mode: 0o600 });
  fs.renameSync(tmp, JOBS_FILE);
}
function updateJob(id, fn) {
  const db = readJobs();
  const j = db.jobs.find((x) => x.id === id);
  if (!j) return null;
  fn(j);
  writeJobs(db);
  return j;
}
const jobLogPath = (id) => path.join(JOB_LOG_DIR, id + '.log');
const jobExitPath = (id) => path.join(JOB_LOG_DIR, id + '.exit');
const jobUnit = (id) => 'nessie-bgjob-' + id + '.service';
function logTail(id, n) {
  try {
    const f = jobLogPath(id);
    const size = fs.statSync(f).size;
    const len = Math.min(size, n);
    const fd = fs.openSync(f, 'r');
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    fs.closeSync(fd);
    let s = buf.toString('utf8');
    if (size > len) s = '…' + s.replace(/^[^\n]*\n/, '');
    return s.replace(/^\[job #\d+\][^\n]*\n\$ [^\n]*\n/, '').trim();
  } catch { return ''; }
}
function fmtDur(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '?';
  const s = ms / 1000;
  if (s < 60) return s.toFixed(1) + 's';
  return Math.floor(s / 60) + 'm ' + Math.round(s % 60) + 's';
}
function publicJob(j, tailChars = 600) {
  const end = j.finishedAt || Date.now();
  return { id: j.id, title: j.title, command: j.command, cwd: j.cwd, status: j.status, startedAt: j.startedAt, finishedAt: j.finishedAt || null, exitCode: j.exitCode ?? null, signal: j.signal || null, timedOut: Boolean(j.timedOut), durationMs: end - j.startedAt, source: j.source, logTail: logTail(j.id, tailChars) };
}
function systemctlUser(args) {
  try { return require('child_process').execFileSync('systemctl', ['--user', ...args], { timeout: 10000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { return String(e && e.stdout || ''); }
}
function startJob({ title, command, cwd, source }) {
  command = String(command || '').trim();
  if (!command) throw new Error('command is required');
  if (command.length > 20000) throw new Error('command too long');
  let dir = String(cwd || '').trim() || JOB_DEFAULT_CWD;
  if (dir.startsWith('~')) dir = path.join(HOME, dir.slice(1));
  if (!path.isAbsolute(dir)) dir = path.join(JOB_DEFAULT_CWD, dir);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.statSync(dir).isDirectory()) throw new Error('cwd is not a directory');
  fs.mkdirSync(JOB_LOG_DIR, { recursive: true });
  const db = readJobs();
  const id = db.nextId++;
  const job = { id, title: String(title || '').trim().slice(0, 120) || command.split('\n')[0].slice(0, 60), command, cwd: dir, status: 'running', startedAt: Date.now(), finishedAt: null, exitCode: null, source: source || 'api', notified: false };
  db.jobs.push(job);
  writeJobs(db);
  const log = jobLogPath(id);
  fs.appendFileSync(log, '[job #' + id + '] ' + new Date(job.startedAt).toString() + ' cwd=' + dir + '\n$ ' + command + '\n', { mode: 0o600 });
  // Runs as its own transient user service so it survives bridge restarts; wrapper records the exit code.
  const wrapper = 'exec >>"$BG_LOG" 2>&1; /usr/bin/bash -lc "$BG_CMD"; ec=$?; echo "$ec" > "$BG_EXIT"; exit $ec';
  const args = ['--user', '--quiet', '--collect', '--unit=nessie-bgjob-' + id,
    '--property=WorkingDirectory=' + dir, '--property=RuntimeMaxSec=' + (JOB_TIMEOUT_MIN * 60), '--property=TimeoutStopSec=3', '--property=KillMode=control-group',
    '--setenv=BG_CMD=' + command, '--setenv=BG_LOG=' + log, '--setenv=BG_EXIT=' + jobExitPath(id), '--setenv=NESSIE_BG_JOB_ID=' + id,
    '/usr/bin/bash', '-c', wrapper];
  try {
    require('child_process').execFileSync('systemd-run', args, { timeout: 15000, stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (e) {
    const msg = String(e && e.stderr || e.message || e).slice(0, 300);
    fs.appendFileSync(log, '[job] failed to start: ' + msg + '\n');
    updateJob(id, (j) => { j.status = 'failed'; j.finishedAt = Date.now(); j.notified = true; });
    throw new Error('could not start job: ' + msg);
  }
  updateJob(id, (j) => { const m = systemctlUser(['show', jobUnit(id), '-p', 'MainPID', '--value']).trim(); j.pid = Number(m) || null; });
  watchJob(id);
  console.log('[bridge] bg job #' + id + ' started (' + job.source + '): ' + job.title);
  return readJobs().jobs.find((x) => x.id === id);
}
function unitActive(id) {
  const s = systemctlUser(['show', jobUnit(id), '-p', 'ActiveState', '--value']).trim();
  return s === 'active' || s === 'activating' || s === 'deactivating' || s === 'reloading';
}
function readExit(id) { try { const n = Number(fs.readFileSync(jobExitPath(id), 'utf8').trim()); return Number.isInteger(n) ? n : null; } catch { return null; } }
function watchJob(id) {
  if (jobRuntime.has(id)) return;
  jobRuntime.set(id, true);
  let goneSince = 0;
  const iv = setInterval(() => {
    const j = readJobs().jobs.find((x) => x.id === id);
    if (!j || j.status !== 'running') { clearInterval(iv); jobRuntime.delete(id); return; }
    const exit = readExit(id);
    const active = unitActive(id);
    if (exit === null && active) return;
    if (exit === null && !active) { if (!goneSince) { goneSince = Date.now(); return; } if (Date.now() - goneSince < 3000) return; }
    clearInterval(iv); jobRuntime.delete(id);
    finishJob(id, exit);
  }, 1000);
}
function cancelJob(id) {
  const j = readJobs().jobs.find((x) => x.id === id);
  if (!j) return { ok: false, error: 'no job #' + id };
  if (j.status !== 'running') return { ok: false, error: 'job #' + id + ' is already ' + j.status, job: publicJob(j) };
  updateJob(id, (x) => { x.cancelRequested = true; });
  // SIGTERM to the whole job cgroup; systemd sends SIGKILL after TimeoutStopSec=3.
  require('child_process').execFile('systemctl', ['--user', 'stop', '--no-block', jobUnit(id)], () => {});
  watchJob(id);
  return { ok: true, job: publicJob(readJobs().jobs.find((x) => x.id === id)) };
}
function finishJob(id, code) {
  let done = null;
  updateJob(id, (j) => {
    if (j.status !== 'running') return;
    j.finishedAt = Date.now();
    j.exitCode = code;
    const ranLong = j.finishedAt - j.startedAt >= JOB_TIMEOUT_MIN * 60 * 1000 - 5000;
    j.timedOut = !j.cancelRequested && code !== 0 && ranLong && (code === null || code === 143 || code === 137 || code === 124);
    j.status = j.cancelRequested ? 'canceled' : (code === 0 ? 'done' : 'failed');
    if (code === null && !j.cancelRequested) j.note = 'exit code unavailable';
    done = { ...j };
  });
  systemctlUser(['reset-failed', jobUnit(id)]);
  if (done) notifyJob(done);
}
function notifyJob(j) {
  const dur = fmtDur(j.finishedAt - j.startedAt);
  const label = j.status === 'done' ? 'finished' : j.status === 'canceled' ? 'was canceled' : (j.timedOut ? 'timed out (' + JOB_TIMEOUT_MIN + ' min limit)' : 'failed');
  const tail = logTail(j.id, 1500);
  const content = 'Background job #' + j.id + ' "' + j.title + '" ' + label + ' \u2014 status: ' + j.status + ', exit code: ' + (j.exitCode ?? 'unknown') + ', duration: ' + dur + '.' + (tail ? '\n\nOutput (end of log):\n' + tail : '\n\n(no output)');
  try {
    appendHistory([{ role: 'assistant', content, source: 'bridge', provider: 'background-job', jobId: j.id }]);
    updateJob(j.id, (x) => { x.notified = true; });
    console.log('[bridge] bg job #' + j.id + ' ' + j.status + ' -> posted to chat');
  } catch (e) { console.warn('[bridge] bg job notify failed: ' + String(e.message || e).slice(0, 120)); }
}
function recoverJobs() {
  for (const j of readJobs().jobs) if (j.status === 'running') {
    if (!j.notified && j.finishedAt) continue;
    console.log('[bridge] bg job #' + j.id + ' still tracked after restart');
    watchJob(j.id);
  }
  for (const j of readJobs().jobs) if (j.status !== 'running' && !j.notified) notifyJob(j);
}
function jobsSummaryForPrompt() {
  const jobs = readJobs().jobs;
  const running = jobs.filter((j) => j.status === 'running');
  const recent = jobs.filter((j) => j.status !== 'running').slice(-5);
  const line = (j) => {
    const end = j.finishedAt || Date.now();
    const t = logTail(j.id, 300).replace(/\s+/g, ' ');
    return '- #' + j.id + ' "' + j.title + '" ' + j.status + (j.status === 'running' ? ', running for ' + fmtDur(end - j.startedAt) : ', exit ' + (j.exitCode ?? '?') + ', took ' + fmtDur(end - j.startedAt)) + (t ? ' | log tail: ' + t.slice(-300) : '');
  };
  return 'Running now: ' + (running.length ? '\n' + running.map(line).join('\n') : 'none.') + '\nRecently finished: ' + (recent.length ? '\n' + recent.map(line).join('\n') : 'none.');
}
function bgJobNote() {
  return '\n\n[Background jobs \u2014 REAL capability]\n' +
    'You CAN run real background jobs on the user\'s computer through this chat bridge (this overrides the "cannot run commands" note above, for background jobs only). ' +
    'To start one, put this block in your reply, with the shell command between the tags:\n' +
    '[[BG_JOB title="short title"]]\nshell command here\n[[/BG_JOB]]\n' +
    'The bridge removes the block, starts the job in the background (working folder ~/apps/nessie-companion/sandbox, ' + JOB_TIMEOUT_MIN + ' min max), confirms it, and posts the result with the output to this chat when it finishes. Use it for tasks that take a while (builds, downloads, conversions, long scripts); not for interactive commands. Only start a job when the user asked for the task.\n' +
    'NEVER say you are working on, started, or finished a background task unless a job listed below is actually running/finished, or you are starting one with a BG_JOB block in this same reply. If he asks "how is it coming?" or "are you still working on it?", answer only from the real status below.\n' +
    'The user can also type /jobs (list), /run <command> (start), /cancel <id> (stop).\n' +
    'Current real background job status:\n' + jobsSummaryForPrompt();
}
const BG_BLOCK_RE = /\[\[BG_JOB([^\]]*)\]\]([\s\S]*?)\[\[\/BG_JOB\]\]/gi;
function processBgDirectives(text) {
  const started = [];
  let out = String(text || '').replace(BG_BLOCK_RE, (_, attrs, cmd) => {
    const tm = String(attrs).match(/title\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/i);
    const title = tm ? (tm[1] ?? tm[2] ?? tm[3]) : '';
    const c = String(cmd).trim().replace(/^```[a-z]*\s*\n?/i, '').replace(/\n?```\s*$/, '').trim();
    if (!c) return '';
    try { const j = startJob({ title, command: c, source: 'chat' }); started.push(j); return '\nStarted background job #' + j.id + ': ' + j.title + '\n'; }
    catch (e) { return '\nCould not start background job: ' + String(e.message || e).slice(0, 150) + '\n'; }
  });
  out = out.replace(/\[\[\/?BG_JOB[^\]]*\]\]/gi, '');
  return { text: out.replace(/\n{3,}/g, '\n\n').trim(), started };
}
function jobsListText() {
  const jobs = readJobs().jobs;
  if (!jobs.length) return 'No background jobs yet.';
  const running = jobs.filter((j) => j.status === 'running'), fin = jobs.filter((j) => j.status !== 'running').slice(-10);
  const fmt = (j) => {
    const end = j.finishedAt || Date.now();
    const t = logTail(j.id, 400);
    return '#' + j.id + ' "' + j.title + '" \u2014 ' + j.status + (j.status === 'running' ? ' (running ' + fmtDur(end - j.startedAt) + ')' : ' (exit ' + (j.exitCode ?? '?') + ', ' + fmtDur(end - j.startedAt) + ')') + '\n  $ ' + j.command.split('\n')[0].slice(0, 120) + (t ? '\n  ' + t.split('\n').slice(-4).join('\n  ') : '');
  };
  return 'Background jobs\nRunning (' + running.length + '):\n' + (running.length ? running.map(fmt).join('\n') : '  none') + '\nRecent (' + fin.length + '):\n' + (fin.length ? fin.map(fmt).join('\n') : '  none');
}
function jobDetailText(j) {
  const p = publicJob(j, 1500);
  return '#' + p.id + ' "' + p.title + '" \u2014 ' + p.status + ' (exit ' + (p.exitCode ?? '?') + ', ' + fmtDur(p.durationMs) + ')\n$ ' + p.command + (p.logTail ? '\n\n' + p.logTail : '');
}
// Returns reply text if the message is a slash command, else null.
function handleSlash(text) {
  const t = String(text || '').trim();
  const m = t.match(/^\/(jobs|run|cancel|job)(?:\s+([\s\S]*))?$/i);
  if (!m) return null;
  const cmd = m[1].toLowerCase(), arg = String(m[2] || '').trim();
  if (cmd === 'jobs') return jobsListText();
  if (cmd === 'run') {
    if (!arg) return 'Usage: /run <shell command>';
    let title = '', c = arg;
    const tm = arg.match(/^title="([^"]*)"\s+([\s\S]+)$/);
    if (tm) { title = tm[1]; c = tm[2]; }
    try { const j = startJob({ title, command: c, source: 'slash' }); return 'Started background job #' + j.id + ': ' + j.title; }
    catch (e) { return 'Could not start background job: ' + String(e.message || e).slice(0, 150); }
  }
  if (cmd === 'job') {
    if (/^cancel\b/i.test(arg)) return handleSlash('/cancel ' + arg.replace(/^cancel\s*/i, ''));
    const j = readJobs().jobs.find((x) => x.id === Number(arg.replace(/^#/, '')));
    return j ? jobDetailText(j) : 'Usage: /job <id>';
  }
  const id = Number(arg.replace(/^#/, ''));
  if (!arg || !Number.isInteger(id)) return 'Usage: /cancel <id>';
  const r = cancelJob(id);
  return r.ok ? 'Canceling background job #' + id + '\u2026' : 'Cannot cancel: ' + r.error;
}

// ---- Shared chat history (same thread on desktop Nessie and the phone) ----
const HISTORY_FILE = process.env.CHAT_HISTORY_FILE || path.join(DATA_DIR, 'chat-history.json');
const HISTORY_LOCK = HISTORY_FILE + '.lock';
const HISTORY_MAX = 2000;
function readHistory() {
  try { const j = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8')); return { rev: Number(j.rev) || 0, messages: Array.isArray(j.messages) ? j.messages : [] }; }
  catch { return { rev: 0, messages: [] }; }
}
function withHistoryLock(fn) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const start = Date.now();
  for (;;) {
    try { fs.mkdirSync(HISTORY_LOCK); break; } catch (e) {
      try { if (Date.now() - fs.statSync(HISTORY_LOCK).mtimeMs > 10000) fs.rmdirSync(HISTORY_LOCK); } catch {}
      if (Date.now() - start > 5000) break;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
  try { return fn(); } finally { try { fs.rmdirSync(HISTORY_LOCK); } catch {} }
}
function writeHistory(h) {
  const tmp = HISTORY_FILE + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(h), { mode: 0o600 });
  fs.renameSync(tmp, HISTORY_FILE);
}
function appendHistory(entries) {
  return withHistoryLock(() => {
    const h = readHistory();
    for (const e of entries) h.messages.push({ id: crypto.randomUUID(), ts: Date.now(), ...e });
    if (h.messages.length > HISTORY_MAX) h.messages = h.messages.slice(-HISTORY_MAX);
    h.rev = h.rev + 1;
    writeHistory(h);
    return h;
  });
}
function clearHistory() {
  return withHistoryLock(() => { const h = readHistory(); const n = { rev: h.rev + 1, messages: [] }; writeHistory(n); return n; });
}
// Context for the model: recent shared turns (skip tool noise), ending before the new user message.
function historyContext(limit = 16) {
  const msgs = readHistory().messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() && !m.content.startsWith('[Tool Output]'));
  return msgs.slice(-limit).map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
}

// Load providers.js; reload automatically if the desktop app updates it.
let providers = null, providersErr = '', providersMtime = 0;
function loadProviders() {
  let mt = 0;
  try { mt = fs.statSync(PROVIDERS_JS).mtimeMs; } catch {}
  if (providers && mt === providersMtime) return providers;
  try {
    for (const k of Object.keys(require.cache)) if (k.startsWith(path.join(COMPANION, 'src'))) delete require.cache[k];
    providers = require(PROVIDERS_JS);
    providersMtime = mt;
    providersErr = '';
    console.log('[bridge] loaded providers.js (mtime ' + new Date(mt).toISOString() + ')');
  } catch (e) {
    providersErr = String(e && e.message || e);
    console.error('[bridge] providers.js load failed:', providersErr);
  }
  return providers;
}
loadProviders();

function token() { try { return fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch { return ''; } }

function resolveLocalModels() {
  const def = String(process.env.OLLAMA_MODEL || 'qwen3-abliterated-8b-49k').trim();
  const fast = String(process.env.OLLAMA_MODEL_FAST || def).trim();
  const smart = String(process.env.OLLAMA_MODEL_SMART || def).trim();
  const defaultTier = (def === smart && fast !== smart) ? 'smart' : 'fast';
  return { default: def, fast, smart, defaultTier };
}
const DEFAULTS = { provider: 'auto', cloudFallback: false, autoEscalate: true, cloudProvider: 'gemini', ollamaCloudModel: String(process.env.OLLAMA_CLOUD_MODEL || DEFAULT_OLLAMA_CLOUD_MODEL).trim() || DEFAULT_OLLAMA_CLOUD_MODEL, ollamaThink: false, localModelTier: 'fast', agentMode: /^(1|true|on|yes)$/i.test(String(process.env.AGENT_MODE || '')) };
function readSettings() {
  let d = {};
  try { d = JSON.parse(fs.readFileSync(DESKTOP_SETTINGS_FILE, 'utf8')) || {}; } catch {}
  const s = { ...DEFAULTS, localModelTier: resolveLocalModels().defaultTier };
  if (PROVIDERS.includes(d.provider)) s.provider = d.provider;
  if (CLOUD_PROVIDERS.includes(d.cloudPreference)) s.cloudProvider = d.cloudPreference;
  if (typeof d.ollamaCloudModel === 'string' && d.ollamaCloudModel.trim()) s.ollamaCloudModel = d.ollamaCloudModel.trim();
  if (typeof d.autoEscalate === 'boolean') s.autoEscalate = d.autoEscalate;
  if (typeof d.ollamaThink === 'boolean') s.ollamaThink = d.ollamaThink;
  if (d.localModelTier === 'fast' || d.localModelTier === 'smart') s.localModelTier = d.localModelTier;
  if (typeof d.agentMode === 'boolean') s.agentMode = d.agentMode;
  return s;
}
function sanitizeSettings(inp, base) {
  const s = { ...base };
  if (PROVIDERS.includes(inp.provider)) s.provider = inp.provider;
  if (typeof inp.cloudFallback === 'boolean') s.cloudFallback = inp.cloudFallback;
  if (typeof inp.autoEscalate === 'boolean') s.autoEscalate = inp.autoEscalate;
  const cp = inp.cloudProvider || inp.cloudPreference;
  if (CLOUD_PROVIDERS.includes(cp)) s.cloudProvider = cp;
  if (typeof inp.ollamaCloudModel === 'string' && inp.ollamaCloudModel.trim()) s.ollamaCloudModel = inp.ollamaCloudModel.trim();
  if (typeof inp.ollamaThink === 'boolean') s.ollamaThink = inp.ollamaThink;
  if (inp.localModelTier === 'fast' || inp.localModelTier === 'smart') s.localModelTier = inp.localModelTier;
  if (typeof inp.agentMode === 'boolean') s.agentMode = inp.agentMode;
  return s;
}

const hasKey = (k) => {
  const v = process.env[k]
    || (k === 'GROK_API_KEY' ? process.env.XAI_API_KEY : '')
    || (k === 'OLLAMA_CLOUD_API_KEY' ? process.env.OLLAMA_API_KEY : '');
  return Boolean(v && !v.startsWith('your_'));
};
const ollamaBase = () => String(process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const ollamaModel = (s) => {
  const m = resolveLocalModels();
  const tier = (s && (s.localModelTier === 'fast' || s.localModelTier === 'smart')) ? s.localModelTier : readSettings().localModelTier;
  return tier === 'smart' ? m.smart : m.fast;
};
async function ollamaUp() {
  try { const r = await fetch(ollamaBase() + '/api/tags', { signal: AbortSignal.timeout(2500) }); return r.ok; } catch { return false; }
}

function isLarge(messages) {
  const last = [...messages].reverse().find((m) => m.role === 'user');
  const t = String(last && last.content || '');
  if (t.length > 600) return true;
  if (t.includes('\u0060\u0060\u0060')) return true;
  if (/\b(refactor|rewrite|implement|debug|stack ?trace|multi-?file|architect|full code|write (a|the) (script|program|app|class|function)|explain in detail|step[- ]by[- ]step|essay|summari[sz]e (this|the following))\b/i.test(t)) return true;
  return messages.reduce((n, m) => n + String(m.content || '').length, 0) > 6000;
}

const PHONE_NOTE = '\n\n(You are chatting with the user from their phone. You cannot run commands or tools from the phone; just answer in plain text.)';
function cleanMessages(arr) {
  const out = [];
  for (const m of Array.isArray(arr) ? arr : []) {
    if (!m || typeof m.content !== 'string') continue;
    const role = m.role === 'assistant' ? 'assistant' : 'user';
    const content = m.content.slice(0, 20000);
    if (!content.trim()) continue;
    out.push({ role, content });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  return out.slice(-24);
}

function looksLikeToolText(t) {
  return /^\s*(\{|<tool_call>|\[TOOL)/i.test(t || '') && /"(name|function)"|tool_call|run_bash|sandbox_/i.test(t || '');
}

async function directOllama(messages, timeoutMs, settings) {
  const body = {
    model: ollamaModel(settings), stream: false, think: false, keep_alive: '30m',
    messages: [{ role: 'system', content: 'You are Nessie, the user\'s sharp, direct personal AI companion. Reply briefly and plainly unless asked for detail.' + PHONE_NOTE + bgJobNote() }, ...messages],
    options: { num_ctx: 40960, num_predict: 600, temperature: 0.6 },
  };
  const r = await fetch(ollamaBase() + '/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
  if (!r.ok) throw new Error('Ollama HTTP ' + r.status);
  const j = await r.json();
  return String(j.message && j.message.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}

async function askOne(provider, messages, settings = {}, att = { images: [] }) {
  const timeoutMs = Math.max(Number(process.env.OLLAMA_TIMEOUT_MS || 180000), Number(process.env.BRIDGE_OLLAMA_TIMEOUT_MS || 300000)) + 15000;
  const P = loadProviders();
  if (!P || typeof P.askAI !== 'function') {
    if (provider !== 'ollama') throw new Error('Nessie providers.js unavailable: ' + providersErr);
    const text = await directOllama(messages, timeoutMs, settings);
    if (!text) throw new Error('Empty reply from Ollama');
    return { text, answeredBy: 'ollama' };
  }
  const msgs = messages.map((m, i) => (i === messages.length - 1 && m.role === 'user') ? { ...m, content: m.content + PHONE_NOTE + bgJobNote() } : m);
  const st = { cloudPreference: settings.cloudProvider, ollamaCloudModel: settings.ollamaCloudModel, autoEscalate: settings.autoEscalate, ollamaThink: settings.ollamaThink, localModelTier: settings.localModelTier, agentMode: settings.agentMode === true };
  let timer;
  const res = await Promise.race([
    P.askAI({ provider, messages: msgs, settings: st, attachments: att.images }),
    new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(provider + ' timed out')), provider === 'ollama' ? timeoutMs : Math.max(timeoutMs, 240000)); }),
  ]).finally(() => clearTimeout(timer));
  let text = String(res && res.text || '').trim();
  if (res && res.error) throw new Error(text || provider + ' failed');
  const answeredBy = res && typeof res.answeredBy === 'string' ? res.answeredBy : provider;
  const wantsTool = Boolean(res && res.toolCall) || looksLikeToolText(text);
  if (provider === 'ollama' && /^(Ollama .* failed|Ollama is not responding|Ollama took too long)/i.test(text)) throw new Error(text);
  if (wantsTool || !text || text === '(No response)') {
    try {
      if (answeredBy === 'ollama') {
        const t2 = await directOllama(messages, timeoutMs, settings);
        if (t2) return { text: t2, answeredBy: 'ollama' };
      } else {
        const r2 = await P.askAI({ provider: answeredBy, messages: [...msgs, { role: 'user', content: 'Answer directly in plain text; do not call any tools.' }], settings: st });
        const t2 = String(r2 && r2.text || '').trim();
        if (t2 && !r2.error && !r2.toolCall && !looksLikeToolText(t2)) return { text: t2, answeredBy };
      }
    } catch {}
    if (text && !looksLikeToolText(text)) return { text, answeredBy };
    throw new Error(answeredBy + ' wanted to run a desktop tool instead of answering');
  }
  return { text, answeredBy };
}

async function route(requested, messages, settings, att = { images: [] }) {
  const mode = PROVIDERS.includes(requested) ? requested : settings.provider;
  const cloud = CLOUD_PROVIDERS.includes(settings.cloudProvider) ? settings.cloudProvider : 'gemini';
  const others = CLOUD_PROVIDERS.filter((c) => c !== cloud);
  const cloudOk = (p) => p === 'ollama-cloud' ? hasKey('OLLAMA_CLOUD_API_KEY') : p === 'gemini' ? hasKey('GEMINI_API_KEY') : hasKey('GROK_API_KEY');
  const P = loadProviders();
  const nativeAuto = Boolean(P && typeof P.routeReason === 'function');
  let order;
  if (mode === 'auto' && nativeAuto) order = ['auto'];
  else if (mode === 'auto') {
    const big = settings.autoEscalate && isLarge(messages);
    order = big && cloudOk(cloud) ? [cloud, 'ollama', ...others] : (settings.cloudFallback ? ['ollama', cloud, ...others] : ['ollama']);
  } else if (mode === 'ollama') order = ['ollama']; // explicit Local = local Ollama solo, never cloud
  else order = [mode]; // explicit cloud provider = that provider only
  order = order.filter((p, i) => order.indexOf(p) === i && (p === 'ollama' || p === 'auto' || cloudOk(p)));
  const errors = [];
  for (const p of order) {
    try {
      const r = await askOne(p, messages, settings, att);
      const who = ['ollama', 'gemini', 'grok', 'ollama-cloud'].includes(r.answeredBy) ? r.answeredBy : (p === 'auto' ? 'ollama' : p);
      return { text: r.text, provider: who, requested: mode, fallback: p !== order[0] || (mode !== 'auto' && who !== mode) };
    } catch (e) {
      errors.push(p + ': ' + String(e && e.message || e).slice(0, 200));
      console.warn('[bridge] ' + p + ' failed: ' + String(e && e.message || e).slice(0, 200));
    }
  }
  throw new Error('All providers failed: ' + errors.join(' | '));
}

function send(res, code, obj) {
  const b = JSON.stringify(obj);
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(b), 'cache-control': 'no-store' });
  res.end(b);
}
function readBody(req, limit = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let n = 0; const chunks = [];
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new Error('body too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { const s = Buffer.concat(chunks).toString('utf8'); if (!s) return resolve({}); try { resolve(JSON.parse(s)); } catch { reject(new Error('invalid JSON')); } });
    req.on('error', reject);
  });
}
function authed(req) {
  const t = String(process.env.BRIDGE_TOKEN || '').trim() || token();
  if (!t) return process.env.BRIDGE_NO_AUTH === '1' || process.env.BRIDGE_NO_AUTH === 'true';
  const h = String(req.headers.authorization || '');
  const got = h.startsWith('Bearer ') ? h.slice(7).trim() : String(req.headers['x-nessie-token'] || '').trim();
  const a = Buffer.from(got), b = Buffer.from(t);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function status() {
  const P = loadProviders();
  const s = readSettings();
  const lm = resolveLocalModels();
  return {
    ok: true, name: 'nessie-phone-bridge', version: 5, history: true, uploads: true, streamingUploads: true, maxUploadBytes: MAX_UPLOAD,
    model: ollamaModel(s), ollama: await ollamaUp(),
    providers: { ollama: true, 'ollama-cloud': hasKey('OLLAMA_CLOUD_API_KEY'), gemini: hasKey('GEMINI_API_KEY'), grok: hasKey('GROK_API_KEY') },
    models: { fast: lm.fast, smart: lm.smart, active: ollamaModel(s), ollamaCloud: s.ollamaCloudModel, ollamaCloudModels: (P && P.FALLBACK_OLLAMA_CLOUD_MODELS) || [], gemini: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', grok: process.env.GROK_MODEL || 'grok-4.7' },
    providersLoaded: Boolean(P), nativeAuto: Boolean(P && typeof P.routeReason === 'function'), settings: s,
  };
}

const server = http.createServer(async (req, res) => {
  const url = (req.url || '/').split('?')[0];
  try {
    if (url === '/api/ping') return send(res, 200, { ok: true, name: 'nessie-phone-bridge' });
    if (!authed(req)) return send(res, 401, { ok: false, error: 'unauthorized' });
    if (url === '/api/upload' && req.method === 'POST') { receiveUpload(req, res); return; }
    if ((url === '/api/health' || url === '/api/status') && req.method === 'GET') return send(res, 200, await status());
    if (url === '/api/history' && req.method === 'GET') { const h = readHistory(); return send(res, 200, { ok: true, rev: h.rev, messages: h.messages }); }
    if (url === '/api/history/clear' && req.method === 'POST') { const h = clearHistory(); return send(res, 200, { ok: true, rev: h.rev, messages: [] }); }
    if (url === '/api/settings' && req.method === 'GET') return send(res, 200, { ok: true, settings: readSettings() });
    if (url === '/api/settings' && (req.method === 'POST' || req.method === 'PUT')) {
      // Desktop settings are only read; the phone keeps its own choices and sends them per request.
      return send(res, 200, { ok: true, settings: readSettings(), readOnly: true });
    }
    if (url === '/api/jobs' && req.method === 'GET') {
      const jobs = readJobs().jobs;
      return send(res, 200, { ok: true, jobs: jobs.slice().reverse().map((j) => publicJob(j)), running: jobs.filter((j) => j.status === 'running').length });
    }
    if (url === '/api/jobs' && req.method === 'POST') {
      let body;
      try { body = await readBody(req, 1024 * 1024); } catch (e) { return send(res, 400, { ok: false, error: String(e.message) }); }
      try { const j = startJob({ title: body.title, command: body.command, cwd: body.cwd, source: 'api' }); return send(res, 200, { ok: true, job: publicJob(j) }); }
      catch (e) { return send(res, 400, { ok: false, error: String(e.message || e) }); }
    }
    const jm = url.match(/^\/api\/jobs\/(\d+)(\/cancel)?$/);
    if (jm) {
      const id = Number(jm[1]);
      if (!jm[2] && req.method === 'GET') { const j = readJobs().jobs.find((x) => x.id === id); return j ? send(res, 200, { ok: true, job: publicJob(j, 20000) }) : send(res, 404, { ok: false, error: 'no job #' + id }); }
      if (jm[2] && req.method === 'POST') { const r = cancelJob(id); return send(res, r.ok ? 200 : (r.job ? 409 : 404), r); }
    }
    if (url === '/api/chat' && req.method === 'POST') {
      let body;
      try { body = await readBody(req); }
      catch (e) { return send(res, /too large/.test(String(e.message)) ? 413 : 400, { ok: false, error: /too large/.test(String(e.message)) ? 'Attachments too large (max 25 MB per request).' : String(e.message) }); }
      let messages = cleanMessages(body.messages);
      const hasUp = Array.isArray(body.uploadedFiles) && body.uploadedFiles.length > 0;
      const hasAtt = (Array.isArray(body.attachments) && body.attachments.length > 0) || hasUp;
      if (!messages.length && hasAtt) messages = [{ role: 'user', content: 'Attached file(s): ' + [...(Array.isArray(body.attachments) ? body.attachments : []), ...(hasUp ? body.uploadedFiles : [])].map((a) => a && a.name || 'file').join(', ') }];
      if (!messages.length && typeof body.message === 'string') messages = [{ role: 'user', content: body.message }];
      if (!messages.length || messages[messages.length - 1].role !== 'user') return send(res, 400, { ok: false, error: 'messages must end with a user message' });
      const settings = sanitizeSettings(body, readSettings());
      // Use the shared thread as context so phone replies remember desktop turns and vice versa.
      const newUser = messages[messages.length - 1];
      const slash = handleSlash(newUser.content);
      if (slash !== null) {
        try { appendHistory([{ role: 'user', content: String(body.displayText || newUser.content).slice(0, 20000), source: 'phone' }, { role: 'assistant', content: slash, source: 'phone', provider: 'background-job' }]); } catch (e) { console.warn('[bridge] history save failed: ' + String(e.message || e).slice(0, 120)); }
        return send(res, 200, { ok: true, text: slash, reply: slash, provider: 'background-job', requested: body.provider || 'auto', fallback: false, ms: 0 });
      }
      const shared = historyContext();
      if (shared.length) {
        const merged = [...shared];
        while (merged.length && merged[0].role !== 'user') merged.shift();
        messages = [...merged, newUser];
      }
      let att = { context: '', images: [], saved: [] };
      if (hasAtt) {
        try {
          att = handleAttachments(body.attachments);
          if (hasUp) {
            const up = handleUploadedFiles(body.uploadedFiles);
            att = { context: att.context + (att.context ? up.context.replace(/^\n\n\[Attached files from phone\]/, '') : up.context), images: [...att.images, ...up.images], saved: [...att.saved, ...up.saved] };
          }
        }
        catch (e) { return send(res, 500, { ok: false, error: 'Could not save attachments: ' + String(e.message || e).slice(0, 200) }); }
        const li = messages.length - 1;
        messages[li] = { ...messages[li], content: messages[li].content + att.context };
        console.log('[bridge] saved ' + att.saved.length + ' attachment(s): ' + att.saved.map((x) => path.basename(x.path) + ' ' + x.size + 'B').join(', '));
      }
      const t0 = Date.now();
      try {
        const r = await route(body.provider, messages, settings, att);
        const bg = processBgDirectives(r.text);
        r.text = bg.text || (bg.started.length ? bg.started.map((j) => 'Started background job #' + j.id + ': ' + j.title).join('\n') : r.text);
        try {
          const labels = att.saved.map((x) => x.name);
          const userShown = String(body.displayText || newUser.content).slice(0, 20000);
          appendHistory([
            { role: 'user', content: userShown, source: 'phone', attachments: labels },
            { role: 'assistant', content: r.text, source: 'phone', provider: r.provider },
          ]);
        } catch (e) { console.warn('[bridge] history save failed: ' + String(e.message || e).slice(0, 120)); }
        console.log('[bridge] chat ' + r.requested + ' -> ' + r.provider + ' ' + (Date.now() - t0) + 'ms from ' + req.socket.remoteAddress);
        return send(res, 200, { ok: true, text: r.text, reply: r.text, provider: r.provider, requested: r.requested, fallback: r.fallback, ms: Date.now() - t0, agentMode: settings.agentMode === true, model: r.provider === 'ollama' ? ollamaModel(settings) : (r.provider === 'ollama-cloud' ? settings.ollamaCloudModel : undefined), attachments: att.saved.map((x) => ({ name: x.name, size: x.size, saved: path.basename(x.path) })) });
      } catch (e) {
        return send(res, 502, { ok: false, error: String(e.message || e) });
      }
    }
    return send(res, 404, { ok: false, error: 'not found' });
  } catch (e) {
    return send(res, 400, { ok: false, error: String(e && e.message || e) });
  }
});
server.requestTimeout = 0;
server.headersTimeout = 60000;
recoverJobs();
server.listen(PORT, HOST, () => console.log('[bridge] listening on 0.0.0.0:' + PORT + ' model=' + ollamaModel()));

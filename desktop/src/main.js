const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, desktopCapturer, dialog, nativeImage, session, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { exec, execFile, spawn } = require('child_process');
const { promisify } = require('util');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const execFileAsync = promisify(execFile);
const { askAI, runAgentLoop, AGENT_MODE_DEFAULT, listOllamaModels, listOllamaCloudModels, listLocalAbliteratedCatalog, LOCAL_ABLITERATED_CATALOG, resolveOllamaModels, hasOllamaCloudKey, DEFAULT_OLLAMA_CLOUD_MODEL, FALLBACK_OLLAMA_CLOUD_MODELS } = require('./ai/providers');
let _localCatalogCache = null;
const sandbox = require('./sandbox');
const extras = require('./extras');
const mcpUi = require('./mcp-ui');
const PROVIDERS = ['auto', 'gemini', 'grok', 'ollama', 'ollama-cloud'];
const CLOUD_PREFS = ['gemini', 'grok', 'ollama-cloud'];

// ---- Provider settings (persisted; shared by tray menu + Nessie window) ----
const PROVIDER_SETTINGS_FILE = path.join(os.homedir(), '.local', 'share', 'nessie-companion', 'provider-settings.json');
const providerSettings = {
  provider: 'auto',
  cloudPreference: 'gemini',
  ollamaCloudModel: String(process.env.OLLAMA_CLOUD_MODEL || DEFAULT_OLLAMA_CLOUD_MODEL).trim() || DEFAULT_OLLAMA_CLOUD_MODEL,
  ollamaLocalModel: '',
  autoEscalate: true,
  ollamaThink: false,
  localModelTier: resolveOllamaModels().defaultTier,
  agentMode: AGENT_MODE_DEFAULT,
};
function loadProviderSettings() {
  const def = String(process.env.DEFAULT_PROVIDER || 'auto').toLowerCase();
  providerSettings.provider = PROVIDERS.includes(def) ? def : 'auto';
  try {
    const j = JSON.parse(fs.readFileSync(PROVIDER_SETTINGS_FILE, 'utf8'));
    if (PROVIDERS.includes(j.provider)) providerSettings.provider = j.provider;
    if (CLOUD_PREFS.includes(j.cloudPreference)) providerSettings.cloudPreference = j.cloudPreference;
    if (typeof j.ollamaCloudModel === 'string' && j.ollamaCloudModel.trim()) providerSettings.ollamaCloudModel = j.ollamaCloudModel.trim();
    if (typeof j.ollamaLocalModel === 'string') providerSettings.ollamaLocalModel = j.ollamaLocalModel.trim();
    if (typeof j.autoEscalate === 'boolean') providerSettings.autoEscalate = j.autoEscalate;
    if (typeof j.ollamaThink === 'boolean') providerSettings.ollamaThink = j.ollamaThink;
    if (j.localModelTier === 'fast' || j.localModelTier === 'smart') providerSettings.localModelTier = j.localModelTier;
    if (typeof j.agentMode === 'boolean') providerSettings.agentMode = j.agentMode;
  } catch {}
}
function saveProviderSettings() {
  try {
    fs.mkdirSync(path.dirname(PROVIDER_SETTINGS_FILE), { recursive: true });
    fs.writeFileSync(PROVIDER_SETTINGS_FILE, JSON.stringify(providerSettings, null, 2));
  } catch (e) { console.warn('[provider-settings] save failed:', e.message); }
}
loadProviderSettings();

// ---- Avatar selection (Nessie), persisted separately so provider settings stay untouched ----
const AVATAR_SETTINGS_FILE = path.join(os.homedir(), '.local', 'share', 'nessie-companion', 'avatar-settings.json');
let avatarModel = 'default';
function loadAvatarSettings() {
  try { const j = JSON.parse(fs.readFileSync(AVATAR_SETTINGS_FILE, 'utf8')); if (j.avatar === 'default') avatarModel = j.avatar; } catch {}
}
function saveAvatarSettings() {
  try { fs.mkdirSync(path.dirname(AVATAR_SETTINGS_FILE), { recursive: true }); fs.writeFileSync(AVATAR_SETTINGS_FILE, JSON.stringify({ avatar: avatarModel }, null, 2)); }
  catch (e) { console.warn('[avatar-settings] save failed:', e.message); }
}
function setAvatarModel(name) {
  if (name !== 'default') return avatarModel;
  avatarModel = name;
  saveAvatarSettings();
  refreshTrayMenu();
  mainWindow?.webContents.send('avatar-changed', avatarModel);
  console.log('[avatar] selected', avatarModel);
  return avatarModel;
}
loadAvatarSettings();

let mainWindow = null;
let tray = null;
let isQuitting = false;
let currentProvider = providerSettings.provider;

// ---- Shared chat history with the phone (nessie-phone-bridge writes the same file) ----
const CHAT_HISTORY_FILE = path.join(os.homedir(), '.local', 'share', 'nessie-companion', 'chat-history.json');
const CHAT_HISTORY_LOCK = CHAT_HISTORY_FILE + '.lock';
function readChatHistory() {
  try { const j = JSON.parse(fs.readFileSync(CHAT_HISTORY_FILE, 'utf8')); return { rev: Number(j.rev) || 0, messages: Array.isArray(j.messages) ? j.messages : [] }; }
  catch { return { rev: 0, messages: [] }; }
}
function withChatHistoryLock(fn) {
  fs.mkdirSync(path.dirname(CHAT_HISTORY_FILE), { recursive: true });
  const start = Date.now();
  for (;;) {
    try { fs.mkdirSync(CHAT_HISTORY_LOCK); break; } catch {
      try { if (Date.now() - fs.statSync(CHAT_HISTORY_LOCK).mtimeMs > 10000) fs.rmdirSync(CHAT_HISTORY_LOCK); } catch {}
      if (Date.now() - start > 5000) break;
      try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25); } catch {}
    }
  }
  try { return fn(); } finally { try { fs.rmdirSync(CHAT_HISTORY_LOCK); } catch {} }
}
function writeChatHistory(h) {
  const tmp = CHAT_HISTORY_FILE + '.tmp-desktop';
  fs.writeFileSync(tmp, JSON.stringify(h), { mode: 0o600 });
  fs.renameSync(tmp, CHAT_HISTORY_FILE);
}
ipcMain.handle('chat-history-get', () => readChatHistory());
ipcMain.handle('chat-history-append', (_e, entries) => withChatHistoryLock(() => {
  const h = readChatHistory();
  const added = [];
  for (const e of Array.isArray(entries) ? entries : []) {
    if (!e || (e.role !== 'user' && e.role !== 'assistant') || typeof e.content !== 'string') continue;
    const m = { id: require('crypto').randomUUID(), ts: Date.now(), role: e.role, content: e.content.slice(0, 20000), source: 'desktop' };
    if (typeof e.provider === 'string') m.provider = e.provider.slice(0, 80);
    if (Array.isArray(e.attachments)) m.attachments = e.attachments.map((a) => String(a).slice(0, 200)).slice(0, 20);
    h.messages.push(m); added.push(m);
  }
  if (h.messages.length > 2000) h.messages = h.messages.slice(-2000);
  h.rev += 1;
  writeChatHistory(h);
  lastHistoryRev = h.rev;
  return { ...h, added };
}));
ipcMain.handle('chat-history-clear', () => withChatHistoryLock(() => {
  const h = readChatHistory();
  const n = { rev: h.rev + 1, messages: [] };
  writeChatHistory(n); lastHistoryRev = n.rev;
  return n;
}));
let lastHistoryRev = -1;
setInterval(() => {
  try {
    const h = readChatHistory();
    if (h.rev !== lastHistoryRev) {
      lastHistoryRev = h.rev;
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('chat-history-changed', h);
    }
  } catch {}
}, 2000);


// Wayland: prefer Ozone auto-detection
app.commandLine.appendSwitch('ozone-platform', 'x11'); // X11 so the window can be placed top-right

// Single-instance lock so `electron . --toggle` works on Wayland via OS shortcuts
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (argv.includes('--mic')) {
      micToggle();
    } else if (argv.includes('--wake')) {
      wakeListen();
    } else if (argv.includes('--test-followup')) {
      if (mainWindow) {
        showCompanion();
        mainWindow.webContents.send('test-followup');
      }
    } else if (argv.includes('--toggle')) {
      toggleOverlay();
    } else if (mainWindow) {
      placeTopRight(); mainWindow.show();
      mainWindow.focus();
    }
  });
}

// End key (GNOME custom keybinding -> launch.sh --mic): show the overlay if hidden, then start/stop the mic.
function showCompanion() {
  if (!mainWindow) return;
  if (!mainWindow.isVisible()) {
    placeTopRight(); mainWindow.show();
    mainWindow.focus();
    mainWindow.webContents.send('overlay-toggled', { visible: true });
  } else {
    mainWindow.focus();
  }
}
function micLockPath() {
  const runtime = process.env.XDG_RUNTIME_DIR || `/run/user/${process.getuid?.() || 1000}`;
  return path.join(runtime, 'companion-mic.lock');
}
function setMicLock(on) {
  const pth = micLockPath();
  try {
    if (on) {
      fs.mkdirSync(path.dirname(pth), { recursive: true });
      fs.writeFileSync(pth, String(process.pid));
    } else {
      fs.unlink(pth, () => {});
    }
  } catch (e) { console.warn('[mic-lock]', e.message); }
}
function playChime() {
  const chime = path.join(__dirname, '..', 'wake', 'chime.wav');
  if (!fs.existsSync(chime)) return;
  spawn('pw-play', [chime], { stdio: 'ignore' }).on('error', () => {
    spawn('paplay', [chime], { stdio: 'ignore' }).on('error', () => {});
  });
}
function wakeListen() {
  if (!mainWindow) return;
  if (String(process.env.WAKE_WORD || 'on').toLowerCase() === 'off') return;
  console.log('[mic-wake]');
  showCompanion();
  setMicLock(true);
  playChime();
  const timeoutSec = Math.max(1, Number(process.env.WAKE_TIMEOUT || 5) || 5);
  mainWindow.webContents.send('mic-wake', { timeoutSec });
}
function micToggle() {
  if (!mainWindow) return;
  console.log('[mic-toggle]');
  showCompanion();
  mainWindow.webContents.send('mic-toggle');
}

const BOUNDS_FILE = path.join(require('os').homedir(), '.local', 'share', 'nessie-companion', 'window-bounds.json');
let boundsSaveTimer = null;

function clampToScreen(b) {
  try {
    const { screen } = require('electron');
    const wa = screen.getPrimaryDisplay().workArea;
    const width = Math.min(b.width, wa.width);
    const height = Math.min(b.height, wa.height);
    let x = Number(b.x), y = Number(b.y);
    if (!Number.isFinite(x) || x < wa.x || x + width > wa.x + wa.width) x = wa.x + wa.width - width - 12;
    if (!Number.isFinite(y) || y < wa.y || y + height > wa.y + wa.height) y = wa.y + 12;
    return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
  } catch { return b; }
}

function loadSavedBounds() {
  try {
    const raw = JSON.parse(require('fs').readFileSync(BOUNDS_FILE, 'utf8'));
    if (raw && Number.isFinite(raw.width) && Number.isFinite(raw.height) && raw.width >= 200 && raw.height >= 200) {
      return clampToScreen(raw);
    }
  } catch {}
  try {
    const { screen } = require('electron');
    const wa = screen.getPrimaryDisplay().workArea;
    const w = Math.min(460, Math.round(wa.width * 0.34));
    const h = Math.min(840, wa.height - 64);
    const seeded = clampToScreen({ x: wa.x + wa.width - w - 16, y: wa.y + 32, width: w, height: h });
    require('fs').mkdirSync(path.dirname(BOUNDS_FILE), { recursive: true });
    require('fs').writeFileSync(BOUNDS_FILE, JSON.stringify(seeded, null, 2));
    return seeded;
  } catch {}
  return null;
}

function saveCurrentBounds() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const b = mainWindow.getBounds();
    if (b && b.width >= 200 && b.height >= 200) {
      require('fs').mkdirSync(path.dirname(BOUNDS_FILE), { recursive: true });
      require('fs').writeFileSync(BOUNDS_FILE, JSON.stringify(b, null, 2));
    }
  } catch {}
}

function scheduleSaveBounds() {
  clearTimeout(boundsSaveTimer);
  boundsSaveTimer = setTimeout(saveCurrentBounds, 300);
}

function placeTopRight() {
  if (!mainWindow) return;
  const saved = loadSavedBounds();
  if (saved) {
    mainWindow.setBounds(saved);
    return;
  }
  const { screen } = require('electron');
  const wa = screen.getPrimaryDisplay().workArea;
  const [w] = mainWindow.getSize();
  mainWindow.setPosition(wa.x + wa.width - w - 12, wa.y + 12);
}

function toggleOverlay() {
  if (!mainWindow) return;
  console.log('[toggle]', mainWindow.isVisible() ? 'hide' : 'show');
  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    placeTopRight(); mainWindow.show();
    mainWindow.focus();
    mainWindow.webContents.send('overlay-toggled', { visible: true });
  }
}

function providerTrayItems() {
  const setP = (p) => { applyProviderSettings({ provider: p }); };
  const om = resolveOllamaModels();
  const isCloudBrain = currentProvider === 'gemini' || currentProvider === 'grok' || currentProvider === 'ollama-cloud' || (currentProvider === 'auto' && providerSettings.autoEscalate !== false);
  const isSmartBrain = !isCloudBrain && providerSettings.localModelTier === 'smart';
  const isFastBrain = !isCloudBrain && !isSmartBrain;
  const slowTag = (os.totalmem() / 1e9) < 12 ? ' — slower ~1-3m' : '';
  const cloudName = providerSettings.cloudPreference === 'ollama-cloud'
    ? `Ollama Cloud: ${providerSettings.ollamaCloudModel}`
    : providerSettings.cloudPreference === 'grok' ? 'Grok' : 'Gemini';
  const setCloudPref = (cp) => {
    const patch = { cloudPreference: cp };
    if (CLOUD_PREFS.includes(currentProvider)) patch.provider = cp;
    applyProviderSettings(patch);
  };
  return [
    {
      label: 'Brain (Model)',
      submenu: [
        { label: 'Fast (' + om.fast.replace(/^huihui_ai\//, '') + ')', type: 'radio', checked: isFastBrain && !providerSettings.ollamaLocalModel, click: () => applyProviderSettings({ provider: 'ollama', localModelTier: 'fast', ollamaLocalModel: '', autoEscalate: false }) },
        { label: 'Smart (' + om.smart.replace(/^huihui_ai\//, '') + slowTag + ')', type: 'radio', checked: isSmartBrain && !providerSettings.ollamaLocalModel, click: () => applyProviderSettings({ provider: 'ollama', localModelTier: 'smart', ollamaLocalModel: '', autoEscalate: false }) },
        { label: `Cloud (${cloudName})`, type: 'radio', checked: isCloudBrain, click: () => applyProviderSettings({ provider: providerSettings.cloudPreference || 'ollama-cloud', autoEscalate: true }) },
      ],
    },
    { type: 'separator' },
    { label: 'Auto (Local -> Cloud)', type: 'radio', checked: currentProvider === 'auto', click: () => setP('auto') },
    { label: 'Use Ollama (local)', type: 'radio', checked: currentProvider === 'ollama', click: () => setP('ollama') },
    { label: `Use Ollama Cloud (${providerSettings.ollamaCloudModel})`, type: 'radio', checked: currentProvider === 'ollama-cloud', click: () => applyProviderSettings({ provider: 'ollama-cloud', cloudPreference: 'ollama-cloud' }) },
    { label: 'Use Gemini', type: 'radio', checked: currentProvider === 'gemini', click: () => setP('gemini') },
    { label: 'Use Grok', type: 'radio', checked: currentProvider === 'grok', click: () => setP('grok') },
    {
      label: 'Cloud backend',
      submenu: [
        { label: 'Ollama Cloud', type: 'radio', checked: providerSettings.cloudPreference === 'ollama-cloud', click: () => setCloudPref('ollama-cloud') },
        { label: 'Gemini', type: 'radio', checked: providerSettings.cloudPreference === 'gemini', click: () => setCloudPref('gemini') },
        { label: 'Grok', type: 'radio', checked: providerSettings.cloudPreference === 'grok', click: () => setCloudPref('grok') },
      ],
    },
    {
      label: 'Local Model (Abliterated)',
      submenu: (() => {
        const list = Array.isArray(_localCatalogCache) && _localCatalogCache.length ? _localCatalogCache : LOCAL_ABLITERATED_CATALOG;
        const active = providerSettings.ollamaLocalModel || (providerSettings.localModelTier === 'smart' ? om.smart : om.fast);
        const ready = list.filter((m) => m.installed);
        const unpulled = list.filter((m) => !m.installed);
        const mk = (m) => ({
          label: (m.installed ? '✓ ' : '⬇ ') + m.name + ' (' + m.sizeGb + 'GB' + (m.speedHint ? ' · ' + m.speedHint : '') + ')',
          type: 'radio',
          checked: currentProvider === 'ollama' && (active === m.id || active + ':latest' === m.id),
          click: () => applyProviderSettings({ provider: 'ollama', ollamaLocalModel: m.id, localModelTier: m.sizeGb <= 3.5 ? 'fast' : 'smart', autoEscalate: false }),
        });
        const items = ready.map(mk);
        if (ready.length && unpulled.length) items.push({ type: 'separator' });
        items.push(...unpulled.map(mk));
        return items;
      })(),
    },
    {
      label: 'Ollama Cloud model',
      submenu: FALLBACK_OLLAMA_CLOUD_MODELS.slice(0, 15).map((m) => ({
        label: m,
        type: 'radio',
        checked: providerSettings.ollamaCloudModel === m,
        click: () => applyProviderSettings({ ollamaCloudModel: m }),
      })),
    },
    { label: 'Auto: escalate large/complex tasks to cloud', type: 'checkbox', checked: providerSettings.autoEscalate, click: (item) => applyProviderSettings({ autoEscalate: Boolean(item.checked) }) },
    { label: 'Ollama thinking mode', type: 'checkbox', checked: providerSettings.ollamaThink, click: (item) => applyProviderSettings({ ollamaThink: Boolean(item.checked) }) },
    { type: 'separator' },
    { label: 'Agent Mode (verified step-by-step)', type: 'checkbox', checked: providerSettings.agentMode === true, click: (item) => applyProviderSettings({ agentMode: Boolean(item.checked) }) },
  ];
}

function refreshTrayMenu() {
  if (!tray) return;
  try { tray.setContextMenu(Menu.buildFromTemplate(trayTemplate())); } catch (e) { console.warn('[tray]', e.message); }
}

function applyProviderSettings(patch) {
  patch = patch || {};
  if (PROVIDERS.includes(patch.provider)) { providerSettings.provider = patch.provider; currentProvider = patch.provider; }
  if (CLOUD_PREFS.includes(patch.cloudPreference)) providerSettings.cloudPreference = patch.cloudPreference;
  if (typeof patch.ollamaCloudModel === 'string' && patch.ollamaCloudModel.trim()) providerSettings.ollamaCloudModel = patch.ollamaCloudModel.trim();
  if (typeof patch.ollamaLocalModel === 'string') providerSettings.ollamaLocalModel = patch.ollamaLocalModel.trim();
  if (typeof patch.autoEscalate === 'boolean') providerSettings.autoEscalate = patch.autoEscalate;
  if (typeof patch.ollamaThink === 'boolean') providerSettings.ollamaThink = patch.ollamaThink;
  if (patch.localModelTier === 'fast' || patch.localModelTier === 'smart') providerSettings.localModelTier = patch.localModelTier;
  if (typeof patch.agentMode === 'boolean') providerSettings.agentMode = patch.agentMode;
  saveProviderSettings();
  refreshTrayMenu();
  mainWindow?.webContents.send('provider-changed', { ...providerSettings });
  return { ...providerSettings };
}

function avatarTrayItems() {
  return [{
    label: 'Avatar',
    submenu: [
      { label: 'Nessie (Default)', type: 'radio', checked: avatarModel === 'default', click: () => setAvatarModel('default') },
    ],
  }];
}

function trayTemplate() {
  return [
    { label: 'Show / Hide Companion', click: toggleOverlay },
    { type: 'separator' },
    ...providerTrayItems(),
    { type: 'separator' },
    ...avatarTrayItems(),
    { type: 'separator' },
    { label: 'Open Sandbox Folder', click: () => { sandbox.ensureSandbox(); shell.openPath(sandbox.sandboxDir()); } },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ];
}

function createTrayIcon() {
  // 16x16 cyan glowing dot PNG (base64) so no external icon file is required
  const iconDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAWElEQVR4nGNgGAWjgP6A8T8DAwMDw38GBgYGBgYGBgZGBgYGBiYGBgYGRgYGBgYmBgYGBkYGBgYGJgYGBgZGBgYGBiYGBgYGRgYGBgYmBgYGBkYGBgYGhgEBAwMAj20H8dW1k2kAAAAASUVORK5CYII=';
  const icon = nativeImage.createFromDataURL(iconDataUrl);
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate(trayTemplate());
  tray.setToolTip('AI Desktop Companion');
  tray.setContextMenu(contextMenu);
  tray.on('click', toggleOverlay);
}

function createWindow() {
  const initialBounds = loadSavedBounds() || { width: 300, height: 470, x: 0, y: 0 };
  mainWindow = new BrowserWindow({
    width: initialBounds.width,
    height: initialBounds.height,
    x: initialBounds.x,
    y: initialBounds.y,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.on('move', scheduleSaveBounds);
  mainWindow.on('resize', scheduleSaveBounds);
  // Home/toggle hides; closing the window must not quit the app (tray + systemd keep it up).
  mainWindow.on('close', (e) => {
    if (!isQuitting && !process.env.COMPANION_SHOT) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
  // Test hook: COMPANION_SHOT=/path.png captures the window after load, then quits.
  if (process.env.COMPANION_SHOT) {
    setTimeout(async () => {
      try {
        const img = await mainWindow.webContents.capturePage();
        fs.writeFileSync(process.env.COMPANION_SHOT, img.toPNG());
      } catch (e) { console.error('shot failed', e); }
      app.quit();
    }, Number(process.env.COMPANION_SHOT_DELAY || 15000));
  }
}

function cleanTranscript(text) {
  let t = String(text || '').replace(/\r/g, '').trim();
  // Strip leading/trailing bracketed tokens like [BLANK_AUDIO], [Music], etc.
  t = t.replace(/^(?:\[[^\]]*\]\s*)+/g, '').replace(/(?:\s*\[[^\]]*\])+$/g, '').trim();
  return t;
}

if (gotLock) {
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    const allowed = new Set(['media', 'mediaKeySystem', 'display-capture', 'audioCapture']);
    callback(allowed.has(permission));
  });

  createWindow(); placeTopRight();
  createTrayIcon();
  if (process.argv.includes('--mic')) mainWindow.webContents.once('did-finish-load', () => setTimeout(micToggle, 1500));

  const hotkey = process.env.TOGGLE_HOTKEY || 'Super+Alt+C';
  const ok = globalShortcut.register(hotkey, toggleOverlay);
  if (!ok) {
    console.warn(`[Hotkey] Could not register "${hotkey}" (common on Wayland; use desktop shortcut -> --toggle).`);
  }
  startPresenceWatch();
});
}


app.on('before-quit', () => { isQuitting = true; });
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', (e) => {
  // Stay in the tray unless the user chose Quit
  e.preventDefault?.();
});


// ---- Presence check: random 5-10 min face match (no blink). Stranger -> speak, USB-lock new devices, lock screen, save ~/Intruder. ----
const PRESENCE_SCRIPT = path.join(__dirname, '..', 'scripts', 'presence-scan.py');
const PRESENCE_PYTHON = '/opt/faceunlock/venv/bin/python';
const USB_TOOL = '/usr/local/sbin/companion-usb';
const INTRUDER_PHRASE = "You're not supposed to be on here";
let usbLockedByUs = false;
let presenceTimer = null;

function presenceOn() {
  const v = String(process.env.PRESENCE_CHECK || 'on').toLowerCase();
  return v !== '0' && v !== 'off' && v !== 'false' && v !== 'no';
}
function presenceMinutes(name, fallback) {
  const n = parseFloat(String(process.env[name] || fallback).trim());
  if (!Number.isFinite(n)) return fallback;
  return Math.min(60, Math.max(1, n));
}
function presenceDelayMs() {
  // PRESENCE_MIN / PRESENCE_MAX are minutes. Clamp so setTimeout cannot overflow (delay > 2^31-1 becomes 1ms in Node).
  let minM = presenceMinutes('PRESENCE_MIN', 5);
  let maxM = presenceMinutes('PRESENCE_MAX', 10);
  if (maxM < minM) maxM = minM;
  const ms = (minM + Math.random() * (maxM - minM)) * 60 * 1000;
  return Math.round(Math.min(20 * 60 * 1000, Math.max(60 * 1000, ms)));
}
function presenceLog(msg, extra) {
  const line = `[presence] ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })} ET ${msg}${extra ? ' ' + extra : ''}`;
  console.log(line);
  try {
    const logDir = path.join(__dirname, '..', 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(path.join(logDir, 'presence.log'), line + '\n');
  } catch {}
}
function runPresenceScan(extraArgs = []) {
  return new Promise((resolve) => {
    const args = ['-n', PRESENCE_PYTHON, '-s', PRESENCE_SCRIPT, '--user', os.userInfo().username, '--seconds', '1.6', ...extraArgs];
    const env = { ...process.env, PRESENCE_UID: String(os.userInfo().uid), PRESENCE_GID: String(os.userInfo().gid) };
    execFile('sudo', args, { timeout: 12000, env, maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
      try {
        const line = String(stdout || '').trim().split('\n').filter(Boolean).pop();
        if (!line) throw new Error(err ? err.message : (stderr || 'no output'));
        resolve(JSON.parse(line));
      } catch (e) {
        resolve({ result: 'error', reason: e.message || String(stderr || err) });
      }
    });
  });
}
function sessionLocked() {
  return new Promise((resolve) => {
    execFile('gdbus', ['call', '--session', '--dest', 'org.gnome.ScreenSaver', '--object-path', '/org/gnome/ScreenSaver', '--method', 'org.gnome.ScreenSaver.GetActive'], { timeout: 2000 }, (err, stdout) => {
      if (!err && /true/i.test(String(stdout))) return resolve(true);
      execFile('loginctl', ['show-session', '4', '-p', 'LockedHint', '--value'], { timeout: 2000 }, (e2, out2) => {
        resolve(String(out2 || '').trim() === 'yes');
      });
    });
  });
}
function usbCtl(cmd) {
  return new Promise((resolve) => {
    execFile('sudo', ['-n', USB_TOOL, cmd], { timeout: 5000 }, (err, stdout, stderr) => {
      if (err) presenceLog(`usb ${cmd} failed`, stderr || err.message);
      else presenceLog(`usb ${cmd}`, String(stdout || '').trim());
      resolve(!err);
    });
  });
}
function speakIntruderPhrase() {
  return new Promise((resolve) => {
    const bin = process.env.PIPER_BIN || path.join(os.homedir(), 'apps/piper/venv/bin/piper');
    const voice = process.env.PIPER_VOICE || path.join(os.homedir(), 'apps/piper/voices/en_US-hfc_female-medium.onnx');
    const tmp = path.join(os.tmpdir(), `companion-alert-${Date.now()}.wav`);
    const done = () => { fs.unlink(tmp, () => {}); resolve(); };
    const child = spawn(bin, ['--model', voice, '--output_file', tmp], { env: process.env, stdio: ['pipe', 'ignore', 'pipe'] });
    const t = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} done(); }, 12000);
    child.on('close', (code) => {
      if (code !== 0 || !fs.existsSync(tmp)) { clearTimeout(t); return done(); }
      const play = spawn('pw-play', [tmp], { stdio: 'ignore' });
      play.on('close', () => { clearTimeout(t); done(); });
      play.on('error', () => {
        const p2 = spawn('paplay', [tmp], { stdio: 'ignore' });
        p2.on('close', () => { clearTimeout(t); done(); });
        p2.on('error', () => { clearTimeout(t); done(); });
      });
    });
    child.on('error', () => { clearTimeout(t); done(); });
    child.stdin.end(INTRUDER_PHRASE);
  });
}
async function handleIntruder(scans, dryRun) {
  presenceLog(dryRun ? 'DRY-RUN mismatch (no lock)' : 'intruder confirmed', JSON.stringify({
    scans: scans.map((s) => ({ result: s.result, sim: s.sim, saved: s.saved })),
  }));
  if (dryRun) return;
  try { await speakIntruderPhrase(); } catch (e) { presenceLog('speak failed', e.message); }
  if (String(process.env.PRESENCE_USB_LOCK || 'on').toLowerCase() !== 'off') {
    if (await usbCtl('lock')) usbLockedByUs = true;
  }
  execFile('loginctl', ['lock-session'], { timeout: 3000 }, (err) => {
    if (err) presenceLog('lock-session failed', err.message);
  });
}
function lockScreenOnly() {
  execFile('loginctl', ['lock-session'], { timeout: 3000 }, (err) => {
    if (err) presenceLog('lock-session failed', err.message);
    else presenceLog('screen locked (away)');
  });
}
function suspendOnAway() {
  execFile('loginctl', ['lock-session'], { timeout: 3000 }, () => {
    execFile('systemctl', ['suspend'], { timeout: 5000 }, (err) => {
      if (err) presenceLog('suspend failed (away)', err.message);
      else presenceLog('suspended (away, caffeine off, 2 misses)');
    });
  });
}
function isCaffeineActive() {
  return new Promise((resolve) => {
    const uid = (() => { try { return process.getuid(); } catch (e) { return 1000; } })();
    const sessionBus = process.env.DBUS_SESSION_BUS_ADDRESS || ('unix:path=/run/user/' + uid + '/bus');
    const checkGnomeInhibit = () => new Promise((res) => {
      execFile("gdbus", ["call", "--session", "--dest", "org.gnome.SessionManager", "--object-path", "/org/gnome/SessionManager", "--method", "org.gnome.SessionManager.IsInhibited", "8"], { timeout: 2500, env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: sessionBus } }, (err, out) => {
        res(!err && /true/i.test(String(out || "")));
      });
    });
    const checkDconf = () => new Promise((res) => {
      execFile("dconf", ["read", "/org/gnome/shell/extensions/caffeine/toggle-state"], { timeout: 2000 }, (err, out) => {
        if (!err && String(out || "").trim() === "true") return res(true);
        execFile("dconf", ["read", "/org/gnome/shell/extensions/caffeine/cli-toggle"], { timeout: 2000 }, (e2, o2) => {
          res(!e2 && String(o2 || "").trim() === "true");
        });
      });
    });
    const checkInhibit = () => new Promise((res) => {
      execFile("systemd-inhibit", ["--list", "--no-legend", "--no-pager"], { timeout: 2000 }, (err, out) => {
        if (err || !out) return res(false);
        for (const line of String(out).split(/\r?\n/)) {
          const l = line.trim();
          if (!l) continue;
          if (/\bidle\b/i.test(l) || /caffein/i.test(l)) return res(true);
        }
        res(false);
      });
    });
    const checkProc = () => new Promise((res) => {
      execFile("pgrep", ["-x", "caffeine|caffeinate|caffeine-indicator"], { timeout: 2000 }, (err) => {
        res(!err);
      });
    });
    Promise.all([checkGnomeInhibit(), checkDconf(), checkInhibit(), checkProc()]).then((arr) => resolve(arr.some(Boolean))).catch(() => resolve(false));
  });
}
async function presenceTick() {
  if (!presenceOn()) return;
  const dryRun = String(process.env.PRESENCE_DRY_RUN || '') === '1';
  try {
    if (usbLockedByUs && !(await sessionLocked())) {
      await usbCtl('unlock');
      usbLockedByUs = false;
    }
    if (await sessionLocked()) {
      presenceLog('skip: screen already locked');
      return;
    }
    if (await isCaffeineActive()) {
      presenceLog('skip: caffeine/idle-inhibit active');
      return;
    }
    const saveDir = process.env.PRESENCE_INTRUDER_DIR || path.join(os.homedir(), 'Intruder');
    const first = await runPresenceScan(['--save-dir', saveDir, '--prefix', 'intruder']);
    if (first.result === 'busy') {
      presenceLog('skip: camera busy', first.reason || '');
      return;
    }
    if (first.result === 'match') {
      presenceLog('match', first.sim != null ? `sim=${first.sim}` : '');
      return;
    }
    if (first.result === 'error' || first.result === 'uncertain') {
      presenceLog('skip', JSON.stringify(first));
      return;
    }
    if (first.result === 'absent') {
      presenceLog('no face, confirming');
      await new Promise((r) => setTimeout(r, 2500));
      if (await sessionLocked()) return;
      const second = await runPresenceScan(); // no save — away lock does not take a photo
      if (second.result === 'busy') {
        presenceLog('skip: camera busy on confirm', second.reason || '');
        return;
      }
      if (second.result === 'match') {
        presenceLog('user came back', second.sim != null ? `sim=${second.sim}` : '');
        return;
      }
      if (second.result === 'mismatch') {
        presenceLog('no face then a stranger, confirming stranger', `sim=${second.sim}`);
        await new Promise((r) => setTimeout(r, 2500));
        if (await sessionLocked()) return;
        const third = await runPresenceScan(['--save-dir', saveDir, '--prefix', 'intruder']);
        if (third.result === 'mismatch') {
          await handleIntruder([second, third], dryRun);
        } else {
          presenceLog('stranger not confirmed, not locking', JSON.stringify(third));
        }
        return;
      }
      if (second.result !== 'absent') {
        presenceLog('away confirm inconclusive, not locking', JSON.stringify(second));
        return;
      }
      presenceLog(dryRun ? 'DRY-RUN away (no suspend)' : 'no one at the laptop, suspending');
      if (!dryRun) suspendOnAway();
      return;
    }
    if (first.result === 'mismatch') {
      presenceLog('possible stranger, confirming', `sim=${first.sim} saved=${(first.saved || []).join(',')}`);
      await new Promise((r) => setTimeout(r, 2500));
      if (await sessionLocked()) return;
      const second = await runPresenceScan(['--save-dir', saveDir, '--prefix', 'intruder']);
      if (second.result !== 'mismatch') {
        presenceLog('confirmation failed, not locking', JSON.stringify(second));
        return;
      }
      await handleIntruder([first, second], dryRun);
      return;
    }
  } catch (e) {
    presenceLog('tick error', e.message);
  }
}
function schedulePresence(initial) {
  if (!presenceOn()) {
    presenceLog('disabled (PRESENCE_CHECK=off)');
    return;
  }
  if (presenceTimer) {
    clearTimeout(presenceTimer);
    presenceTimer = null;
  }
  const ms = initial ? 20000 : presenceDelayMs();
  presenceLog(`next check in ${Math.round(ms / 1000)}s`);
  presenceTimer = setTimeout(async () => {
    presenceTimer = null;
    await presenceTick();
    schedulePresence(false);
  }, ms);
}
let presenceWatchStarted = false;
function startPresenceWatch() {
  if (presenceWatchStarted) return;
  presenceWatchStarted = true;
  schedulePresence(true);
  setInterval(async () => {
    if (!usbLockedByUs) return;
    try {
      if (!(await sessionLocked())) {
        await usbCtl('unlock');
        usbLockedByUs = false;
        presenceLog('screen unlocked; USB new-device block cleared');
      }
    } catch {}
  }, 2000);
}


ipcMain.handle('set-mic-lock', (_e, on) => { setMicLock(Boolean(on)); });
ipcMain.handle('play-chime', () => { playChime(); });
app.on('will-quit', () => { setMicLock(false); });

ipcMain.handle('get-config', () => ({
  provider: currentProvider,
  providerSettings: { ...providerSettings },
  agentMode: providerSettings.agentMode === true,
  sandboxDir: sandbox.sandboxDir(),
  hotkey: process.env.TOGGLE_HOTKEY || 'Super+Alt+C',
  micHotkey: process.env.MIC_HOTKEY || 'End',
  hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('your_')),
  hasGrokKey: Boolean(process.env.GROK_API_KEY && !process.env.GROK_API_KEY.startsWith('your_')),
  hasOllamaCloudKey: hasOllamaCloudKey(),
  ollamaCloudModel: providerSettings.ollamaCloudModel,
  ollamaCloudModels: FALLBACK_OLLAMA_CLOUD_MODELS,
  ollamaLocalModel: providerSettings.ollamaLocalModel,
  localAbliteratedCatalog: _localCatalogCache || LOCAL_ABLITERATED_CATALOG,
  ollamaModel: process.env.OLLAMA_MODEL || '',
  ollamaModels: resolveOllamaModels(),
  totalMemGb: Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10,
  avatarStyle: (process.env.AVATAR_STYLE || 'lite').toLowerCase(),
  ttsEngine: (process.env.TTS_ENGINE || 'piper').toLowerCase(),
  viewYaw: Number(process.env.COMPANION_VIEW_YAW || 0),
  testSay: process.env.COMPANION_TEST_SAY || '',
  wakeWord: (process.env.WAKE_WORD || 'on').toLowerCase() !== 'off',
  wakeTimeout: Math.max(1, Number(process.env.WAKE_TIMEOUT || 5) || 5),
  followupListen: (process.env.FOLLOWUP_LISTEN || 'on').toLowerCase() !== 'off',
  followupTimeout: Math.max(1, Number(process.env.FOLLOWUP_TIMEOUT || 3) || 3),
}));

// Gemini speech generation -> WAV bytes (wraps raw L16 PCM in a WAV header when needed).
function pcmToWav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
async function geminiTTS(text) {
  const model = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
  const voice = process.env.GEMINI_TTS_VOICE || 'Zephyr';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), Number(process.env.GEMINI_TTS_TIMEOUT_MS || 25000));
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      }),
    });
    const j = await res.json();
    if (j.error) {
      const err = j.error;
      const details = Array.isArray(err.details) ? err.details : [];
      const retryRaw = (details.find((d) => d && d.retryDelay) || {}).retryDelay || '';
      const retryDelaySec = (() => {
        const m = String(retryRaw).trim().match(/^(\d+(?:\.\d+)?)s$/);
        return m ? Number(m[1]) : 0;
      })();
      const quota = details.flatMap((d) => d.violations || []).map((v) => v.description || v.quotaId).filter(Boolean).join('; ');
      const e = new Error([err.code, err.status, err.message, quota].filter(Boolean).join(' ').trim());
      e.httpStatus = res.status;
      e.retryDelaySec = retryDelaySec;
      e.isQuota = res.status === 429 || err.code === 429 || err.status === 'RESOURCE_EXHAUSTED';
      throw e;
    }
    const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part) throw new Error('no audio in response');
    const buf = Buffer.from(part.inlineData.data, 'base64');
    const mime = part.inlineData.mimeType || '';
    if (/wav/i.test(mime) || buf.slice(0, 4).toString() === 'RIFF') return buf;
    const rate = Number((mime.match(/rate=(\d+)/) || [])[1] || 24000);
    return pcmToWav(buf, rate);
  } finally {
    clearTimeout(timer);
  }
}

// Gemini -> Piper (local neural) -> espeak-ng last resort. WAV bytes for lip-sync.
let geminiTtsCooldownUntil = 0;
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function piperTTS(text) {
  const bin = process.env.PIPER_BIN || path.join(os.homedir(), 'apps/piper/venv/bin/piper');
  const voice = process.env.PIPER_VOICE || path.join(os.homedir(), 'apps/piper/voices/en_US-hfc_female-medium.onnx');
  const tmp = path.join(os.tmpdir(), `companion-tts-${Date.now()}-${process.hrtime.bigint()}.wav`);
  const env = { ...process.env };
  // Only the 2023 standalone binary needs its own lib dir on LD_LIBRARY_PATH.
  if (!bin.includes('/venv/')) {
    const dir = path.dirname(bin);
    env.LD_LIBRARY_PATH = dir + (env.LD_LIBRARY_PATH ? `:${env.LD_LIBRARY_PATH}` : '');
  }
  return new Promise((resolve, reject) => {
    const child = spawn(bin, ['--model', voice, '--output_file', tmp], {
      cwd: path.dirname(voice),
      env,
      stdio: ['pipe', 'ignore', 'pipe'],
    });
    let err = '';
    const t = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} reject(new Error('piper timeout')); }, 30000);
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(t); reject(e); });
    child.on('close', (code) => {
      clearTimeout(t);
      try {
        if (code !== 0) throw new Error((err.trim().split('\n').slice(-4).join(' ') || `piper exit ${code}`));
        const buf = fs.readFileSync(tmp);
        resolve(buf);
      } catch (e) { reject(e); }
      finally { fs.unlink(tmp, () => {}); }
    });
    child.stdin.end(text);
  });
}
async function espeakTTS(text) {
  const tmp = path.join(os.tmpdir(), `companion-tts-${Date.now()}-${process.hrtime.bigint()}.wav`);
  const voice = process.env.TTS_VOICE || 'en-us+Annie';
  const speed = String(process.env.TTS_SPEED || '165');
  const pitch = String(process.env.TTS_PITCH || '55');
  try {
    await execFileAsync('espeak-ng', ['-v', voice, '-s', speed, '-p', pitch, '-w', tmp, '--', text], { timeout: 30000 });
    return fs.readFileSync(tmp);
  } finally {
    fs.unlink(tmp, () => {});
  }
}
// Strip markdown, code, URLs, bullets and emoji so Piper speaks naturally.
function sanitizeForSpeech(text) {
  let t = String(text || '');
  t = t.replace(/```[\s\S]*?```/g, ' code omitted. ');
  t = t.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  t = t.replace(/\[([^\]]+)\]\((?:https?:|mailto:)[^)]*\)/g, '$1');
  t = t.replace(/<\/?[a-z][^>]*>/gi, ' ');
  t = t.replace(/https?:\/\/\S+/g, ' link ');
  t = t.replace(/\bwww\.\S+/g, ' link ');
  t = t.replace(/^\s{0,3}#{1,6}\s+/gm, '');
  t = t.replace(/^\s*(?:[-*+•▪◦]|\d+[.)])\s+/gm, '');
  t = t.replace(/^\s*>\s?/gm, '');
  t = t.replace(/^\s*\|?[-:| ]{3,}\|?\s*$/gm, '');
  t = t.replace(/\|/g, ', ');
  t = t.replace(/[*_~`#>]/g, '');
  t = t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '');
  t = t.replace(/[\r\n]+/g, '. ').replace(/\.\s*\./g, '.').replace(/,\s*,/g, ',');
  t = t.replace(/\s+/g, ' ').trim();
  return t.slice(0, 3000);
}

ipcMain.handle('tts-synthesize', async (_event, text) => {
  const clean = sanitizeForSpeech(text);
  if (!clean) throw new Error('Nothing to say');
  const engine = (process.env.TTS_ENGINE || 'piper').toLowerCase();
  const fallback = (process.env.TTS_FALLBACK || 'piper').toLowerCase();
  if (engine === 'gemini' && process.env.GEMINI_API_KEY && Date.now() >= geminiTtsCooldownUntil) {
    const tryGemini = async () => geminiTTS(clean);
    try {
      return await tryGemini();
    } catch (err) {
      if (err && err.isQuota) {
        const delay = Number(err.retryDelaySec) || 0;
        if (delay > 0 && delay <= 5) {
          await sleep(delay * 1000);
          try { return await tryGemini(); } catch (err2) { err = err2; }
        }
        geminiTtsCooldownUntil = Date.now() + 60000;
        console.warn('[tts] Gemini TTS 429, cooling 60s, falling back to', fallback || 'espeak-ng', ':', String(err.message).slice(0, 400));
      } else {
        console.warn('[tts] Gemini TTS failed, falling back to', fallback || 'espeak-ng', ':', err && err.message);
      }
    }
  } else if (engine === 'gemini' && Date.now() < geminiTtsCooldownUntil) {
    console.warn('[tts] Gemini TTS in cooldown, using', fallback || 'espeak-ng');
  }
  if (fallback === 'piper' || engine === 'piper') {
    try {
      return await piperTTS(clean);
    } catch (err) {
      console.warn('[tts] Piper failed, falling back to espeak-ng:', err.message);
    }
  }
  return espeakTTS(clean);
});

ipcMain.handle('list-ollama-models', () => listOllamaModels());
ipcMain.handle('list-ollama-cloud-models', () => listOllamaCloudModels());
ipcMain.handle('list-local-abliterated-models', async () => {
  const list = await listLocalAbliteratedCatalog();
  _localCatalogCache = list;
  refreshTrayMenu();
  return list;
});
listLocalAbliteratedCatalog().then((list) => { _localCatalogCache = list; refreshTrayMenu(); }).catch(() => {});
ipcMain.handle('set-provider', (_event, provider) => {
  if (PROVIDERS.includes(provider)) applyProviderSettings({ provider });
  return currentProvider;
});
ipcMain.handle('set-provider-settings', (_event, patch) => applyProviderSettings(patch || {}));
ipcMain.handle('get-provider-settings', () => ({ ...providerSettings }));

ipcMain.handle('capture-screen', async () => {
  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: { width: 1280, height: 720 },
  });
  if (!sources.length) return null;
  const pngBuffer = sources[0].thumbnail.toPNG();
  return pngBuffer.toString('base64');
});

ipcMain.handle('ask-ai', async (_event, payload) => {
  // Instant shortcuts (remember/recall/forget, notes, clipboard, system health, open in Chrome) skip the LLM.
  try {
    const msgs = Array.isArray(payload.messages) ? payload.messages : [];
    const last = msgs[msgs.length - 1];
    if (last && last.role === 'user' && !payload.screenshotBase64 && !(payload.attachments || []).length) {
      if (mcpUi.isDemoRequest(last.content)) return mcpUi.demoReply(); // MCP-UI built-in demo cards
      const quick = await extras.tryShortcut(last.content);
      if (quick) return { text: quick, toolCall: null };
    }
  } catch (e) { console.warn('[shortcut]', e.message); }
  try {
    const res = await askAI({
    provider: currentProvider,
    settings: { ...providerSettings },
    messages: payload.messages,
    screenshotBase64: payload.screenshotBase64 || null,
      attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
    });
    if (res && res.answeredBy) console.log('[ai] answered by ' + res.answeredByLabel + ' (mode ' + currentProvider + ')');
    return res;
  } catch (e) {
    return { text: 'Sorry, I hit an error answering that: ' + String(e && e.message || e).slice(0, 200), toolCall: null };
  }
});

// ---- Risky-command gate: verbal yes (confirmed + user's latest message is a yes) AND face scan. ----
const RISKY_RE = new RegExp([
  String.raw`\b(sudo|doas|pkexec|su)\b`,
  String.raw`\b(pacman|pamac|yay|paru|aura|flatpak|snap|apt|apt-get|dpkg|rpm|dnf|zypper)\b[^|;&]*(?:\s-(?:[A-Za-z]*[RUDF][A-Za-z]*|S[A-Za-z]*[yucdw][A-Za-z]*|S(?=\s|$))|\s(?:install|remove|uninstall|upgrade|update|purge|erase|build|reinstall|revert)\b|\s--(?:sync|remove|upgrade|refresh)\b)`,
  String.raw`\b(pip3?|pipx|npm|pnpm|yarn|cargo|gem)\b[^|;&]*\b(install|uninstall|add|remove|-g|--global)\b`,
  String.raw`\b(rm|rmdir|mv|shred|unlink|truncate|dd|mkfs[.\w]*|wipefs|fdisk|sfdisk|parted|mkswap|swapon|swapoff|mount|umount|losetup|cryptsetup|lvm|lvremove|btrfs|fsck|e2fsck)\b`,
  String.raw`\b(cp|ln|install|rsync|sed\s+-[A-Za-z]*i|perl\s+-[A-Za-z]*i|tee|touch|mkdir)\b[^|;&]*\s/(etc|usr|boot|var|opt|root|bin|sbin|lib|lib64|sys|proc|dev)\b`,
  String.raw`\bsed\s+(-[A-Za-z]*\s+)*-[A-Za-z]*i`,
  String.raw`>>?\s*(?!/dev/null\b|/dev/stderr\b|/dev/stdout\b|&|/tmp/|~/\.cache/|\$HOME/\.cache/)\S`,
  String.raw`\b(chmod|chown|chgrp|chattr|setfacl|setcap)\b`,
  String.raw`\bsystemctl\b(?![^|;&]*\b(status|is-active|is-enabled|is-failed|list-[\w-]+|show|cat|get-default|--failed)\b)`,
  String.raw`\b(reboot|shutdown|poweroff|halt|init|telinit|kexec)\b`,
  String.raw`\b(kill|killall|pkill|skill)\b`,
  String.raw`\b(modprobe|rmmod|insmod|depmod|mkinitcpio|dracut|grub-[\w-]+|update-grub|bootctl|efibootmgr|sysctl\s+-w|udevadm\s+(trigger|control)|hwclock|timedatectl\s+set|hostnamectl\s+set|localectl\s+set|loginctl\s+(terminate|kill|lock|unlock)|resolvectl\s+(?!status|query|statistics)\w+|nmcli\s+\S*\s*(con|connection|device|dev|radio|general|networking)\s+(up|down|delete|modify|add|connect|disconnect|reload|on|off)\b)\b`,
  String.raw`\b(useradd|userdel|usermod|groupadd|groupdel|gpasswd|passwd|chpasswd|visudo|crontab|ufw|iptables|nft|firewall-cmd|ssh-keygen|gpg\s+--delete)\b`,
  String.raw`\b(gsettings\s+(set|reset)|dconf\s+(write|reset|load)|gnome-extensions\s+(enable|disable|install|uninstall)|xdg-settings\s+set|git\s+(push|reset|clean|checkout|rebase|commit))\b`,
  String.raw`\b(eval|exec|source|xargs|base64\s+(-d|--decode)|nohup|setsid|python3?\s+-c|node\s+-e|perl\s+-e|ruby\s+-e)\b`,
  String.raw`\b(curl|wget)\b[^;&]*\|\s*(sudo\s+)?(ba|z|da)?sh\b`,
  String.raw`\b[Aa]uto-?[Ll]ogin|[Aa]utomatic[Ll]ogin|faceunlock|howdy|pam\.d\b`,
].join('|'));
function isRisky(cmd) { return RISKY_RE.test(cmd); }
const YES_RE = /\b(yes|yeah|yep|yup|yea|sure|ok|okay|do it|go ahead|go for it|proceed|confirm(ed)?|affirmative|please do|run it|sounds good|fine|absolutely|definitely)\b/i;
const NO_RE = /\b(no|nope|nah|don'?t|do not|stop|cancel|wait|hold on|never ?mind|negative)\b/i;
function userSaidYes(msg) {
  if (typeof msg !== 'string') return false;
  const t = msg.trim();
  return t.length > 0 && t.length < 200 && YES_RE.test(t) && !NO_RE.test(t);
}

let faceGrace = { key: null, until: 0 };
function sendFaceStatus(state, msg) {
  try { mainWindow?.webContents.send('face-status', { state, msg }); } catch {}
}
// Local ArcFace + blink liveness from /opt/faceunlock (same check PAM uses). Runs the root-owned model via passwordless sudo.
// Fails closed on: no model, disabled flag, no camera, timeout, no match, no blink, any error.
function facePaths() {
  const home = os.homedir();
  const user = os.userInfo().username;
  const sysModel = `/etc/faceunlock/${user}.npz`;
  if (fs.existsSync('/opt/faceunlock/bin/pam-faceunlock') && fs.existsSync(sysModel)) {
    return { mode: 'system' };
  }
  const base = path.join(home, 'apps/faceunlock');
  const userModel = [path.join(home, '.cache/faceunlock', `${user}.npz`), path.join(base, 'etc', `${user}.npz`)].find((p) => fs.existsSync(p));
  if (fs.existsSync(path.join(base, 'venv/bin/python')) && userModel) {
    return { mode: 'user', python: path.join(base, 'venv/bin/python'), script: path.join(base, 'src/faceunlock.py'), model: userModel, models: path.join(base, 'models/buffalo_l'), db: path.join(base, 'etc') };
  }
  return null;
}
function faceGateAvailable() {
  if (String(process.env.FACE_GATE || 'auto').toLowerCase() === 'off') return false;
  return Boolean(facePaths());
}
function runFaceCheck() {
  const fp = facePaths();
  if (!fp) return Promise.resolve(false);
  if (fp.mode === 'system') {
    return new Promise((resolve) => {
      execFile('sudo', ['-n', 'env', 'PAM_TYPE=auth', 'PAM_USER=' + os.userInfo().username, '/opt/faceunlock/bin/pam-faceunlock'],
        { timeout: 12000, killSignal: 'SIGKILL' },
        (error) => resolve(!error));
    });
  }
  return new Promise((resolve) => {
    execFile(fp.python, ['-s', fp.script, 'test', os.userInfo().username, fp.model],
      { timeout: 15000, killSignal: 'SIGKILL', env: { ...process.env, FU_MODEL_DIR: fp.models, FU_DB: fp.db } },
      (error, stdout) => resolve(!error && /RESULT: PASS/.test(String(stdout))));
  });
}


// ---- Password fallback: after 2 failed face scans, the user may enter their Linux login password. ----
// Verified with the setuid helper /sbin/unix_chkpwd (reads /etc/shadow for the calling user only).
// The password is passed on stdin only; never logged, stored, or put in argv/env. Fails closed.
const UNIX_CHKPWD = ['/sbin/unix_chkpwd', '/usr/sbin/unix_chkpwd'].find((p) => { try { return fs.existsSync(p); } catch { return false; } }) || '/sbin/unix_chkpwd';
function verifyLoginPassword(password) {
  return new Promise((resolve) => {
    if (typeof password !== 'string' || password.length === 0 || password.length > 512) return resolve(false);
    let done = false;
    const finish = (ok) => { if (!done) { done = true; resolve(ok === true); } };
    let child;
    try {
      child = spawn(UNIX_CHKPWD, [os.userInfo().username, 'nonull'], { stdio: ['pipe', 'ignore', 'ignore'] });
    } catch { return finish(false); }
    const timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} finish(false); }, 15000);
    child.on('error', () => { clearTimeout(timer); finish(false); });
    child.on('close', (code) => { clearTimeout(timer); finish(code === 0); });
    try {
      const buf = Buffer.from(password + '\0', 'utf8');
      child.stdin.on('error', () => {});
      child.stdin.end(buf, () => buf.fill(0));
    } catch { finish(false); }
  });
}

let pendingPw = null; // { id, resolve, fails }
const PW_MAX_TRIES = 5;
const PW_TIMEOUT_MS = 3 * 60 * 1000;
function requestPasswordFallback() {
  return new Promise((resolve) => {
    if (pendingPw) { const old = pendingPw; pendingPw = null; clearTimeout(old.timer); old.resolve(false); }
    if (!mainWindow || mainWindow.isDestroyed()) return resolve(false);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const entry = { id, resolve, fails: 0, timer: null };
    entry.timer = setTimeout(() => {
      if (pendingPw === entry) { pendingPw = null; try { mainWindow?.webContents.send('password-fallback-close', { id }); } catch {} resolve(false); }
    }, PW_TIMEOUT_MS);
    pendingPw = entry;
    try {
      mainWindow.webContents.send('password-fallback', { id, msg: 'Face scan 2/2 failed. Type your login password to authorize, or Cancel.' });
    } catch { pendingPw = null; clearTimeout(entry.timer); resolve(false); }
  });
}
ipcMain.handle('password-fallback-submit', async (event, payload = {}) => {
  const entry = pendingPw;
  if (!entry || !payload || payload.id !== entry.id || event.sender !== mainWindow?.webContents) return { ok: false, stale: true };
  let pw = typeof payload.password === 'string' ? payload.password : '';
  payload.password = '';
  const ok = await verifyLoginPassword(pw);
  pw = '';
  if (pendingPw !== entry) return { ok: false, stale: true };
  if (ok) {
    pendingPw = null; clearTimeout(entry.timer);
    sendFaceStatus('ok', 'Password confirmed.');
    entry.resolve(true);
    return { ok: true };
  }
  entry.fails += 1;
  if (entry.fails >= PW_MAX_TRIES) {
    pendingPw = null; clearTimeout(entry.timer);
    entry.resolve(false);
    return { ok: false, locked: true };
  }
  return { ok: false, triesLeft: PW_MAX_TRIES - entry.fails };
});
ipcMain.handle('password-fallback-cancel', (event, payload = {}) => {
  const entry = pendingPw;
  if (!entry || !payload || payload.id !== entry.id) return { ok: false };
  pendingPw = null; clearTimeout(entry.timer);
  entry.resolve(false);
  return { ok: true };
});

// Two face-scan attempts, then typed-password fallback. Returns true only if authorized.
async function authorizeSeriousCommand() {
  sendFaceStatus('scanning', 'Face scan 1/2 — look at the camera and blink once…');
  if (await runFaceCheck()) { sendFaceStatus('ok', 'Face confirmed.'); return true; }
  sendFaceStatus('retry', 'Face scan 1/2 failed — trying again, look at the camera and blink...');
  await new Promise((r) => setTimeout(r, 800));
  if (await runFaceCheck()) { sendFaceStatus('ok', 'Face confirmed.'); return true; }
  sendFaceStatus('password', 'Face scan 2/2 failed — type your login password to authorize.');
  return await requestPasswordFallback();
}

// Serious / potentially destabilizing system commands need an explicit Approve click on the in-app card.
const SERIOUS_EXTRA_RE = new RegExp([
  String.raw`\brm\s+(-[A-Za-z]+\s+)*-[A-Za-z]*[rR]`,
  String.raw`\b(grub|mkinitcpio|dracut|modprobe|insmod|rmmod|dkms|mhwd|pacman-key|pam|gdm|sddm|lightdm)\b`,
  String.raw`\b(kill|killall|pkill)\b`,
  String.raw`\b(dd|mkfs|fdisk|parted|wipefs|shred)\b`,
  String.raw`\b(reboot|shutdown|poweroff|halt)\b`,
  String.raw`\b(sudo|doas|pkexec)\b`,
].join('|'));
const SYSTEM_PATH_RE = /(^|[\s'"=:(])\/(etc|boot|usr|sys|bin|sbin|lib|lib64|efi)\b/;
const READ_ONLY_CMDS = new Set(['cat', 'ls', 'head', 'tail', 'less', 'more', 'stat', 'file', 'grep', 'egrep', 'rg', 'find', 'wc', 'du', 'df', 'readlink', 'realpath', 'md5sum', 'sha256sum', 'pacman', 'diff', 'tree', 'awk', 'cut', 'sort', 'uniq', 'strings', 'journalctl', 'lsblk', 'blkid', 'uname', 'which', 'basename', 'dirname', 'nl', 'od', 'hexdump', 'ldd', 'objdump']);
function systemPathWrite(cmd) {
  if (!SYSTEM_PATH_RE.test(cmd)) return false;
  // Allow plain read-only inspection of system paths; flag anything that writes or runs unknown tools there.
  if (/(^|[^>])>>?\s*['"]?\/(etc|boot|usr|sys|bin|sbin|lib)/.test(cmd)) return true;
  const segments = cmd.split(/\||&&|\|\||;|\n/).map((x) => x.trim()).filter(Boolean);
  return segments.some((seg) => {
    if (!SYSTEM_PATH_RE.test(seg)) return false;
    const words = seg.replace(/^(sudo|doas|pkexec)\s+/, '').split(/\s+/);
    const prog = (words[0] || '').split('/').pop();
    if (prog === 'sed' && words.some((w) => /^-[A-Za-z]*i/.test(w))) return true;
    if (prog === 'pacman') return words.some((w) => /^-[A-Za-z]*[RUyw]/.test(w) || w === '-S');
    if (prog === 'find' && words.some((w) => ['-delete', '-exec', '-execdir', '-ok'].includes(w))) return true;
    return !READ_ONLY_CMDS.has(prog);
  });
}
function isSerious(cmd) { return isRisky(cmd) || SERIOUS_EXTRA_RE.test(cmd) || systemPathWrite(cmd); }
function seriousReason(cmd) {
  const checks = [
    [/\b(sudo|doas|pkexec|su)\b/, 'uses sudo / root privileges'],
    [/\brm\b|\bshred\b|\brmdir\b/, 'deletes files'],
    [/\b(pacman|pamac|yay|paru|flatpak|snap|pip|npm)\b/, 'installs, removes, or updates software'],
    [/\b(reboot|shutdown|poweroff|halt|init|telinit)\b/, 'reboots or shuts down the computer'],
    [/\b(dd|mkfs|fdisk|parted|wipefs|sfdisk|cryptsetup|lvm)\b/, 'disk / partition operation'],
    [/\bsystemctl\b|\bservice\b/, 'changes system services'],
    [/\b(kill|killall|pkill)\b/, 'kills processes'],
    [/\/(etc|boot|usr|sys|efi)\b/, 'touches system folders (/etc, /boot, /usr, /sys)'],
    [/\b(grub|mkinitcpio|dracut|modprobe|insmod|rmmod|dkms|mhwd)\b/, 'kernel / boot / driver change'],
    [/\b(chmod|chown|chgrp|setfacl)\b/, 'changes permissions or ownership'],
    [/\b(nmcli|iptables|nft|ufw|firewall-cmd|resolvectl)\b/, 'network / firewall change'],
    [/\b(useradd|userdel|usermod|passwd|visudo|pam)\b/, 'accounts / login / PAM change'],
  ];
  const hits = checks.filter(([re]) => re.test(cmd)).map(([, why]) => why);
  return hits.length ? hits.join('; ') : 'may change or destabilize the system';
}

// Safe commands run directly. Risky commands need confirmed=true + the user's latest message to be a yes + a passing face scan.
async function executeRunCommand(command, opts = {}) {
  if (typeof command !== 'string' || !command.trim()) {
    return { exitCode: 1, stdout: '', stderr: 'Empty command rejected.' };
  }
  if (isSerious(command)) {
    if (opts.userApproved !== true) {
      return { needsConfirm: true, command, reason: seriousReason(command), exitCode: null, stdout: '', stderr: '' };
    }
    // Optional face gate after approval, only when face unlock is installed and enrolled.
    if (faceGateAvailable()) {
      const ok = await authorizeSeriousCommand();
      if (!ok) {
        sendFaceStatus('fail', 'Face check failed and not authorized by password. Not run.');
        return { exitCode: 126, stdout: '', stderr: 'NOT RUN: face check failed twice and the password fallback was not confirmed. Tell the user briefly that it was not authorized, so you did not run it.' };
      }
    }
  }
  return new Promise((resolve) => {
    exec(command, { timeout: 120000, maxBuffer: 1024 * 1024, env: process.env }, (error, stdout, stderr) => {
      resolve({
        exitCode: error ? error.code || 1 : 0,
        stdout: stdout || '',
        stderr: stderr || (error ? error.message : ''),
      });
    });
  });
}
ipcMain.handle('run-command', async (_event, command, opts = {}) => executeRunCommand(command, opts));

// ---- Sandbox tools (friction-free unless sudo / outside the sandbox) ----
async function executeSandboxTool(name, args = {}) {
  args = args && typeof args === 'object' ? { ...args } : {};
  if (extras.EXTRA_TOOLS.includes(name)) {
    try { return await extras.callExtraTool(name, args); } catch (e) { return { ok: false, error: e.message }; }
  }
  if (!sandbox.SANDBOX_TOOLS.includes(name)) return { ok: false, error: `Unknown sandbox tool: ${name}` };
  if (name === 'sandbox_run' || name === 'rea_run') {
    const cmd = name === 'rea_run' ? sandbox.reaCommand(args) : String(args.command || '');
    const flag = sandbox.sandboxFlag(cmd, args.cwd);
    if (flag && args.userApproved !== true) {
      return { needsConfirm: true, command: cmd, reason: `sandbox command ${flag}` };
    }
    if (flag) {
      if (faceGateAvailable()) {
        const ok = await authorizeSeriousCommand();
        if (!ok) {
          sendFaceStatus('fail', 'Face check failed and not authorized by password. Not run.');
          return { exitCode: 126, stdout: '', stderr: 'NOT RUN: face check failed twice and the password fallback was not confirmed.' };
        }
      }
      args.unconfined = true; // user explicitly approved leaving the sandbox / sudo
    }
  }
  return sandbox.callSandboxTool(name, args);
}
ipcMain.handle('sandbox-tool', async (_event, name, args = {}) => executeSandboxTool(name, args));

// ---- Agent Mode IPC (bounded plan->act->observe->verify loop with existing approval + face gate) ----
const pendingAgentApprovals = new Map();
ipcMain.handle('agent-approval-response', (_event, payload = {}) => {
  const fn = pendingAgentApprovals.get(payload.id);
  if (fn) { pendingAgentApprovals.delete(payload.id); fn(Boolean(payload.approved)); }
  return { ok: true };
});
function requestAgentApproval(command, reason) {
  return new Promise((resolve) => {
    if (!mainWindow || mainWindow.isDestroyed()) return resolve(false);
    const id = 'ag-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    const timer = setTimeout(() => { if (pendingAgentApprovals.has(id)) { pendingAgentApprovals.delete(id); resolve(false); } }, 120000);
    pendingAgentApprovals.set(id, (approved) => { clearTimeout(timer); resolve(Boolean(approved)); });
    mainWindow.webContents.send('agent-approval-request', { id, command, reason });
  });
}
ipcMain.handle('ask-ai-agent', async (_event, payload = {}) => {
  try {
    const msgs = Array.isArray(payload.messages) ? payload.messages : [];
    const last = msgs[msgs.length - 1];
    if (last && last.role === 'user' && !payload.screenshotBase64 && !(payload.attachments || []).length) {
      if (mcpUi.isDemoRequest(last.content)) return mcpUi.demoReply();
      const quick = await extras.tryShortcut(last.content);
      if (quick) return { text: quick, toolCall: null, agentMode: true, agentSteps: 0 };
    }
  } catch (e) { console.warn('[shortcut]', e.message); }
  const executeTool = async (toolCall, lastUserMessage) => {
    const isSandbox = toolCall.name && toolCall.name !== 'run_bash';
    const invoke = (approved) => (isSandbox ? executeSandboxTool(toolCall.name, { ...(toolCall.args || {}), userApproved: approved }) : executeRunCommand(toolCall.command, { confirmed: toolCall.confirmed === true, lastUserMessage, userApproved: approved }));
    let res = await invoke(false);
    if (res && res.needsConfirm) {
      const approved = await requestAgentApproval(res.command || toolCall.command, res.reason);
      if (!approved) return { denied: true, label: res.command || toolCall.command, raw: { denied: true }, text: 'Command: ' + (res.command || toolCall.command) + '\nNOT RUN: the user clicked Deny on the confirmation card.' };
      res = await invoke(true);
    }
    const label = toolCall.command;
    const text = (isSandbox && toolCall.name !== 'sandbox_run' && toolCall.name !== 'rea_run') ? (toolCall.name + '\n' + JSON.stringify(res, null, 2)) : ((isSandbox ? toolCall.command : 'Command: ' + toolCall.command) + '\nExit: ' + res.exitCode + '\nSTDOUT:\n' + (res.stdout || '') + '\nSTDERR:\n' + (res.stderr || ''));
    return { label, text, raw: res };
  };
  try {
    const res = await runAgentLoop({
      provider: currentProvider,
      settings: { ...providerSettings, agentMode: true },
      messages: payload.messages,
      screenshotBase64: payload.screenshotBase64 || null,
      attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
      maxSteps: Number(process.env.AGENT_MAX_STEPS || 10),
      executeTool,
      onStep: (info) => { try { mainWindow?.webContents.send('agent-step', info); } catch {} },
    });
    if (res && res.answeredBy) console.log('[agent] answered by ' + res.answeredByLabel + ' (' + (res.agentSteps || 0) + ' steps)');
    return res;
  } catch (e) {
    return { text: 'Sorry, Agent Mode hit an error: ' + String(e && e.message || e).slice(0, 200), toolCall: null, agentMode: true };
  }
});

// ---- Attachments (+ button / drag and drop) ----
ipcMain.handle('pick-attachments', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Add files or media',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'All files', extensions: ['*'] }],
  });
  if (result.canceled) return [];
  return result.filePaths.map((p) => {
    let size = 0;
    try { size = fs.statSync(p).size; } catch {}
    const ext = path.extname(p).toLowerCase();
    let thumb = null;
    if (['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) {
      try {
        if (size < 25 * 1024 * 1024) {
          const img = nativeImage.createFromPath(p);
          if (!img.isEmpty()) thumb = img.resize({ width: 48 }).toDataURL();
        }
      } catch {}
    }
    return { path: p, name: path.basename(p), size, thumb };
  });
});

ipcMain.handle('stage-attachments', async (_event, items) => {
  const staged = await sandbox.stageAttachments(items);
  return {
    staged: staged.map((a) => ({ ...a, imageBase64: undefined })),
    images: staged.filter((a) => a.ok && a.imageBase64).map((a) => ({ name: a.name, imageBase64: a.imageBase64, imageMime: a.imageMime })),
    text: sandbox.describeAttachments(staged),
  };
});

ipcMain.handle('open-sandbox', async () => {
  sandbox.ensureSandbox();
  const err = await shell.openPath(sandbox.sandboxDir());
  return err || true;
});

ipcMain.handle('thumb-for-file', async (_event, p) => {
  try {
    if (typeof p !== 'string' || !/\.(png|jpe?g|webp|gif)$/i.test(p)) return null;
    const img = nativeImage.createFromPath(p);
    return img.isEmpty() ? null : img.resize({ width: 48 }).toDataURL();
  } catch { return null; }
});

ipcMain.handle('avatar-get', () => avatarModel);
ipcMain.handle('avatar-set', (_e, name) => setAvatarModel(String(name || '')));
ipcMain.handle('avatar-path', (_e, name) => {
  const dir = path.join(__dirname, '..', 'avatars');
  const f = path.join(dir, 'default.vrm');
  return fs.existsSync(f) ? f : null;
});

ipcMain.handle('get-default-vrm', async () => {
  const dir = path.join(__dirname, '..', 'avatars');
  const def = path.join(dir, 'default.vrm');
  if (fs.existsSync(def)) return def;
  try {
    const f = fs.readdirSync(dir).find((n) => n.toLowerCase().endsWith('.vrm'));
    return f ? path.join(dir, f) : null;
  } catch { return null; }
});

ipcMain.handle('open-vrm-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select a 3D VRM Avatar',
    filters: [{ name: 'VRM Models', extensions: ['vrm'] }],
    properties: ['openFile'],
  });
  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});

// Read a local .vrm file as bytes so the renderer can load it via a blob URL (file:// is blocked).
ipcMain.handle('read-vrm-file', async (_event, filePath) => {
  if (typeof filePath !== 'string' || !filePath.toLowerCase().endsWith('.vrm')) {
    throw new Error('Invalid VRM path');
  }
  return fs.promises.readFile(filePath);
});

// Local Whisper transcription. Paths come from .env. Uses execFile (no shell interpolation).
ipcMain.handle('transcribe-audio', async (_event, arrayBuffer) => {
  const cli = process.env.WHISPER_CLI_PATH;
  const model = process.env.WHISPER_MODEL_PATH;
  if (!cli || !model) {
    throw new Error('WHISPER_CLI_PATH or WHISPER_MODEL_PATH is not set in .env');
  }
  if (!fs.existsSync(cli)) {
    throw new Error(`whisper-cli not found at ${cli}`);
  }
  if (!fs.existsSync(model)) {
    throw new Error(`Whisper model not found at ${model}`);
  }
  if (!arrayBuffer || (arrayBuffer.byteLength !== undefined && arrayBuffer.byteLength < 64)) {
    throw new Error('No audio was recorded.');
  }

  const id = `${Date.now()}-${process.hrtime.bigint()}`;
  const tmpWebm = path.join(os.tmpdir(), `companion-mic-${id}.webm`);
  const tmpWav = path.join(os.tmpdir(), `companion-mic-${id}.wav`);
  const buf = Buffer.isBuffer(arrayBuffer) ? arrayBuffer : Buffer.from(arrayBuffer);

  try {
    fs.writeFileSync(tmpWebm, buf);
    await execFileAsync('ffmpeg', ['-y', '-i', tmpWebm, '-ar', '16000', '-ac', '1', tmpWav], {
      timeout: 20000,
      maxBuffer: 8 * 1024 * 1024,
    });
    const { stdout } = await execFileAsync(
      cli,
      ['-m', model, '-f', tmpWav, '--no-timestamps', '-nt', '--no-prints'],
      { timeout: 20000, maxBuffer: 8 * 1024 * 1024 }
    );
    return cleanTranscript(stdout);
  } catch (err) {
    const detail = (err && (err.stderr || err.message)) || String(err);
    throw new Error(String(detail).split('\n').slice(-8).join('\n'));
  } finally {
    fs.unlink(tmpWebm, () => {});
    fs.unlink(tmpWav, () => {});
  }
});


// ---- MCP-UI: open links requested by interactive cards (http/https only) ----
ipcMain.handle('mcp-ui-open-link', async (_e, url) => {
  if (!mcpUi.isAllowedLink(url)) return { ok: false, error: 'Only http/https links can be opened.' };
  try { await shell.openExternal(String(url)); return { ok: true }; } catch (e) { return { ok: false, error: e.message }; }
});

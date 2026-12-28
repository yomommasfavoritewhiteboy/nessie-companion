import * as THREE from '../../node_modules/three/build/three.module.js';
import { GLTFLoader } from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin } from '../../node_modules/@pixiv/three-vrm/lib/three-vrm.module.js';
import { decorateMessage, setMcpUiHandlers, mcpUiToast, splitMcpUi, findUiResourcesInText } from './mcp-ui-host.js';
import { life, updateLife, attachAnalyser, detachAnalyser, applyLiteHolo, setLifeMode } from './anim.js';

const canvas = document.getElementById('avatar-canvas');
const stage = document.getElementById('avatar-stage');
const chatLog = document.getElementById('chat-log');
const promptInput = document.getElementById('prompt-input');
const sendBtn = document.getElementById('send-btn');
const micBtn = document.getElementById('mic-btn');
const screenBtn = document.getElementById('screen-btn');
const vrmBtn = document.getElementById('vrm-btn');
const providerSelect = document.getElementById('provider-select');
const hotkeyLabel = document.getElementById('hotkey-label');

let attachScreen = false;
let isSpeaking = false;
let currentVrm = null;
let mediaRecorder = null;
let audioChunks = [];
let micStream = null;
const history = [];
let cfg = { avatarStyle: 'lite', ttsEngine: 'espeak', viewYaw: 0, followupListen: true, followupTimeout: 3 };
let armSign = 1;
let audioCtx = null;
let currentSource = null;
const holoLevel = { value: 0 };
const cfgReady = window.companionAPI.getConfig().then((c) => { cfg = { ...cfg, ...c }; return cfg; });

const holoUniforms = {
  uTime: { value: 0 },
  uIntensity: { value: 1.0 },
};

function makeHologramMaterial(src) {
  const map = src && src.map ? src.map : null;
  return new THREE.ShaderMaterial({
    uniforms: { ...holoUniforms, uMap: { value: map }, uHasMap: { value: map ? 1.0 : 0.0 } },
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      #include <common>
      #include <morphtarget_pars_vertex>
      #include <skinning_pars_vertex>

      void main() {
        #include <skinbase_vertex>

        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>

        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <skinning_vertex>

        vec4 worldPos = modelMatrix * vec4(transformed, 1.0);
        vWorldPos = worldPos.xyz;
        vUv = uv;
        vNormalDir = normalize(mat3(modelMatrix) * objectNormal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      uniform sampler2D uMap;
      uniform float uHasMap;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vec4 tex = uHasMap > 0.5 ? texture2D(uMap, vUv) : vec4(1.0);
        if (tex.a < 0.5) discard;
        float fresnel = pow(1.0 - abs(dot(normalize(vNormalDir), normalize(vViewDir))), 2.2);
        float scan = 0.70 + 0.30 * sin(vWorldPos.y * 140.0 - uTime * 7.0);
        float flicker = 0.94 + 0.06 * sin(uTime * 23.0 + vWorldPos.y * 7.0);
        vec3 holo = mix(vec3(0.0, 0.55, 1.0), vec3(0.55, 0.95, 1.0), fresnel);
        vec3 base = uHasMap > 0.5 ? mix(holo * 0.6, tex.rgb, 0.65) : holo;
        vec3 col = (base + vec3(0.3, 0.9, 1.0) * fresnel * 1.4) * scan * flicker * uIntensity;
        float alpha = clamp(0.62 + fresnel * 0.35, 0.0, 0.95);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

function applyHologramShader(vrm) {
  vrm.scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const assign = (m) => makeHologramMaterial(m);
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map((m) => assign(m));
    } else {
      obj.material = assign(obj.material);
    }
  });
}

// --- Three.js + VRM Hologram Stage ---
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(stage.clientWidth, stage.clientHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, stage.clientWidth / stage.clientHeight, 0.1, 20);
camera.position.set(0, 1.35, 1.5);

const keyLight = new THREE.DirectionalLight(0x7dd3fc, 2.2);
keyLight.position.set(1, 2, 2);
scene.add(keyLight);
const ambLight = new THREE.AmbientLight(0x38bdf8, 0.9);
scene.add(ambLight);
const rimLight = new THREE.DirectionalLight(0x67e8f9, 0.0);
rimLight.position.set(-1.5, 1.8, -2.0);
scene.add(rimLight);
function setLighting(style) {
  if (style === 'holo') {
    keyLight.color.set(0x7dd3fc); keyLight.intensity = 2.2; ambLight.color.set(0x38bdf8); ambLight.intensity = 0.9; rimLight.intensity = 0;
  } else {
    keyLight.color.set(0xfff6ee); keyLight.intensity = 1.25; keyLight.position.set(0.6, 1.6, 2.2);
    ambLight.color.set(0xffffff); ambLight.intensity = 0.5; rimLight.intensity = 0.6;
  }
}

// Fallback holographic core until a .vrm avatar is loaded
const holoGroup = new THREE.Group();
const coreGeo = new THREE.IcosahedronGeometry(0.26, 2);
const coreMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  emissive: 0x0284c7,
  emissiveIntensity: 0.9,
  wireframe: true,
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
coreMesh.position.set(0, 1.35, 0);
holoGroup.add(coreMesh);
scene.add(holoGroup);

const clock = new THREE.Clock();
// Cap avatar rendering at ~30 fps (and pause when hidden) so the always-on overlay does not burn CPU.
let lastFrameMs = 0;
const FRAME_MS = 1000 / 20; // 20 fps while speaking
function animate(nowMs) {
  requestAnimationFrame(animate);
  if (document.hidden) return;
  const frameGap = 1000 / 30; // ~30 fps always (smooth idle/thinking/talking)
  if (typeof nowMs === 'number' && nowMs - lastFrameMs < frameGap - 1) return;
  lastFrameMs = typeof nowMs === 'number' ? nowMs : 0;
  const dt = clock.getDelta();
  const t = clock.elapsedTime;

  holoUniforms.uTime.value = t;
  holoUniforms.uIntensity.value = isSpeaking ? 1.25 + Math.sin(t * 14) * 0.15 : 1.0;

  if (currentVrm) {
    // Keep VRM update so spring bones and expressions still run
    updateLife(currentVrm, dt, t, isSpeaking, audioCtx ? audioCtx.sampleRate : 48000, armSign);
    holoLevel.value = life.level;
    currentVrm.update(dt);
  } else {
    coreMesh.rotation.y += dt * (isSpeaking ? 2.4 : 0.7);
    const scale = isSpeaking ? 1 + Math.sin(t * 14) * 0.08 : 1 + Math.sin(t * 2) * 0.02;
    coreMesh.scale.setScalar(scale);
  }
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
});

async function loadVrm(filePath, opts = {}) {
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  try {
    const buf = await window.companionAPI.readVrmFile(filePath);
    const url = URL.createObjectURL(new Blob([buf]));
    loader.load(
      url,
      (gltf) => {
        URL.revokeObjectURL(url);
        if (currentVrm) scene.remove(currentVrm.scene);
        holoGroup.visible = false;
        currentVrm = gltf.userData.vrm;
        const isVrm0 = String(currentVrm.meta?.metaVersion || '') === '0';
        armSign = isVrm0 ? 1 : -1;
        currentVrm.scene.rotation.y = (isVrm0 ? Math.PI : 0) + Number(cfg.viewYaw || 0);
        setLighting(cfg.avatarStyle);
        if (cfg.avatarStyle === 'holo') applyHologramShader(currentVrm);
        else if (cfg.avatarStyle !== 'none') applyLiteHolo(currentVrm, holoUniforms.uTime, holoLevel, avatarLook);
        applyAvatarLighting();
        console.log('[avatar] loaded', avatarModel, filePath);
        scene.add(currentVrm.scene);
        // Relax the T-pose: lower the arms
        try {
          const hm = currentVrm.humanoid;
          const la = hm.getNormalizedBoneNode('leftUpperArm');
          const ra = hm.getNormalizedBoneNode('rightUpperArm');
          if (la) la.rotation.z = 1.2;
          if (ra) ra.rotation.z = -1.2;
          const ll = hm.getNormalizedBoneNode('leftLowerArm');
          const rl = hm.getNormalizedBoneNode('rightLowerArm');
          if (ll) ll.rotation.z = 0.15;
          if (rl) rl.rotation.z = -0.15;
        } catch (e) { console.warn('pose failed', e); }
        try {
          currentVrm.scene.updateMatrixWorld(true);
          const headNode = currentVrm.humanoid.getNormalizedBoneNode('head');
          const hp = new THREE.Vector3(); headNode.getWorldPosition(hp);
          camera.position.set(0, hp.y + 0.0, 1.42);
          camera.lookAt(0, hp.y - 0.15, 0);
        } catch (e) { console.warn('framing failed', e); }
        if (cfg.testSay) { setTimeout(() => speak(cfg.testSay), 1500); setInterval(() => console.log('[lipsync] speaking=' + isSpeaking + ' aa=' + life.mouth.toFixed(2)), 400); }
        if (!opts.silent) addMessage('ai', '3D avatar loaded. Ready when you are.');
      },
      undefined,
      (err) => {
        URL.revokeObjectURL(url);
        addMessage('ai', `Could not load that VRM: ${err?.message || err}`);
      }
    );
  } catch (err) {
    addMessage('ai', `Could not read that VRM: ${err.message}`);
  }
}

// --- Voice Output ---
let speechTurn = 0;
function splitForTTS(text) {
  // Sentence-level chunks: the first sentence starts playing fast while later ones synthesize.
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const sentences = t.match(/[^.!?]+(?:[.!?]+["')\]]?\s*|$)/g) || [t];
  const chunks = [];
  let buf = '';
  for (const raw of sentences) {
    const p = raw.trim();
    if (!p) continue;
    const limit = chunks.length === 0 ? 160 : 320;
    if (buf && (buf + ' ' + p).length > limit) { chunks.push(buf); buf = p; }
    else buf = buf ? buf + ' ' + p : p;
  }
  if (buf) chunks.push(buf);
  // Merge tiny trailing fragments and cap at 6 chunks.
  while (chunks.length > 6) { const last = chunks.pop(); chunks[chunks.length - 1] += ' ' + last; }
  return chunks;
}
function stopSpeech() {
  speechTurn++;
  try { currentSource?.stop(); } catch {}
  currentSource = null;
  detachAnalyser();
  window.speechSynthesis?.cancel();
  isSpeaking = false;
}

async function speak(text) {
  if (!text) return false;
  stopSpeech();
  if (cfg.ttsEngine !== 'browser' && window.companionAPI.synthesizeSpeech) {
    const myTurn = ++speechTurn;
    try {
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      // One request per reply; only very long text is split into at most 2 chunks.
      const chunks = splitForTTS(text);
      const jobs = chunks.map((c) => window.companionAPI.synthesizeSpeech(c)
        .then((u8) => audioCtx.decodeAudioData(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength))));
      for (const job of jobs) {
        const audio = await job;
        if (myTurn !== speechTurn) return;
        await new Promise((resolve) => {
          const src = audioCtx.createBufferSource();
          src.buffer = audio;
          const an = attachAnalyser(audioCtx, src);
          an.connect(audioCtx.destination);
          src.onended = () => { if (currentSource === src) currentSource = null; resolve(); };
          currentSource = src;
          isSpeaking = true;
          src.start();
        });
        if (myTurn !== speechTurn) return false;
      }
      isSpeaking = false; detachAnalyser();
      return true;
    } catch (err) {
      console.warn('TTS failed, falling back to browser voice', err);
      if (myTurn !== speechTurn) return false;
    }
  }
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const female = voices.find((v) => /female|samantha|victoria|zira|google.*english/i.test(v.name));
  if (female) utter.voice = female;
  utter.rate = 1.05;
  const myTurn = ++speechTurn;
  return await new Promise((resolve) => {
    utter.onstart = () => { isSpeaking = true; };
    utter.onend = () => { isSpeaking = false; resolve(myTurn === speechTurn); };
    utter.onerror = () => { isSpeaking = false; resolve(false); };
    utter.onboundary = () => { life.pulse = 1; };
    window.speechSynthesis.speak(utter);
  });
}

// --- Chat & Tool Approval UI ---
let faceStatusEl = null;
if (window.companionAPI.onFaceStatus) window.companionAPI.onFaceStatus(({ state, msg }) => {
  if (!faceStatusEl) {
    faceStatusEl = document.createElement('div');
    faceStatusEl.style.cssText = 'position:fixed;left:8px;right:8px;top:44px;z-index:9999;padding:8px 10px;border-radius:10px;font:13px sans-serif;text-align:center;color:#fff;background:rgba(20,40,60,.92);border:1px solid #5cf;display:none';
    document.body.appendChild(faceStatusEl);
  }
  faceStatusEl.textContent = msg;
  faceStatusEl.style.background = state === 'fail' ? 'rgba(90,20,20,.95)' : state === 'ok' ? 'rgba(15,70,40,.95)' : 'rgba(20,40,60,.92)';
  faceStatusEl.style.display = 'block';
  if (state === 'scanning') speak('Look at the camera.');
  else if (state === 'ok') speak(msg === 'Password confirmed.' ? 'Password confirmed.' : 'Face confirmed.');
  else if (state === 'retry') speak('Face scan failed. Trying again, look at the camera and blink.');
  else if (state === 'password') speak('Face scan failed twice. Type your password to authorize.');
  else speak('Not authorized. I did not run it.');
  if (state !== 'scanning' && state !== 'retry') setTimeout(() => { faceStatusEl.style.display = 'none'; }, 3500);
});


// ---- Password fallback inside the approval card after 2 failed face scans ----
let activeApprovalCard = null;
if (window.companionAPI.onPasswordFallback) window.companionAPI.onPasswordFallback(({ id, msg }) => {
  let card = activeApprovalCard;
  if (!card || !card.isConnected) {
    card = document.createElement('div');
    card.className = 'approval-card';
    chatLog.appendChild(card);
  }
  card.querySelectorAll('.pw-fallback').forEach((e) => e.remove());
  const box = document.createElement('div');
  box.className = 'pw-fallback';
  box.style.cssText = 'margin-top:8px;display:flex;flex-direction:column;gap:6px';
  const label = document.createElement('div');
  label.style.cssText = 'font-size:12px;color:#fca5a5';
  label.textContent = msg || 'Face scan 2/2 failed. Type your login password to authorize.';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:6px';
  const input = document.createElement('input');
  input.type = 'password';
  input.autocomplete = 'off';
  input.placeholder = 'Login password';
  input.style.cssText = 'flex:1;padding:6px 8px;border-radius:6px;border:1px solid #5cf;background:#0b1a2b;color:#fff';
  const submit = document.createElement('button');
  submit.className = 'approve-btn';
  submit.textContent = 'Submit';
  const cancel = document.createElement('button');
  cancel.className = 'reject-btn';
  cancel.textContent = 'Cancel';
  row.append(input, submit, cancel);
  box.append(label, row);
  card.appendChild(box);
  const actions = card.querySelector('.approval-actions');
  if (actions) actions.textContent = 'Waiting for password…';
  chatLog.scrollTop = chatLog.scrollHeight;
  setTimeout(() => input.focus(), 50);
  let busy = false;
  const doSubmit = async () => {
    if (busy) return;
    const pw = input.value;
    input.value = '';
    if (!pw) { input.focus(); return; }
    busy = true;
    let res;
    try { res = await window.companionAPI.submitPasswordFallback(id, pw); } catch { res = { ok: false }; }
    busy = false;
    if (res && res.ok) {
      box.remove();
      if (actions) actions.textContent = 'Password confirmed. Running...';
      return;
    }
    if (res && (res.locked || res.stale)) {
      box.remove();
      if (actions) actions.textContent = 'Not authorized. Not run.';
      return;
    }
    label.textContent = `Wrong password. Try again${res && res.triesLeft ? ` (${res.triesLeft} left)` : ''}, or Cancel.`;
    input.focus();
  };
  submit.onclick = doSubmit;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); doSubmit(); }
    else if (e.key === 'Escape') { e.preventDefault(); cancel.click(); }
  });
  cancel.onclick = async () => {
    input.value = '';
    try { await window.companionAPI.cancelPasswordFallback(id); } catch {}
    box.remove();
    if (actions) actions.textContent = 'Cancelled. Not run.';
  };
  box._pwClose = () => { input.value = ''; box.remove(); };
  box.dataset.pwId = id;
});
if (window.companionAPI.onPasswordFallbackClose) window.companionAPI.onPasswordFallbackClose(({ id }) => {
  document.querySelectorAll('.pw-fallback').forEach((b) => { if (b.dataset.pwId === id && b._pwClose) b._pwClose(); });
});

function addMessage(role, text, answeredBy) {
  return addMessageEl(role, text, answeredBy);
}
function addMessageEl(role, text, answeredBy) {
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  decorateMessage(div, role, text); // MCP-UI: render [[MCP_UI]] cards after this bubble
  if (answeredBy) {
    const by = document.createElement('span');
    by.className = 'msg-by';
    by.textContent = 'via ' + answeredBy;
    div.appendChild(by);
  }
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
  return div;
}

function showApprovalCard(toolCall) {
  return new Promise((resolve) => {
    const card = document.createElement('div');
    card.className = 'approval-card';
    card.innerHTML = `
      <div><strong>Confirm serious command</strong></div>
      <div class="flag-reason"></div>
      <code></code>
      <div class="approval-actions">
        <button class="approve-btn">Approve</button>
        <button class="reject-btn">Deny</button>
      </div>
    `;
    card.children[1].textContent = `Flagged because it ${toolCall.reason || 'may change or destabilize the system'}. Run it?`;
    card.querySelector('code').textContent = toolCall.command;
    card.querySelector('.approve-btn').onclick = () => {
      card.querySelector('.approval-actions').textContent = 'Running...';
      activeApprovalCard = card;
      resolve(true);
    };
    card.querySelector('.reject-btn').onclick = () => {
      card.querySelector('.approval-actions').textContent = 'Denied by user.';
      resolve(false);
    };
    chatLog.appendChild(card);
    chatLog.scrollTop = chatLog.scrollHeight;
  });
}


function endsWithQuestion(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim().replace(/["')\]]+$/g, '').trim();
  return t.endsWith('?');
}
function maybeStartFollowup(text) {
  if (cfg.followupListen === false) return;
  if (!endsWithQuestion(text)) return;
  if (micMode && micMode !== 'off') return;
  if (mediaRecorder && mediaRecorder.state === 'recording') return;
  const sec = Math.max(1, Number(cfg.followupTimeout) || 3);
  console.log('[followup] question detected; listening for', sec, 's after speech');
  window.companionAPI.playChime?.();
  startWakeListen(sec);
}

// ---- Attachments: + button (multi-select, any file type) and drag-and-drop ----
const addBtn = document.getElementById('add-btn');
const attachTray = document.getElementById('attach-tray');
const sandboxBtn = document.getElementById('sandbox-btn');
let pendingAttachments = []; // { path?, name, size, thumb?, file? }
let sending = false;
let sendGen = 0; // identifies the active send so a finished older send can't unlock a newer one
const pendingQueue = []; // FIFO of { text, attachments } typed while Nessie is still replying

function fmtSize(n) {
  if (n == null) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
function kindIcon(name) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) return '🖼️';
  if (['mp3', 'wav', 'ogg', 'opus', 'flac', 'm4a', 'aac'].includes(ext)) return '🎵';
  if (['mp4', 'mkv', 'webm', 'mov', 'avi'].includes(ext)) return '🎬';
  if (ext === 'pdf') return '📕';
  if (['zip', 'gz', 'tar', 'xz', '7z', 'rar', 'tgz'].includes(ext)) return '🗜️';
  if (['apk', 'xapk'].includes(ext)) return '📱';
  return '📄';
}
function renderAttachments() {
  attachTray.innerHTML = '';
  attachTray.classList.toggle('has-items', pendingAttachments.length > 0);
  pendingAttachments.forEach((a, idx) => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    if (a.thumb) {
      const img = document.createElement('img');
      img.src = a.thumb;
      chip.appendChild(img);
    } else {
      const ic = document.createElement('span');
      ic.textContent = kindIcon(a.name);
      chip.appendChild(ic);
    }
    const nm = document.createElement('span');
    nm.className = 'chip-name';
    nm.textContent = a.name;
    nm.title = a.path || a.name;
    chip.appendChild(nm);
    const sz = document.createElement('span');
    sz.className = 'chip-size';
    sz.textContent = fmtSize(a.size);
    chip.appendChild(sz);
    const x = document.createElement('button');
    x.textContent = '×';
    x.title = 'Remove';
    x.onclick = () => { pendingAttachments.splice(idx, 1); renderAttachments(); };
    chip.appendChild(x);
    attachTray.appendChild(chip);
  });
}
function addPending(items) {
  for (const it of items) {
    if (!it || !it.name) continue;
    const dup = pendingAttachments.some((p) => (it.path && p.path === it.path) || (!it.path && !p.path && p.name === it.name && p.size === it.size));
    if (!dup) pendingAttachments.push(it);
  }
  renderAttachments();
}
if (addBtn) {
  addBtn.onclick = async () => {
    try {
      const picked = await window.companionAPI.pickAttachments();
      addPending(picked || []);
    } catch (e) {
      addMessage('ai', `Could not open file picker: ${e.message}`);
    }
  };
}
if (sandboxBtn) sandboxBtn.onclick = () => window.companionAPI.openSandbox();

const hudEl = document.querySelector('.hud');
window.addEventListener('dragover', (e) => { e.preventDefault(); hudEl?.classList.add('drag-over'); });
window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) hudEl?.classList.remove('drag-over'); });
window.addEventListener('drop', async (e) => {
  e.preventDefault();
  hudEl?.classList.remove('drag-over');
  const files = Array.from(e.dataTransfer?.files || []);
  const items = [];
  for (const f of files) {
    const p = window.companionAPI.pathForFile(f);
    const isImg = /^image\/(png|jpeg|webp|gif)$/.test(f.type);
    if (p) {
      const thumb = isImg ? await window.companionAPI.thumbForFile(p).catch(() => null) : null;
      items.push({ path: p, name: f.name, size: f.size, thumb });
    } else {
      const data = new Uint8Array(await f.arrayBuffer());
      items.push({ name: f.name, size: f.size, data });
    }
  }
  addPending(items);
});

async function runToolCall(toolCall, lastUserMessage) {
  const isSandbox = toolCall.name && toolCall.name !== 'run_bash';
  const invoke = (approved) => (isSandbox
    ? window.companionAPI.sandboxTool(toolCall.name, { ...(toolCall.args || {}), userApproved: approved })
    : window.companionAPI.runCommand(toolCall.command, { confirmed: toolCall.confirmed === true, lastUserMessage, userApproved: approved }));
  let res = await invoke(false);
  if (res && res.needsConfirm) {
    const approved = await showApprovalCard({ command: res.command || toolCall.command, reason: res.reason });
    if (!approved) {
      return { denied: true, label: res.command || toolCall.command, text: `Command: ${res.command || toolCall.command}\nNOT RUN: the user clicked Deny on the confirmation card.` };
    }
    res = await invoke(true);
  }
  const label = isSandbox ? toolCall.command : toolCall.command;
  let text;
  if (isSandbox && toolCall.name !== 'sandbox_run' && toolCall.name !== 'rea_run') {
    text = `${toolCall.name}\n${JSON.stringify(res, null, 2)}`;
  } else {
    text = `${isSandbox ? toolCall.command : 'Command: ' + toolCall.command}\nExit: ${res.exitCode}\nSTDOUT:\n${res.stdout || ''}\nSTDERR:\n${res.stderr || ''}`;
  }
  return { label, text, mcpUiResources: findUiResourcesInText(text) };
}

if (window.companionAPI.onAgentApprovalRequest) {
  window.companionAPI.onAgentApprovalRequest(async ({ id, command, reason }) => {
    const approved = await showApprovalCard({ command, reason });
    window.companionAPI.submitAgentApproval(id, approved);
  });
}
if (window.companionAPI.onAgentStep) {
  window.companionAPI.onAgentStep((info) => {
    if (!info) return;
    const tag = 'Agent [' + info.step + '/' + info.maxSteps + ']';
    if (info.phase === 'act') addMessage('ai', tag + ': ' + (info.label || info.toolName));
    else if (info.phase === 'observe' && info.denied) addMessage('ai', tag + ': Denied — ' + info.label);
    else if (info.phase === 'observe' && info.verifiedPaths && info.verifiedPaths.length) addMessage('ai', tag + ': Verified on disk — ' + info.verifiedPaths.join(', '));
    else if (info.phase === 'guard') addMessage('ai', tag + ': ' + info.label);
  });
}

async function handleSend() {
  const text = promptInput.value.trim();
  const toSend = pendingAttachments.slice();
  if (!text && !toSend.length) return;
  if (sending) {
    // Nessie is still replying: queue this message; it is sent automatically, in order, afterwards.
    pendingQueue.push({ text, attachments: toSend });
    promptInput.value = '';
    pendingAttachments = [];
    renderAttachments();
    renderQueueBadge();
    return;
  }
  sending = true;
  const myGen = ++sendGen;
  setLifeMode('thinking');
  promptInput.value = '';
  pendingAttachments = [];
  renderAttachments();

  let images = [];
  let userText = text;
  if (toSend.length) {
    try {
      const items = toSend.map((a) => (a.path ? { path: a.path } : { name: a.name, data: a.data }));
      const staged = await window.companionAPI.stageAttachments(items);
      images = staged.images || [];
      userText = `${text || 'Look at the attached files.'}\n\n${staged.text || ''}`;
    } catch (e) {
      userText = `${text}\n\n(attaching files failed: ${e.message})`;
    }
  }
  const userEl = addMessage('user', text || `(${toSend.length} file${toSend.length === 1 ? '' : 's'})`);
  userEl.dataset.local = '1';
  const attachNames = toSend.map((a) => a.name);
  let lastAnsweredBy = '';
  if (toSend.length) {
    const last = chatLog.lastElementChild;
    const att = document.createElement('span');
    att.className = 'msg-attach';
    att.textContent = toSend.map((a) => `📎 ${a.name} (${fmtSize(a.size)})`).join('\n');
    last?.appendChild(att);
  }
  history.push({ role: 'user', content: userText });

  let screenshotBase64 = null;
  if (attachScreen) {
    screenshotBase64 = await window.companionAPI.captureScreen();
  }

  try {
    let res;
    let answeredBy = '';
    if (aiSettings.agentMode === true && window.companionAPI.askAIAgent) {
      res = await window.companionAPI.askAIAgent({ provider: providerSelect.value, messages: history, screenshotBase64, attachments: images });
      answeredBy = res.answeredByLabel || '';
    } else {
      res = await window.companionAPI.askAI({ provider: providerSelect.value, messages: history, screenshotBase64, attachments: images });
      answeredBy = res.answeredByLabel || '';
    }
    let hops = 0;
    while (res.toolCall && hops++ < 8) {
      if (res.text) addMessage('ai', res.text);
      const lastUserMessage = ([...history].reverse().find((h) => h.role === 'user' && !String(h.content).startsWith('[Tool Output]')) || {}).content || '';
      const out = await runToolCall(res.toolCall, lastUserMessage);
          addMessage('ai', out.denied ? `Denied: ${out.label}` : `${res.toolCall.name && res.toolCall.name !== 'run_bash' ? 'Sandbox' : 'Running'}: ${out.label}`);
      if (out.mcpUiResources && out.mcpUiResources.length) addMessage('ai', out.mcpUiResources.map((r) => `[[MCP_UI]]${JSON.stringify({ type: 'resource', resource: r })}[[/MCP_UI]]`).join('\n'));
      history.push({ role: 'user', content: `[Tool Output]\n${out.text}` });
      res = await window.companionAPI.askAI({
        provider: providerSelect.value,
        messages: history,
      });
          if (res.answeredByLabel) answeredBy = res.answeredByLabel;
    }
    lastAnsweredBy = res.answeredBy || answeredBy || '';

    showAnsweredBy({ answeredByLabel: answeredBy });
    const aiEl = addMessage('ai', res.text, answeredBy);
    aiEl.dataset.local = '1';
    history.push({ role: 'assistant', content: res.text });
    try {
      const saved = await window.companionAPI.appendChatHistory([
        { role: 'user', content: userText, attachments: attachNames },
        { role: 'assistant', content: res.text, provider: lastAnsweredBy },
      ]);
      const ids = (saved && saved.added) || [];
      if (ids[0]) { userEl.dataset.hid = ids[0].id; sharedIds.add(ids[0].id); }
      if (ids[1]) { aiEl.dataset.hid = ids[1].id; sharedIds.add(ids[1].id); }
    } catch (e) { console.warn('history save failed', e); }
    // Reply is on screen: mark idle (speech playback continues) and send the next queued message.
    sending = false;
    setLifeMode('idle');
    setTimeout(drainQueue, 0);
    const finished = await speak(splitMcpUi(res.text).text || 'Here is the interactive card.');
    if (finished) maybeStartFollowup(res.text);
  } catch (err) {
    addMessage('ai', `Error: ${err.message}`);
  } finally {
    if (myGen === sendGen) {
      sending = false;
      setLifeMode('idle');
      setTimeout(drainQueue, 0);
    }
  }
}

function drainQueue() {
  if (sending || !pendingQueue.length) { renderQueueBadge(); return; }
  const next = pendingQueue.shift();
  renderQueueBadge();
  // Keep whatever the user is typing right now; handleSend clears the box synchronously.
  const draftText = promptInput.value;
  const draftAtt = pendingAttachments;
  promptInput.value = next.text || '';
  pendingAttachments = next.attachments || [];
  handleSend();
  promptInput.value = draftText;
  pendingAttachments = draftAtt;
  renderAttachments();
}

function renderQueueBadge() {
  let el = document.getElementById('queue-badge');
  if (!el) {
    el = document.createElement('div');
    el.id = 'queue-badge';
    const tray = document.getElementById('attach-tray');
    (tray || document.querySelector('.composer')).before(el);
  }
  el.textContent = '';
  if (!pendingQueue.length) { el.classList.remove('show'); sendBtn.textContent = 'Send'; sendBtn.title = 'Send (or press Enter)'; return; }
  el.classList.add('show');
  const head = document.createElement('span');
  head.className = 'queue-count';
  head.textContent = `Queued (${pendingQueue.length})`;
  el.appendChild(head);
  pendingQueue.forEach((q, i) => {
    const item = document.createElement('span');
    item.className = 'queue-item';
    const label = q.text || `${q.attachments.length} file${q.attachments.length === 1 ? '' : 's'}`;
    item.textContent = `${i + 1}. ${label.length > 60 ? label.slice(0, 57) + '…' : label}${q.text && q.attachments.length ? ' 📎' : ''}`;
    item.title = 'Click to remove from queue';
    item.onclick = () => { pendingQueue.splice(i, 1); renderQueueBadge(); };
    el.appendChild(item);
  });
  sendBtn.textContent = 'Queue';
  sendBtn.title = 'Nessie is replying; this message will be sent next';
}

sendBtn.onclick = () => handleSend();
promptInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSend(); });

screenBtn.onclick = () => {
  attachScreen = !attachScreen;
  screenBtn.textContent = attachScreen ? 'Screen: On' : 'Screen: Off';
  screenBtn.classList.toggle('active', attachScreen);
};

providerSelect.onchange = () => window.companionAPI.setProvider(providerSelect.value);

// ---- AI provider panel (Brain Fast/Smart/Cloud + Auto/Local/Gemini/Grok + toggles) ----
let aiSettings = { provider: 'auto', cloudPreference: 'gemini', ollamaCloudModel: 'deepseek-v4.1-flash', ollamaLocalModel: '', autoEscalate: true, ollamaThink: false, localModelTier: 'fast' };
let localAbliteratedList = [];
function activeLocalModelId() {
  if (aiSettings.ollamaLocalModel) return aiSettings.ollamaLocalModel;
  return aiSettings.localModelTier === 'smart' ? (hostBrainInfo.smart || '') : (hostBrainInfo.fast || '');
}
function findLocalCatalogEntry(id) {
  if (!id) return null;
  return localAbliteratedList.find((m) => m.id === id || m.id === id + ':latest' || m.id.replace(/:latest$/, '') === id) || null;
}
function populateLocalAbliteratedModels(list) {
  if (Array.isArray(list) && list.length) localAbliteratedList = list;
  const sel = document.getElementById('ollama-local-model');
  if (!sel || !localAbliteratedList.length) return;
  const cur = activeLocalModelId();
  sel.innerHTML = '';
  const ready = localAbliteratedList.filter((m) => m.installed);
  const avail = localAbliteratedList.filter((m) => !m.installed);
  const addGroup = (label, items) => {
    if (!items.length) return;
    const g = document.createElement('optgroup');
    g.label = label;
    for (const m of items) {
      const opt = document.createElement('option');
      opt.value = m.id;
      const prefix = m.installed ? '✓ ' : '⬇ ';
      const dlTag = m.installed ? '' : ' · pulls on 1st use';
      opt.textContent = prefix + m.name + ' (' + m.sizeGb + 'GB · ' + (m.speedHint || m.note) + dlTag + ')';
      g.appendChild(opt);
    }
    sel.appendChild(g);
  };
  addGroup('Installed & Ready (Abliterated)', ready);
  addGroup('More Abliterated (downloads on 1st use)', avail);
  const match = findLocalCatalogEntry(cur);
  if (match) sel.value = match.id;
  else if (cur) {
    const opt = document.createElement('option');
    opt.value = cur;
    opt.textContent = '✓ ' + cur.replace(/^huihui_ai\//, '');
    sel.insertBefore(opt, sel.firstChild);
    sel.value = cur;
  }
}
let hostBrainInfo = { hasOllamaCloudKey: Boolean(cfg.hasOllamaCloudKey), hasGeminiKey: Boolean(cfg.hasGeminiKey), hasGrokKey: Boolean(cfg.hasGrokKey),  fast: '', smart: '', defaultTier: 'fast', totalMemGb: 16 };
let ollamaCloudModelsList = ["deepseek-v4.1-flash","gpt-oss:120b","kimi-k3.1-pro","glm-5.4","deepseek-v4-pro:0813","kimi-k2.7-code","mistral-large-4","nemotron-3.5-super","minimax-m3.1-flash","gemma4:31b","gpt-oss:20b","kimi-k3","glm-5.3","glm-5.3-flash","glm-5.2","deepseek-v4.1-flash:1214","deepseek-v4.1-flash:1017","kimi-k2.6","minimax-m3","mimo-v2.6-pro","mimo-v2.6-flash","nemotron-3-ultra","nemotron-3-super","clef-2:35b-a3b","clef:27b","beam","ergo","hy4","inkling-2-small","muse-spark-open"];
function populateOllamaCloudModels(list) {
  if (Array.isArray(list) && list.length) ollamaCloudModelsList = list;
  const sel = document.getElementById('ollama-cloud-model');
  if (!sel) return;
  const cur = aiSettings.ollamaCloudModel || 'deepseek-v4.1-flash';
  const items = ollamaCloudModelsList.includes(cur) ? ollamaCloudModelsList : [cur, ...ollamaCloudModelsList];
  sel.innerHTML = '';
  for (const m of items) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    sel.appendChild(opt);
  }
  sel.value = cur;
}
function activeBrainMode() {
  if (aiSettings.provider === 'gemini' || aiSettings.provider === 'grok' || aiSettings.provider === 'ollama-cloud') return 'cloud';
  if (aiSettings.provider === 'auto' && aiSettings.autoEscalate !== false) return 'cloud';
  return aiSettings.localModelTier === 'smart' ? 'smart' : 'fast';
}
function shortModel(m) { return String(m || '').replace(/^huihui_ai\//, ''); }
function renderAiPanel() {
  providerSelect.value = aiSettings.provider;
  const brain = activeBrainMode();
  document.querySelectorAll('#brain-seg button').forEach((b) => b.classList.toggle('on', b.dataset.brain === brain));
  const noteEl = document.getElementById('brain-note');
  if (noteEl) {
    const slowCpu = Number(hostBrainInfo.totalMemGb || 16) < 12;
    if (brain === 'cloud') {
      const activeCloud = aiSettings.provider === 'auto' ? aiSettings.cloudPreference : aiSettings.provider;
      const c = activeCloud === 'ollama-cloud'
        ? 'Ollama Cloud (' + (aiSettings.ollamaCloudModel || 'deepseek-v4.1-flash') + ')'
        : activeCloud === 'grok' ? 'Grok' : 'Gemini';
      noteEl.textContent = aiSettings.provider === 'auto' ? ('Auto -> ' + c) : (c + ' · all tools enabled');
      noteEl.classList.remove('warn');
    } else {
      const curId = activeLocalModelId();
      const entry = findLocalCatalogEntry(curId);
      const m = shortModel(curId) || (brain === 'smart' ? '8B' : 'local');
      if (entry) {
        if (!entry.installed && entry.fit === 'too-big') {
          noteEl.textContent = '⚠ ' + entry.name + ' (' + entry.sizeGb + 'GB) · ' + entry.speedHint + ' · pulls on 1st use (use Cloud for big fast AI)';
          noteEl.classList.add('warn');
        } else if (!entry.installed) {
          noteEl.textContent = entry.name + ' (' + entry.sizeGb + 'GB) · pulls on 1st use · ' + entry.speedHint;
          noteEl.classList.add('warn');
        } else if (entry.fit === 'too-big' || entry.fit === 'slow') {
          noteEl.textContent = 'Local: ' + entry.name + ' (' + entry.sizeGb + 'GB · ' + entry.speedHint + ')';
          noteEl.classList.add('warn');
        } else {
          noteEl.textContent = 'Local: ' + entry.name + ' (' + entry.sizeGb + 'GB · ' + entry.speedHint + ')';
          noteEl.classList.remove('warn');
        }
      } else if (brain === 'smart') {
        noteEl.textContent = slowCpu ? ('⚠ 8B local (' + m + ') — slower (~1-3 min/reply on CPU)') : ('8B local (' + m + ') — smarter, slower than Fast');
        noteEl.classList.toggle('warn', slowCpu);
      } else {
        noteEl.textContent = 'Fast local (' + m + ')';
        noteEl.classList.remove('warn');
      }
    }
  }
  document.querySelectorAll('#provider-seg button').forEach((b) => b.classList.toggle('on', b.dataset.provider === aiSettings.provider));
  document.querySelectorAll('#cloud-seg button').forEach((b) => b.classList.toggle('on', b.dataset.cloud === aiSettings.cloudPreference));
  document.getElementById('escalate-toggle').checked = aiSettings.autoEscalate !== false;
  document.getElementById('think-toggle').checked = aiSettings.ollamaThink === true;
  const agToggle = document.getElementById('agent-mode-toggle');
  if (agToggle) agToggle.checked = aiSettings.agentMode === true;
  const agNote = document.getElementById('agent-mode-note');
  if (agNote) {
    if (aiSettings.agentMode === true) {
      const hasCloud = Boolean(hostBrainInfo.hasOllamaCloudKey || hostBrainInfo.hasGeminiKey || hostBrainInfo.hasGrokKey);
      const hasBigLocal = localAbliteratedList.some((m) => m.installed && m.sizeGb >= 4.0);
      if (aiSettings.provider === 'ollama') {
        const curId = activeLocalModelId();
        const isSmallCur = /(?:^|[:_-])(0\.5|1|1\.5|1\.7|2|3|4)b\b/i.test(String(curId || ''));
        if (hasBigLocal || (curId && !isSmallCur)) {
          const mLabel = (curId && !isSmallCur) ? shortModel(curId) : '';
          agNote.textContent = mLabel ? ('ON · step-by-step + disk verify (' + mLabel + ' local)') : 'ON · step-by-step + disk verify (8B local)';
          agNote.classList.remove('warn');
        } else {
          agNote.textContent = '⚠ ON · local 4B only (weak for multi-step)';
          agNote.classList.add('warn');
        }
      } else if (aiSettings.provider === 'ollama-cloud' || aiSettings.provider === 'gemini' || aiSettings.provider === 'grok') {
        const cLabel = aiSettings.provider === 'ollama-cloud' ? 'Ollama Cloud' : aiSettings.provider === 'grok' ? 'Grok' : 'Gemini';
        agNote.textContent = 'ON · step-by-step + disk verify (' + cLabel + ')';
        agNote.classList.remove('warn');
      } else {
        if (hasCloud) { agNote.textContent = 'ON · step-by-step + disk verify (Auto → Cloud)'; agNote.classList.remove('warn'); }
        else if (hasBigLocal) { agNote.textContent = 'ON · step-by-step + disk verify (8B local)'; agNote.classList.remove('warn'); }
        else { agNote.textContent = '⚠ ON · only 4B local available'; agNote.classList.add('warn'); }
      }
    } else { agNote.textContent = 'Off'; agNote.classList.remove('warn'); }
  }
  const locRow = document.getElementById('ollama-local-row');
  if (locRow) {
    const showLoc = aiSettings.provider === 'ollama' || aiSettings.provider === 'auto';
    locRow.style.display = showLoc ? 'flex' : 'none';
  }
  const locSel = document.getElementById('ollama-local-model');
  if (locSel && localAbliteratedList.length) {
    const match = findLocalCatalogEntry(activeLocalModelId());
    if (match) locSel.value = match.id;
  }
  const ocRow = document.getElementById('ollama-cloud-row');
  if (ocRow) {
    const showOc = aiSettings.provider === 'ollama-cloud' || aiSettings.cloudPreference === 'ollama-cloud';
    ocRow.style.display = showOc ? 'flex' : 'none';
  }
  const ocSel = document.getElementById('ollama-cloud-model');
  if (ocSel && aiSettings.ollamaCloudModel) {
    if (![...ocSel.options].some((o) => o.value === aiSettings.ollamaCloudModel)) populateOllamaCloudModels(ollamaCloudModelsList);
    ocSel.value = aiSettings.ollamaCloudModel;
  }
}
async function updateAiSettings(patch) {
  const s = await window.companionAPI.setProviderSettings(patch);
  if (s) aiSettings = { ...aiSettings, ...s };
  renderAiPanel();
}
document.querySelectorAll('#brain-seg button').forEach((b) => {
  b.onclick = () => {
    const mode = b.dataset.brain;
    if (mode === 'fast') updateAiSettings({ provider: 'ollama', localModelTier: 'fast', ollamaLocalModel: '', autoEscalate: false });
    else if (mode === 'smart') updateAiSettings({ provider: 'ollama', localModelTier: 'smart', ollamaLocalModel: '', autoEscalate: false });
    else updateAiSettings({ provider: aiSettings.cloudPreference || 'gemini', autoEscalate: true });
  };
});
document.querySelectorAll('#provider-seg button').forEach((b) => {
  b.onclick = () => {
    const p = b.dataset.provider;
    const patch = { provider: p };
    if (p === 'gemini' || p === 'grok' || p === 'ollama-cloud') patch.cloudPreference = p;
    updateAiSettings(patch);
  };
});
document.querySelectorAll('#cloud-seg button').forEach((b) => {
  b.onclick = () => {
    const cp = b.dataset.cloud;
    const patch = { cloudPreference: cp };
    if (aiSettings.provider === 'gemini' || aiSettings.provider === 'grok' || aiSettings.provider === 'ollama-cloud') patch.provider = cp;
    updateAiSettings(patch);
  };
});
const locModelSel = document.getElementById('ollama-local-model');
if (locModelSel) locModelSel.onchange = (e) => {
  const id = e.target.value;
  const entry = findLocalCatalogEntry(id);
  const tier = (entry && entry.sizeGb <= 3.5) ? 'fast' : 'smart';
  updateAiSettings({ provider: 'ollama', ollamaLocalModel: id, localModelTier: tier, autoEscalate: false });
};
const ocModelSel = document.getElementById('ollama-cloud-model');
if (ocModelSel) ocModelSel.onchange = (e) => updateAiSettings({ ollamaCloudModel: e.target.value });
document.getElementById('escalate-toggle').onchange = (e) => updateAiSettings({ autoEscalate: e.target.checked });
document.getElementById('think-toggle').onchange = (e) => updateAiSettings({ ollamaThink: e.target.checked });
const agToggleEl = document.getElementById('agent-mode-toggle');
if (agToggleEl) agToggleEl.onchange = (e) => updateAiSettings({ agentMode: e.target.checked });
function showAnsweredBy(res) {
  const label = res && res.answeredByLabel;
  if (!label) return;
  const el = document.getElementById('answered-indicator');
  if (el) el.textContent = 'Last answer: ' + label;
}
vrmBtn.onclick = async () => {
  const path = await window.companionAPI.openVrmDialog();
  if (path) loadVrm(path);
};

function pickRecorderMime() {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm'];
  for (const type of candidates) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return 'audio/webm';
}

let micMode = 'off'; // off | manual | wake-wait | wake-record
let vadTimer = null;
function clearVad() { if (vadTimer) { clearInterval(vadTimer); vadTimer = null; } }
function rmsFrom(analyser, buf) {
  analyser.getByteTimeDomainData(buf);
  let s = 0;
  for (let i = 0; i < buf.length; i++) {
    const v = (buf[i] - 128) / 128;
    s += v * v;
  }
  return Math.sqrt(s / buf.length);
}
function finishMicTracks() {
  clearVad();
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
  }
  micBtn.textContent = 'Mic';
  micBtn.classList.remove('active');
  window.companionAPI.setMicLock?.(false);
}
async function transcribeChunks(chunks, mimeType, { silentIfEmpty = false } = {}) {
  try {
    const blob = new Blob(chunks, { type: mimeType });
    if (!blob.size) {
      if (!silentIfEmpty) addMessage('ai', 'I did not catch any audio. Try the mic again.');
      return;
    }
    const text = await window.companionAPI.transcribeAudio(await blob.arrayBuffer());
    if (text) {
      promptInput.value = text;
      handleSend();
    } else if (!silentIfEmpty) {
      addMessage('ai', 'I heard only silence. Try the mic again.');
    }
  } catch (err) {
    addMessage('ai', `Transcription failed: ${err.message}`);
  }
}
async function startManualMic() {
  if (mediaRecorder && mediaRecorder.state === 'recording') return;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    const mimeType = pickRecorderMime();
    window.companionAPI.setMicLock?.(true);
    mediaRecorder = new MediaRecorder(micStream, { mimeType });
    micMode = 'manual';
    mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = async () => {
      const chunks = audioChunks; const type = mimeType;
      mediaRecorder = null;
      micMode = 'off';
      finishMicTracks();
      await transcribeChunks(chunks, type, { silentIfEmpty: false });
    };
    mediaRecorder.start();
    micBtn.textContent = 'Stop';
    micBtn.classList.add('active');
  } catch (err) {
    micMode = 'off';
    finishMicTracks();
    addMessage('ai', `Microphone error: ${err.message}`);
  }
}
function stopMic({ transcribe = true, silentIfEmpty = false } = {}) {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    if (!transcribe) {
      mediaRecorder.onstop = () => {
        mediaRecorder = null;
        micMode = 'off';
        finishMicTracks();
      };
    }
    mediaRecorder.stop();
    return;
  }
  micMode = 'off';
  finishMicTracks();
}
async function startWakeListen(timeoutSec = 5) {
  if (micMode === 'manual' || micMode === 'wake-record' || micMode === 'wake-wait') return;
  if (mediaRecorder && mediaRecorder.state === 'recording') return;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    const mimeType = pickRecorderMime();
    window.companionAPI.setMicLock?.(true);
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    const src = audioCtx.createMediaStreamSource(micStream);
    src.connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    mediaRecorder = new MediaRecorder(micStream, { mimeType });
    micMode = 'wake-wait';
    mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = async () => {
      const chunks = audioChunks; const type = mimeType; const mode = micMode;
      mediaRecorder = null;
      const shouldX = mode === 'wake-record';
      micMode = 'off';
      finishMicTracks();
      if (shouldX) await transcribeChunks(chunks, type, { silentIfEmpty: true });
    };
    mediaRecorder.start(200);
    micBtn.textContent = 'Stop';
    micBtn.classList.add('active');
    const graceMs = 550; // ignore the wake chime
    const armedAt = Date.now() + graceMs;
    const waitDeadline = armedAt + timeoutSec * 1000;
    const speechThresh = 0.055;
    let speechHits = 0;
    let lastSpeech = 0;
    let recordStart = 0;
    vadTimer = setInterval(() => {
      const now = Date.now();
      if (now < armedAt) return;
      const rms = rmsFrom(analyser, buf);
      if (micMode === 'wake-wait') {
        if (rms >= speechThresh) {
          speechHits += 1;
          if (speechHits >= 4) { // ~200ms of speech
            micMode = 'wake-record';
            lastSpeech = now;
            recordStart = now;
          }
        } else {
          speechHits = 0;
        }
        if (now >= waitDeadline && micMode === 'wake-wait') {
          console.log('[wake] no speech in', timeoutSec, 's; closing mic');
          stopMic({ transcribe: false });
        }
      } else if (micMode === 'wake-record') {
        if (rms >= speechThresh) lastSpeech = now;
        if (now - lastSpeech >= 1500 || now - recordStart >= 30000) {
          stopMic({ transcribe: true, silentIfEmpty: true });
        }
      }
    }, 50);
  } catch (err) {
    micMode = 'off';
    finishMicTracks();
    addMessage('ai', `Microphone error: ${err.message}`);
  }
}
micBtn.onclick = async () => {
  if (micMode === 'wake-wait') {
    stopMic({ transcribe: false });
    return;
  }
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    stopMic({ transcribe: true, silentIfEmpty: micMode.startsWith('wake') });
    return;
  }
  await startManualMic();
};

cfgReady.then((cfg) => {
  providerSelect.value = cfg.provider;
  if (cfg.ollamaModels) hostBrainInfo = { ...hostBrainInfo, ...cfg.ollamaModels };
  if (cfg.totalMemGb) hostBrainInfo.totalMemGb = cfg.totalMemGb;
  if (cfg.providerSettings) aiSettings = { ...aiSettings, ...cfg.providerSettings };
  populateLocalAbliteratedModels(cfg.localAbliteratedCatalog || localAbliteratedList);
  populateOllamaCloudModels(cfg.ollamaCloudModels || ollamaCloudModelsList);
  if (window.companionAPI.listLocalAbliteratedModels) {
    window.companionAPI.listLocalAbliteratedModels().then((list) => { if (Array.isArray(list) && list.length) { populateLocalAbliteratedModels(list); renderAiPanel(); } }).catch(() => {});
  }
  renderAiPanel();
  if (window.companionAPI.listOllamaCloudModels) {
    window.companionAPI.listOllamaCloudModels().then((list) => { if (Array.isArray(list) && list.length) populateOllamaCloudModels(list); }).catch(() => {});
  }
  hotkeyLabel.textContent = `(${cfg.hotkey} · Mic: ${cfg.micHotkey || 'End'})`;
  if (!cfg.hasGeminiKey && !cfg.hasGrokKey && !cfg.hasOllamaCloudKey && cfg.provider !== 'ollama') {
    addMessage('ai', 'Add GEMINI_API_KEY or GROK_API_KEY in .env, then load a .vrm model via "Load VRM".');
  } else {
    addMessage('ai', 'Online and listening. Toggle Screen Vision or ask me to diagnose an issue.');
  }
});

// Auto-load the default avatar from ./avatars/ if present
cfgReady.then(async () => {
  let name = 'default';
  try { name = (await window.companionAPI.getAvatarModel?.()) || 'default'; } catch {}
  
  renderAvatarSeg();
  const p = await window.companionAPI.getDefaultVrm?.();
  if (p) loadVrm(p);
});

window.companionAPI.onToggle(() => promptInput.focus());
window.companionAPI.onMicToggle?.(() => micBtn.click());
window.companionAPI.onMicWake?.((opts) => startWakeListen(Number(opts?.timeoutSec) || 5));
window.companionAPI.onTestFollowup?.(async () => {
  const finished = await speak('Want me to do it?');
  if (finished) maybeStartFollowup('Want me to do it?');
});
window.companionAPI.onProviderChanged((p) => {
  if (p && typeof p === 'object') { aiSettings = { ...aiSettings, ...p }; renderAiPanel(); }
  else { aiSettings.provider = p; renderAiPanel(); }
});


// ---- Shared chat thread with the phone app ----
const sharedIds = new Set();
let sharedLoaded = false;
function providerLabel(p) {
  p = String(p || '');
  if (!p) return '';
  if (/ollama/i.test(p)) return 'Ollama (local)';
  if (/gemini/i.test(p)) return 'Gemini';
  if (/grok/i.test(p)) return 'Grok';
  return p;
}
function applySharedHistory(h) {
  if (!h || !Array.isArray(h.messages)) return;
  const ids = new Set(h.messages.map((m) => m.id));
  chatLog.querySelectorAll('[data-hid]').forEach((n) => { if (!ids.has(n.dataset.hid)) { n.mcpUiWrap?.remove(); n.remove(); sharedIds.delete(n.dataset.hid); } });
  for (const id of [...sharedIds]) if (!ids.has(id)) sharedIds.delete(id);
  let addedFromPhone = false;
  for (const m of h.messages) {
    if (sharedIds.has(m.id)) continue;
    sharedIds.add(m.id);
    const role = m.role === 'user' ? 'user' : 'ai';
    // a message this window just drew itself: tag it instead of drawing it twice
    const localTwin = [...chatLog.querySelectorAll('[data-local]')].find((n) => !n.dataset.hid && n.classList.contains(role) && (n.childNodes[0]?.textContent ?? n.textContent) === m.content || (n.mcpUiRaw !== undefined && n.mcpUiRaw === m.content));
    if (localTwin) { localTwin.dataset.hid = m.id; continue; }
    const by = role === 'ai' ? providerLabel(m.provider) : '';
    const el = addMessageEl(role, m.content, by ? by + (m.source === 'phone' ? ' · from phone' : '') : '');
    el.dataset.hid = m.id;
    if (role === 'user') {
      if (m.source === 'phone') {
        const tag = document.createElement('span');
        tag.className = 'msg-by';
        tag.textContent = 'from phone';
        el.appendChild(tag);
      }
      if (Array.isArray(m.attachments) && m.attachments.length) {
        const att = document.createElement('span');
        att.className = 'msg-attach';
        att.textContent = m.attachments.map((a) => '📎 ' + a).join('\n');
        el.appendChild(att);
      }
    }
    if (m.source === 'phone') addedFromPhone = true;
  }
  if (!sending) {
    const ctx = h.messages.filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && !m.content.startsWith('[Tool Output]'));
    history.length = 0;
    for (const m of ctx.slice(-20)) history.push({ role: m.role, content: m.content });
    while (history.length && history[0].role !== 'user') history.shift();
  }
  if (addedFromPhone || !sharedLoaded) chatLog.scrollTop = chatLog.scrollHeight;
  sharedLoaded = true;
}
if (window.companionAPI.getChatHistory) {
  window.companionAPI.getChatHistory().then(applySharedHistory).catch(() => {});
  window.companionAPI.onChatHistoryChanged?.((h) => applySharedHistory(h));
}


// ---- Avatar loader (Nessie default.vrm) ----
let avatarModel = 'default';
let avatarLook = 'nessie';
let avatarLoadSeq = 0;
function applyAvatarLighting() {
  if (cfg.avatarStyle === 'holo') return;
  rimLight.color.set(0x67e8f9);
}
function renderAvatarSeg() {
  document.querySelectorAll('#avatar-seg button').forEach((b) => b.classList.toggle('on', b.dataset.avatar === avatarModel));
}
async function switchAvatar(name, silentLoad = true) {
  name = 'default';
  avatarModel = name;
  avatarLook = 'nessie';
  renderAvatarSeg();
  const seq = ++avatarLoadSeq;
  try {
    const p = await window.companionAPI.getAvatarPath(name);
    if (seq !== avatarLoadSeq) return;
    if (p) await loadVrm(p, { silent: silentLoad });
    else console.warn('[avatar] missing vrm for', name);
  } catch (e) { console.warn('[avatar] switch failed', e && e.message); }
}
document.querySelectorAll('#avatar-seg button').forEach((b) => {
  b.addEventListener('click', () => { window.companionAPI.setAvatarModel(b.dataset.avatar); switchAvatar(b.dataset.avatar); });
});
window.companionAPI.onAvatarChanged?.((name) => { if (name !== avatarModel) switchAvatar(name); });
window.companionAPI.getAvatarModel?.().then(() => { avatarModel = 'default'; renderAvatarSeg(); });
window.__avatarDebug = () => ({ model: avatarModel, frames: life.frames, mode: life.mode, gesture: life.idle.name, hidden: document.hidden });


// ---- MCP-UI actions from interactive cards ----
async function mcpUiSendPrompt(prompt) {
  for (let i = 0; i < 100 && sending; i++) await new Promise((r) => setTimeout(r, 150));
  if (sending) { mcpUiToast('Nessie is busy, try again in a moment.'); return { ok: false, error: 'busy' }; }
  promptInput.value = prompt;
  await handleSend();
  return { ok: true };
}
async function mcpUiRunTool(toolName, params) {
  if (toolName === 'rea_run') { mcpUiToast('That tool is not available from MCP-UI cards.'); return { ok: false, error: 'unavailable' }; }
  const isBash = toolName === 'run_bash';
  const toolCall = isBash
    ? { name: 'run_bash', command: String(params.command || ''), confirmed: false }
    : { name: toolName, command: toolName, args: params || {} };
  const out = await runToolCall(toolCall, '');
  const el = addMessage('ai', out.denied ? `Denied: ${out.label}` : `MCP-UI tool: ${toolName}\n${String(out.text || '').slice(0, 1500)}`);
  if (out.mcpUiResources && out.mcpUiResources.length) addMessage('ai', out.mcpUiResources.map((r) => `[[MCP_UI]]${JSON.stringify({ type: 'resource', resource: r })}[[/MCP_UI]]`).join('\n'));
  return out;
}
setMcpUiHandlers({ prompt: mcpUiSendPrompt, tool: mcpUiRunTool });

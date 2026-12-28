// ---- Avatar life: lip-sync, blink, idle motion, lite-holo look (yellow-top build) ----
import * as THREE from '../../node_modules/three/build/three.module.js';

export const life = {
  analyser: null,
  freq: null,
  time: null,
  level: 0,          // 0..1 speech loudness (smoothed)
  pulse: 0,          // word-boundary pulse for browser TTS fallback
  mouth: 0,
  nextBlink: 1.5,
  blinkT: -1,
  doubleBlink: false,
  look: { y: 0, x: 0, ty: 0, tx: 0, next: 2 },
  weight: { v: 0, t: 0, next: 6 },
  gesture: 0,
  mode: 'idle',      // idle | thinking | talking
  think: 0,
  talk: 0,
  idle: { name: 'rest', t: 0, dur: 0, next: 3.5, side: 1 },
  tilt: { v: 0, t: 0, next: 4 },
  frames: 0,
};

export function setLifeMode(m) {
  life.mode = (m === 'thinking' || m === 'talking') ? m : 'idle';
}
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const env = (p, a = 0.22, b = 0.75) => ease(p / a) * (1 - ease((p - b) / (1 - b)));
const IDLE_GESTURES = [['hips', 4.5], ['wave', 3.2], ['stretch', 4.0], ['fidget', 3.6], ['hips', 4.0], ['hair', 3.6]];

const n1 = (t, s) => Math.sin(t * 1.0 + s) * 0.6 + Math.sin(t * 2.3 + s * 1.7) * 0.3 + Math.sin(t * 4.1 + s * 2.9) * 0.1;

export function attachAnalyser(ctx, node) {
  const a = ctx.createAnalyser();
  a.fftSize = 1024;
  a.smoothingTimeConstant = 0.2;
  node.connect(a);
  life.analyser = a;
  life.freq = new Uint8Array(a.frequencyBinCount);
  life.time = new Float32Array(a.fftSize);
  return a;
}
export function detachAnalyser() { life.analyser = null; }

function speechTargets(isSpeaking, t, sampleRate) {
  let level = 0, hi = 0.3;
  if (life.analyser) {
    life.analyser.getFloatTimeDomainData(life.time);
    let s = 0; for (let i = 0; i < life.time.length; i++) s += life.time[i] * life.time[i];
    const rms = Math.sqrt(s / life.time.length);
    level = Math.min(1, Math.max(0, (rms - 0.015) * 4.5));
    life.analyser.getByteFrequencyData(life.freq);
    const bin = (hz) => Math.min(life.freq.length - 1, Math.round(hz / (sampleRate / 2) * life.freq.length));
    let lo = 0, h = 0;
    for (let i = bin(150); i < bin(900); i++) lo += life.freq[i];
    for (let i = bin(1800); i < bin(4500); i++) h += life.freq[i];
    hi = h / (lo + h + 1e-3);
  } else if (isSpeaking) {
    // Browser speechSynthesis gives no audio stream: fake a syllable envelope from word boundaries.
    life.pulse *= 0.9;
    level = Math.min(1, 0.25 + life.pulse * 0.6) * (0.55 + 0.45 * Math.abs(Math.sin(t * 11.0)));
  }
  return { level, hi };
}

export function updateLife(vrm, dt, t, isSpeaking, sampleRate = 48000, sign = 1) {
  life.frames++;
  const em = vrm.expressionManager;
  const hm = vrm.humanoid;
  // ---------- lip-sync
  const { level, hi } = speechTargets(isSpeaking, t, sampleRate);
  const k = level > life.mouth ? 0.55 : 0.22;
  life.mouth += (level - life.mouth) * k;
  life.level += (level - life.level) * 0.08;
  const m = life.mouth;
  if (em) {
    em.setValue('aa', Math.min(0.85, m * (1.0 - hi * 0.6)));
    em.setValue('ih', Math.min(1, m * hi * 0.55));
    em.setValue('ou', Math.min(1, m * Math.max(0, 0.35 - hi) * 0.8));
    em.setValue('relaxed', 0);
  }
  // ---------- blink (regular, every ~2-5 s, occasional double blink)
  life.nextBlink -= dt;
  if (life.blinkT < 0 && life.nextBlink <= 0) { life.blinkT = 0; }
  let blink = 0;
  if (life.blinkT >= 0) {
    life.blinkT += dt;
    const d = 0.18;
    blink = Math.sin(Math.min(1, life.blinkT / d) * Math.PI);
    if (life.blinkT >= d) {
      life.blinkT = -1;
      if (!life.doubleBlink && Math.random() < 0.18) { life.doubleBlink = true; life.nextBlink = 0.12; }
      else { life.doubleBlink = false; life.nextBlink = 2.0 + Math.random() * 3.2; }
    }
  }
  em?.setValue('blink', blink);
  // ---------- idle body
  if (!hm) return;
  const B = (n) => hm.getNormalizedBoneNode(n);
  const mode = isSpeaking ? 'talking' : life.mode;
  life.think += ((mode === 'thinking' ? 1 : 0) - life.think) * Math.min(1, dt * 2.5);
  life.talk += ((mode === 'talking' ? 1 : 0) - life.talk) * Math.min(1, dt * 3.0);
  const th = life.think, tk = life.talk;
  const breath = Math.sin(t * 1.45);

  life.look.next -= dt;
  if (life.look.next <= 0) {
    life.look.ty = (Math.random() - 0.5) * 0.55;
    life.look.tx = (Math.random() - 0.5) * 0.2;
    life.look.next = 2.2 + Math.random() * 3.8;
  }
  life.look.y += (life.look.ty - life.look.y) * Math.min(1, dt * 2.2);
  life.look.x += (life.look.tx - life.look.x) * Math.min(1, dt * 2.2);
  life.tilt.next -= dt;
  if (life.tilt.next <= 0) { life.tilt.t = (Math.random() - 0.5) * 0.26; life.tilt.next = 3.5 + Math.random() * 4; }
  life.tilt.v += (life.tilt.t - life.tilt.v) * Math.min(1, dt * 1.6);
  life.weight.next -= dt;
  if (life.weight.next <= 0) { life.weight.t = (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.4); life.weight.next = 4.5 + Math.random() * 5; }
  life.weight.v += (life.weight.t - life.weight.v) * Math.min(1, dt * 0.8);

  // idle gesture scheduler (hands on hips, wave, stretch, fidget, brush hair)
  const G = life.idle;
  const isChee = ensureStaff(vrm);
  const S = staffState;
  if (isChee) {
    if (S.name === 'planted' && S.dur === 0) {
      S.next -= dt;
      if (S.next <= 0) { const pk = STAFF_CYCLE[S.idx % STAFF_CYCLE.length]; S.idx++; S.name = pk[0]; S.dur = pk[1]; S.t = 0; }
    } else if (S.dur > 0) {
      S.t += dt;
      if (S.t >= S.dur) { S.name = 'planted'; S.dur = 0; S.t = 0; S.next = 2.5 + Math.random() * 2.5; }
    }
  }
  if (mode === 'idle' && !isChee) {
    if (G.name === 'rest') {
      G.next -= dt;
      if (G.next <= 0) {
        const pick = IDLE_GESTURES[Math.floor(Math.random() * IDLE_GESTURES.length)];
        G.name = pick[0]; G.dur = pick[1]; G.t = 0; G.side = Math.random() < 0.5 ? 1 : -1;
      }
    } else {
      G.t += dt;
      if (G.t >= G.dur) { G.name = 'rest'; G.next = 3 + Math.random() * 4; }
    }
  } else if (G.name !== 'rest') { G.t += dt * 2; if (G.t >= G.dur) { G.name = 'rest'; G.next = 3; } }
  const gp = G.dur > 0 ? Math.min(1, G.t / G.dur) : 0;
  const ge = G.name === 'rest' ? 0 : env(gp) * (mode === 'idle' ? 1 : 0);

  const talk = Math.max(life.level, tk * 0.35);
  const hips = B('hips');
  if (hips) {
    hips.rotation.z = 0.045 * life.weight.v + 0.01 * Math.sin(t * 0.6);
    hips.rotation.y = 0.06 * Math.sin(t * 0.31) + 0.03 * life.weight.v;
  }
  const spine = B('spine'); if (spine) { spine.rotation.x = 0.022 * breath; spine.rotation.z = -0.03 * life.weight.v; }
  const chest = B('chest'); if (chest) { chest.rotation.x = 0.035 * breath - 0.03 * th; chest.rotation.y = 0.03 * Math.sin(t * 0.4); }
  const uc = B('upperChest'); if (uc) uc.rotation.x = 0.025 * breath;
  const neck = B('neck'); if (neck) { neck.rotation.y = life.look.y * 0.4; neck.rotation.x = life.look.x * 0.4; }
  const head = B('head');
  if (head) {
    head.rotation.y = life.look.y * 0.7 * (1 - th) + 0.04 * n1(t * 0.5, 1) + th * (0.28 + 0.05 * Math.sin(t * 0.9)) + tk * 0.06 * Math.sin(t * 1.7);
    head.rotation.x = life.look.x * 0.7 + 0.025 * n1(t * 0.4, 2) + talk * 0.06 * Math.sin(t * 5.5) - th * 0.16 + tk * 0.03 * Math.sin(t * 2.3);
    head.rotation.z = life.tilt.v + 0.03 * n1(t * 0.3, 3) + 0.035 * life.weight.v + th * 0.16 + (G.name === 'hair' ? 0.08 * ge * G.side : 0);
  }
  for (const side of ['left', 'right']) {
    const s = side === 'left' ? 1 : -1;
    const active = (G.side === -s) ? 1 : 0;
    const sh = B(side + 'Shoulder'); if (sh) sh.rotation.z = sign * s * (0.035 * breath + 0.05 * (G.name === 'stretch' ? ge : 0));
    const ua = B(side + 'UpperArm');
    const la = B(side + 'LowerArm');
    const hand = B(side + 'Hand');
    const gest = side === 'right' ? talk : talk * 0.5;
    let uz = sign * s * (1.22 - 0.05 * breath - 0.12 * gest * (0.6 + 0.4 * Math.sin(t * 2.1)));
    let ux = sign * (0.05 * Math.sin(t * 0.5 + s) + 0.22 * gest);
    let uy = 0;
    let ly = s * -(0.25 + 0.55 * gest * (0.7 + 0.3 * Math.sin(t * 3.0 + s)));
    let lz = sign * s * 0.12;
    let hz = sign * s * (0.08 + 0.05 * Math.sin(t * 0.9 + s));

    if (G.name === 'hips') {
      uz += sign * s * 0.02 * ge; ux += sign * -0.35 * ge; ly += s * -0.95 * ge; lz += sign * s * 0.1 * ge;
    } else if (G.name === 'wave' && active) {
      uz += sign * s * -0.55 * ge; ux += sign * -0.25 * ge; ly += s * -1.25 * ge + s * -0.28 * ge * Math.sin(t * 9.0); lz += sign * s * -0.9 * ge;
    } else if (G.name === 'stretch') {
      ux += sign * -0.55 * ge; ly += s * 0.15 * ge; uz += sign * s * -0.08 * ge;
    } else if (G.name === 'fidget') {
      ly += s * -0.25 * ge * (0.5 + 0.5 * Math.sin(t * 4.0 + s)); hz += sign * s * 0.25 * ge * Math.sin(t * 5.0 + s * 2); ux += sign * -0.12 * ge;
    } else if (G.name === 'hair' && active) {
      uz += sign * s * -1.25 * ge; ux += sign * -0.55 * ge; ly += s * -1.9 * ge; uy += s * -0.3 * ge;
    }
    // thinking: right hand up to the chin, left arm folded across
    if (th > 0.001) {
      if (side === 'right') { uz += sign * s * -1.05 * th; ux += sign * -0.6 * th; ly += s * -2.0 * th; uy += s * -0.25 * th; }
      else { uz += sign * s * 0.1 * th; ux += sign * -0.55 * th; ly += s * -1.55 * th; }
    }
    // talking: conversational hand movement
    if (tk > 0.001) {
      const ph = side === 'right' ? 0 : 1.9;
      ux += sign * -0.28 * tk * (0.55 + 0.45 * Math.sin(t * 1.6 + ph));
      ly += s * -0.45 * tk * (0.5 + 0.5 * Math.sin(t * 2.2 + ph));
      uz += sign * s * -0.12 * tk * (0.5 + 0.5 * Math.sin(t * 1.3 + ph));
      hz += sign * s * 0.12 * tk * Math.sin(t * 3.1 + ph);
    }
    if (isChee) {
      const P = staffArmPose(side, S, t, th, tk);
      const w = P.w;
      uz = uz * (1 - w) + sign * P.uz * w;
      ux = ux * (1 - w) + sign * P.ux * w;
      uy = uy * (1 - w) + P.uy * w;
      ly = ly * (1 - w) + P.ly * w;
      lz = lz * (1 - w) + sign * P.lz * w;
    }
    if (ua) { ua.rotation.z = uz; ua.rotation.x = ux; ua.rotation.y = uy; }
    if (la) { la.rotation.y = ly; la.rotation.z = lz; }
    if (hand) hand.rotation.z = hz;
  }
  applyGripFingers(vrm, isChee);
  if (isChee && staffState.group) placeStaff(vrm, S, t, dt);
}


// ---------- Optional accessory prop helper
export function isCustomPropVrm() {
  return false;
}
function makeStaff() {
  const g = new THREE.Group();
  g.name = 'nessie-prop';
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a13a, metalness: 0.85, roughness: 0.32 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0xb8792a, metalness: 0.8, roughness: 0.38 });
  const grip = new THREE.MeshStandardMaterial({ color: 0xa8261c, metalness: 0.25, roughness: 0.6 });
  const L = 1.5, R = 0.013;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 14), gold);
  g.add(shaft);
  for (const y of [-0.2, 0.2]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.35, R * 1.35, 0.07, 14), grip);
    band.position.y = y; g.add(band);
  }
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.25, R * 1.25, 0.16, 14), grip);
  g.add(mid);
  for (const y of [-L / 2, L / 2]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.7, 14, 10), bronze);
    cap.position.y = y; g.add(cap);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.3, R * 1.3, 0.035, 14), grip);
    ring.position.y = y * 0.93; g.add(ring);
  }
  g.traverse((o) => { o.frustumCulled = false; });
  return g;
}
function ensureStaff(vrm) {
  const want = isCustomPropVrm(vrm);
  if (staffState.vrm !== vrm) {
    if (staffState.group && staffState.group.parent) staffState.group.parent.remove(staffState.group);
    staffState.group = null;
    staffState.vrm = vrm;
    staffState.name = 'planted'; staffState.t = 0; staffState.next = 2.5; staffState.idx = 0; staffState.blend = 0;
  }
  if (want && !staffState.group) {
    const hand = vrm.humanoid?.getNormalizedBoneNode('rightHand');
    if (hand) { staffState.group = makeStaff(); hand.add(staffState.group); }
  }
  if (staffState.group) staffState.group.visible = want;
  return want;
}
const _hq = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _dq = new THREE.Quaternion();
const _dir = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _grip = new THREE.Vector3();
const GRIP_CENTER = new THREE.Vector3(0.045, 0.021, 0); // centre of the closed finger curl, right-hand local
const _gripQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1));
function orientStaff(vrm, hand, dirWorld, gripWorld, spin) {
  const st = staffState.group;
  // staff fixed in the palm: shaft along hand local Z (across the curled fingers), through the grip centre
  st.position.copy(GRIP_CENTER);
  st.quaternion.copy(_gripQ);
  if (spin) st.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spin));
}
// turn the right wrist so the gripped shaft points along dirWorld; the palm (+Y) faces palmHint as far as possible
const _wq = new THREE.Quaternion(), _pqq = new THREE.Quaternion();
function aimGripHand(vrm, dirWorld, palmHint) {
  const hand = vrm.humanoid.getNormalizedBoneNode('rightHand');
  if (!hand) return;
  hand.updateWorldMatrix(true, false);
  const D = dirWorld.clone().normalize();
  const Z = D.clone();
  const P = palmHint.clone().addScaledVector(Z, -palmHint.dot(Z));
  if (P.lengthSq() < 1e-6) P.set(0, 1, 0).addScaledVector(Z, -Z.y);
  P.normalize();
  const X = new THREE.Vector3().crossVectors(P, Z).normalize();
  const Y = new THREE.Vector3().crossVectors(Z, X).normalize();
  _wq.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  hand.parent.getWorldQuaternion(_pqq);
  hand.quaternion.copy(_pqq.invert().multiply(_wq));
  hand.updateWorldMatrix(true, true);
}

// ---------- lite hologram: keep her real MToon colours, add a cyan rim glow and faint scanlines
const LOOKS = {
  nessie: { rim: [0.35, 0.85, 1.0], scan: [0.10, 0.45, 0.60], scanAmt: 1.0 },
};
export function applyLiteHolo(vrm, uTime, uLevel, look = 'nessie') {
  const LK = LOOKS[look] || LOOKS.nessie;
  vrm.scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || m.userData.liteHolo) continue;
      m.userData.liteHolo = true;
      if (m.parametricRimColorFactor) {
        m.parametricRimColorFactor.setRGB(LK.rim[0], LK.rim[1], LK.rim[2]);
        m.parametricRimFresnelPowerFactor = 3.2;
        m.parametricRimLiftFactor = 0.02;
        if ('rimLightingMixFactor' in m) m.rimLightingMixFactor = 1.0;
      }
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (shader, r) => {
        if (prev) prev.call(m, shader, r);
        shader.uniforms.uHoloTime = uTime;
        shader.uniforms.uHoloLevel = uLevel;
        const inject = `
  {
    float hs = 0.5 + 0.5 * sin(gl_FragCoord.y * 1.35 - uHoloTime * 6.0);
    float band = smoothstep(0.985, 1.0, sin(gl_FragCoord.y * 0.018 - uHoloTime * 1.7));
    gl_FragColor.rgb *= 1.0 - 0.045 * hs * ${LK.scanAmt.toFixed(2)};
    gl_FragColor.rgb += vec3(${LK.scan[0].toFixed(2)}, ${LK.scan[1].toFixed(2)}, ${LK.scan[2].toFixed(2)}) * (0.06 * band + 0.04 * uHoloLevel) * ${LK.scanAmt.toFixed(2)};
  }
`;
        if (shader.fragmentShader.includes('uHoloTime')) return;
        const idx = shader.fragmentShader.lastIndexOf('}');
        shader.fragmentShader = 'uniform float uHoloTime;\nuniform float uHoloLevel;\n' +
          shader.fragmentShader.slice(0, idx) + inject + shader.fragmentShader.slice(idx);
      };
      const prevKey = m.customProgramCacheKey?.bind(m);
      m.customProgramCacheKey = () => (prevKey ? prevKey() : '') + '|liteholo|' + look;
      m.needsUpdate = true;
    }
  });
}

// Staff stance arm poses. Values are for sign = 1 (VRM 0.x); uz/ux/lz are multiplied by sign.
// uz: left +, right - lowers the arm from T-pose (1.22 = relaxed down, smaller = raised outward).
// ux: negative swings the arm backward, positive swings it forward.
// ly: left -, right + bends the elbow (magnitude = bend amount).
function staffWeights(S) {
  const envS = S.dur > 0 ? env(Math.min(1, S.t / S.dur), 0.18, 0.82) : 0;
  return { planted: S.dur > 0 ? 1 - envS : 1, active: envS, name: S.dur > 0 ? S.name : 'planted' };
}
function staffArmPose(side, S, t, th, tk) {
  const W = staffWeights(S);
  const left = side === 'left';
  const sw = Math.sin(t * 1.3);
  // planted: right hand holds vertical staff beside right thigh, left arm relaxed
  let pose = left
    ? { uz: 1.24 - 0.03 * Math.sin(t * 1.45), ux: 0.04 * sw, uy: 0, ly: -0.22, lz: 0.08 }
    : { uz: -1.2, ux: 0.1, uy: 0, ly: 0.28, lz: -0.06 };
  const n = W.name, a = W.active;
  const mix = (p, q, k) => { const o = {}; for (const key of ['uz', 'ux', 'uy', 'ly', 'lz']) o[key] = p[key] * (1 - k) + q[key] * k; return o; };
  if (a > 0 && n !== 'planted') {
    let q;
    if (n === 'guard') {
      q = left
        ? { uz: 1.02, ux: 0.66, uy: 0, ly: -1.2, lz: 0.1 }
        : { uz: -1.0, ux: 0.6, uy: 0, ly: 1.3, lz: -0.1 };
    } else if (n === 'shoulder') {
      q = left
        ? { uz: 1.24, ux: 0.02 * sw, uy: 0, ly: -0.22, lz: 0.08 }
        : { uz: -0.3, ux: 0.3, uy: -0.8, ly: 2.2, lz: -0.2 };
    } else { // spin
      q = left
        ? { uz: 1.22, ux: 0.05 * sw, uy: 0, ly: -0.25, lz: 0.08 }
        : { uz: -0.95, ux: 0.62, uy: 0, ly: 1.2, lz: -0.05 };
    }
    pose = mix(pose, q, a);
  }
  // thinking / talking with staff: keep planted/guard arms, small motion only
  pose.w = 1;
  return pose;
}
function placeStaff(vrm, S, t, dt) {
  const hand = vrm.humanoid.getNormalizedBoneNode('rightHand');
  if (!hand) return;
  const W = staffWeights(S);
  const n = W.name, a = W.active;
  vrm.scene.updateMatrixWorld(true);
  const hp = new THREE.Vector3();
  hand.getWorldPosition(hp);
  // scene may be rotated (VRM0 faces +Z after the loader's PI turn): build directions in scene space
  const sceneQ = new THREE.Quaternion();
  vrm.scene.getWorldQuaternion(sceneQ);
  const toWorld = (x, y, z) => new THREE.Vector3(x, y, z); // directions given in world space (character faces +Z)
  let dir = toWorld(0, 1, 0);
  let spin = 0;
  const grip = hp.clone();
  if (a > 0 && n === 'guard') {
    const d = toWorld(0.86, 0.42, 0.28).normalize();
    dir = dir.clone().lerp(d, a).normalize();
  } else if (a > 0 && n === 'shoulder') {
    const d = toWorld(-0.5, 0.7, -0.5).normalize();
    dir = dir.clone().lerp(d, a).normalize();
  } else if (a > 0 && n === 'spin') {
    const ph = Math.min(1, S.t / S.dur);
    const d = toWorld(-0.18, 0.9, 0.4).normalize();
    dir = dir.clone().lerp(d, a).normalize();
    spin = ease(ph) * Math.PI * 4;
  }
  // palm faces: planted -> inward/back, guard & spin -> up/back, shoulder -> inward
  let palm = toWorld(0.3, 0.2, -1);
  if (a > 0 && (n === 'guard' || n === 'spin')) palm = toWorld(0, 0.6, -1).normalize();
  if (a > 0 && n === 'shoulder') palm = toWorld(1, 0, -0.2).normalize();
  aimGripHand(vrm, dir, palm);
  orientStaff(vrm, hand, dir, grip, spin);
  staffState.group.visible = true;
}
export function getStaffDebug() {
  return JSON.stringify({ name: staffState.name, t: +staffState.t.toFixed(2), dur: staffState.dur, has: !!staffState.group, visible: staffState.group?.visible ?? null });
}

// ---------- grip: relax hand fingers for Nessie
const GRIP_FINGERS = ['Index', 'Middle', 'Ring', 'Little'];
const gripFingerState = { curled: false, vrm: null };
function applyGripFingers(vrm, isChee) {
  const hm = vrm.humanoid;
  if (!hm) return;
  if (isChee) {
    for (const f of GRIP_FINGERS) {
      const p = hm.getNormalizedBoneNode('right' + f + 'Proximal'); if (p) { p.rotation.z = 1.15; p.rotation.y = 0; p.rotation.x = 0; }
      const i = hm.getNormalizedBoneNode('right' + f + 'Intermediate'); if (i) { i.rotation.z = 1.25; }
      const d = hm.getNormalizedBoneNode('right' + f + 'Distal'); if (d) { d.rotation.z = 0.8; }
    }
    const tm = hm.getNormalizedBoneNode('rightThumbMetacarpal') || hm.getNormalizedBoneNode('rightThumbProximal');
    if (tm) { tm.rotation.x = 0.8; tm.rotation.y = 0; tm.rotation.z = 0; }
    gripFingerState.curled = true;
    gripFingerState.vrm = vrm;
  } else if (gripFingerState.curled && gripFingerState.vrm === vrm) {
    for (const f of GRIP_FINGERS) {
      for (const j of ['Proximal', 'Intermediate', 'Distal']) {
        const b = hm.getNormalizedBoneNode('right' + f + j); if (b) { b.rotation.z = 0; }
      }
    }
    const tm = hm.getNormalizedBoneNode('rightThumbMetacarpal') || hm.getNormalizedBoneNode('rightThumbProximal');
    if (tm) tm.rotation.x = 0;
    gripFingerState.curled = false;
  }
}

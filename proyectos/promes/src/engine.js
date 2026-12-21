// Motor: materiales toon, contornos, primitivas, personajes y utilidades.
import * as THREE from 'three';
export { THREE };

export const W = 1080, H = 1920, FPS = 30;

// ---------- utilidades ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const ease = (t) => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const lv = (a, b, t) => new THREE.Vector3().lerpVectors(a, b, t);
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- materiales ----------
const grad = (() => {
  const t = new THREE.DataTexture(new Uint8Array([70, 150, 215, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.map && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...opts });
  if (!opts.map) matCache.set(key, m);
  return m;
}
export function flat(color, opts = {}) { return new THREE.MeshBasicMaterial({ color, ...opts }); }

const INK = 0x0d0b10;
const outlineMats = new Map();
function outlineMat(th) {
  if (outlineMats.has(th)) return outlineMats.get(th);
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>',
      `vec3 transformed = vec3(position) + normalize(normal) * ${th.toFixed(4)};`);
  };
  outlineMats.set(th, m); return m;
}
// añade contorno empujando vértices por la normal (sirve para cápsulas/esferas)
export function ink(mesh, th = 0.012) {
  const o = new THREE.Mesh(mesh.geometry, outlineMat(th));
  o.raycast = () => {};
  mesh.add(o); return mesh;
}
// ---------- primitivas ----------
export function box(w, h, d, color, x = 0, y = 0, z = 0, parent, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || mat(color, o.mopts));
  m.position.set(x, y, z);
  if (o.ink !== false) {
    const t = o.th ?? Math.min(0.03, Math.max(0.008, Math.min(w, h, d) * 0.04));
    const ol = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * t, h + 2 * t, d + 2 * t), outlineMat(0));
    m.add(ol);
  }
  if (parent) parent.add(m);
  return m;
}
export function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, parent, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 16), o.mat || mat(color));
  m.position.set(x, y, z);
  if (o.ink !== false) ink(m, o.th ?? Math.max(0.006, Math.min(0.03, rb * 0.12)));
  if (parent) parent.add(m);
  return m;
}
export function sph(r, color, x = 0, y = 0, z = 0, parent, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 20, o.seg2 || 14), o.mat || mat(color));
  m.position.set(x, y, z);
  if (o.ink !== false) ink(m, o.th ?? Math.max(0.006, r * 0.08));
  if (parent) parent.add(m);
  return m;
}
export function cap(r, len, color, parent, o = {}) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), o.mat || mat(color));
  if (o.ink !== false) ink(m, o.th ?? 0.011);
  if (parent) parent.add(m);
  return m;
}
export function plane(w, h, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z); if (parent) parent.add(m); return m;
}

// ---------- texturas de canvas ----------
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  t.userData.canvas = c; t.userData.ctx = g;
  return t;
}
export const glowTex = canvasTex(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  r.addColorStop(0.45, 'rgba(255,255,255,0.22)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
export function glow(color, size, x, y, z, parent, op = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op }));
  s.scale.set(size, size, 1); s.position.set(x, y, z); if (parent) parent.add(s); return s;
}
export const shadowTex = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,0.55)'); r.addColorStop(0.6, 'rgba(0,0,0,0.3)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
export function blob(size, parent, op = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: op }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.01; if (parent) parent.add(m); return m;
}
export function textTex(text, o = {}) {
  const w = o.w || 1024, h = o.h || 256;
  return canvasTex(w, h, (g) => {
    g.fillStyle = o.bg || '#111'; g.fillRect(0, 0, w, h);
    g.fillStyle = o.fg || '#fff';
    g.font = `${o.weight || 900} ${o.size || 150}px Inter`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + (o.dy || 8));
  });
}

// ---------- cielo ----------
export function skyDome(top, bottom, parent, r = 900) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, bot: { value: new THREE.Color(bottom) } },
    vertexShader: `varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float t = smoothstep(-0.05, 0.55, vp.y); gl_FragColor = vec4(mix(bot, top, t),1.);
#include <colorspace_fragment>
}`
  }));
  m.renderOrder = -10; if (parent) parent.add(m); return m;
}

// ---------- caras ----------
const faceCache = new Map();
export function faceTex(expr = 'neutral', o = {}) {
  const key = expr + JSON.stringify(o);
  if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const ink = '#1a1012';
    const ey = 112, ex = 52;
    // barba
    if (o.beard) {
      g.fillStyle = 'rgba(20,12,10,0.55)';
      g.beginPath(); g.moveTo(40, 150); g.quadraticCurveTo(128, 270, 216, 150); g.quadraticCurveTo(200, 215, 128, 222); g.quadraticCurveTo(56, 215, 40, 150); g.fill();
      g.fillStyle = 'rgba(20,12,10,0.6)'; g.fillRect(100, 170, 56, 9);
    }
    // cejas
    g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = 11;
    const browTilt = { angry: 10, sad: -10, serious: 6, shout: 4 }[expr] || 0;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(128 + s * (ex - 24), ey - 30 + browTilt); g.lineTo(128 + s * (ex + 24), ey - 32 - browTilt * 0.4); g.stroke();
    }
    // ojos
    const closed = expr === 'blink';
    for (const s of [-1, 1]) {
      const cx = 128 + s * ex;
      if (closed) { g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 15, ey); g.lineTo(cx + 15, ey); g.stroke(); continue; }
      g.fillStyle = '#f4efe8'; g.beginPath(); g.ellipse(cx, ey, 17, expr === 'sad' ? 10 : 13, 0, 0, 7); g.fill();
      g.fillStyle = '#20140f'; g.beginPath(); g.ellipse(cx + (o.look || 0) * 5, ey + (expr === 'sad' ? 3 : 1), 9, 10, 0, 0, 7); g.fill();
      g.lineWidth = 4; g.strokeStyle = ink; g.beginPath(); g.ellipse(cx, ey, 17, expr === 'sad' ? 10 : 13, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    }
    // nariz
    g.strokeStyle = 'rgba(40,20,15,0.7)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(122, 128); g.quadraticCurveTo(116, 152, 128, 156); g.quadraticCurveTo(138, 156, 140, 150); g.stroke();
    // boca
    g.strokeStyle = ink; g.lineWidth = 8; g.fillStyle = '#4a1a1a';
    g.beginPath();
    if (expr === 'smile') { g.moveTo(98, 184); g.quadraticCurveTo(128, 208, 158, 184); g.stroke(); }
    else if (expr === 'shout') { g.ellipse(128, 192, 24, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(110, 172, 36, 7); }
    else if (expr === 'sad') { g.moveTo(104, 196); g.quadraticCurveTo(128, 182, 152, 196); g.stroke(); }
    else if (expr === 'talk') { g.ellipse(128, 190, 16, 9, 0, 0, 7); g.fill(); g.stroke(); }
    else { g.moveTo(106, 189); g.lineTo(150, 189); g.stroke(); }
  });
  faceCache.set(key, t); return t;
}

// ---------- personaje ----------
const SKINS = { promes: 0x7a4b30, tan: 0xc79270, light: 0xe5b896, dark: 0x5a3622 };
export class Person {
  constructor(o = {}) {
    this.o = o;
    const s = o.scale || 1;
    const skin = o.skin ?? SKINS.promes;
    this.root = new THREE.Group(); this.root.scale.setScalar(s);
    const R = this.root;
    this.hips = new THREE.Group(); this.hips.position.y = 0.95; R.add(this.hips);
    this.kit = { shirt: o.shirt ?? 0xffffff, shorts: o.shorts ?? 0xffffff, socks: o.socks ?? 0xffffff, sleeve: o.sleeve };
    this.mShirt = new THREE.MeshToonMaterial({ color: this.kit.shirt, gradientMap: grad });
    this.mShorts = new THREE.MeshToonMaterial({ color: this.kit.shorts, gradientMap: grad });
    this.mSocks = new THREE.MeshToonMaterial({ color: this.kit.socks, gradientMap: grad });
    this.mSleeve = o.longSleeve ? this.mShirt : mat(skin);
    if (o.stripe !== undefined) this.setStripe(o.stripe);
    const mSkin = mat(skin), mBoot = mat(o.boot ?? 0x1b1b1f);
    // pelvis / pantalón
    const pelvis = cap(0.17, 0.1, 0, this.hips, { mat: this.mShorts }); pelvis.scale.set(1.15, 1, 0.82); pelvis.position.y = 0.02;
    // torso
    this.spine = new THREE.Group(); this.spine.position.y = 0.08; this.hips.add(this.spine);
    const torso = cap(0.19, 0.3, 0, this.spine, { mat: this.mShirt }); torso.scale.set(1.2, 1, 0.78); torso.position.y = 0.27;
    if (o.robe) { const rb = cyl(0.24, 0.36, 0.95, 0x141418, 0, -0.08, 0, this.spine); }
    if (o.jabot) { box(0.1, 0.12, 0.03, 0xf4f4f4, 0, 0.47, 0.155, this.spine, { th: 0.006 }); }
    if (o.tie) { box(0.05, 0.25, 0.02, o.tie, 0, 0.35, 0.155, this.spine, { th: 0.005 }); }
    this.torso = torso;
    // cuello y cabeza
    this.neck = new THREE.Group(); this.neck.position.y = 0.55; this.spine.add(this.neck);
    cyl(0.065, 0.075, 0.12, 0, 0, 0.03, 0, this.neck, { mat: mSkin });
    this.head = new THREE.Group(); this.head.position.y = 0.2; this.neck.add(this.head);
    const hd = sph(0.15, 0, 0, 0, 0, this.head, { mat: mSkin, th: 0.01, seg: 28, seg2: 20 }); hd.scale.set(0.9, 1.08, 0.96);
    // orejas
    for (const sd of [-1, 1]) sph(0.035, 0, sd * 0.135, -0.005, -0.01, this.head, { mat: mSkin, th: 0.006 });
    // pelo
    const hairC = o.hair ?? 0x111014;
    if (o.hairStyle !== 'bald') {
      const hg = new THREE.SphereGeometry(0.158, 28, 16, 0, Math.PI * 2, 0, Math.PI * (o.hairStyle === 'long' ? 0.55 : 0.42));
      const hair = new THREE.Mesh(hg, mat(hairC)); hair.scale.set(0.93, 1.1, 1.0); hair.position.set(0, 0.012, -0.012); hair.rotation.x = o.hairStyle === 'long' ? -0.75 : -0.25;
      ink(hair, 0.008); this.head.add(hair);
    }
    if (o.cap) { const c = cyl(0.15, 0.155, 0.08, o.cap, 0, 0.13, 0, this.head); box(0.2, 0.015, 0.12, o.cap, 0, 0.095, 0.15, this.head, { th: 0.005 }); }
    // cara (decal esférico)
    const fg = new THREE.SphereGeometry(0.1515, 28, 18, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.85, 1.6);
    this.faceMat = new THREE.MeshBasicMaterial({ map: faceTex('neutral', { beard: o.beard }), transparent: true, depthWrite: false });
    this.faceMat.toneMapped = false;
    this.face = new THREE.Mesh(fg, this.faceMat); this.face.scale.set(0.9, 1.08, 0.96); this.head.add(this.face);
    this.expr = 'neutral';
    // brazos
    const arm = (sd) => {
      const sh = new THREE.Group(); sh.position.set(sd * 0.25, 0.47, 0); this.spine.add(sh);
      const sl = cap(0.07, 0.08, 0, sh, { mat: this.mShirt }); sl.position.y = -0.06;
      const up = cap(0.055, 0.22, 0, sh, { mat: this.mSleeve }); up.position.y = -0.16;
      const el = new THREE.Group(); el.position.y = -0.31; sh.add(el);
      const fo = cap(0.05, 0.2, 0, el, { mat: o.longSleeve ? this.mShirt : mSkin }); fo.position.y = -0.14;
      const hand = sph(0.058, 0, 0, -0.3, 0.005, el, { mat: mSkin, th: 0.007 }); hand.scale.set(0.9, 1.1, 0.75);
      const grip = new THREE.Group(); grip.position.set(0, -0.32, 0.03); el.add(grip);
      return { sh, el, grip };
    };
    this.aL = arm(1); this.aR = arm(-1);
    // piernas
    const leg = (sd) => {
      const hp = new THREE.Group(); hp.position.set(sd * 0.1, -0.02, 0); this.hips.add(hp);
      const sh = cap(0.095, 0.14, 0, hp, { mat: this.mShorts }); sh.position.y = -0.12;
      const th = cap(0.07, 0.26, 0, hp, { mat: o.trousers ? this.mShorts : mSkin }); th.position.y = -0.24;
      const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn);
      const sk = cap(0.062, 0.24, 0, kn, { mat: o.trousers ? this.mShorts : this.mSocks }); sk.position.y = -0.2;
      const boot = box(0.11, 0.08, 0.24, 0, 0, -0.44, 0.05, kn, { mat: mBoot, th: 0.008 });
      return { hp, kn, boot };
    };
    this.lL = leg(1); this.lR = leg(-1);
    this.shadow = blob(0.9, R, 0.9);
    this.props = {};
  }
  setKit(shirt, shorts, socks, stripe) {
    this.mShirt.color.set(shirt); this.mShorts.color.set(shorts ?? shirt); this.mSocks.color.set(socks ?? shirt);
    this.setStripe(stripe);
  }
  setStripe(stripe) {
    if (stripe == null) { this.mShirt.map = null; this.mShirt.needsUpdate = true; this.mShirt.color.set(this.kit.shirt); return; }
    const key = JSON.stringify(stripe);
    this._stripes = this._stripes || {};
    if (!this._stripes[key]) {
      this._stripes[key] = canvasTex(256, 256, (g) => {
        g.fillStyle = stripe.base; g.fillRect(0, 0, 256, 256);
        g.fillStyle = stripe.band;
        if (stripe.type === 'vert') g.fillRect(96, 0, 64, 256); // franja central vertical
        else if (stripe.type === 'hoop') g.fillRect(0, 100, 256, 50);
        else if (stripe.type === 'diag') { g.beginPath(); g.moveTo(0, 60); g.lineTo(256, 200); g.lineTo(256, 240); g.lineTo(0, 100); g.fill(); }
        if (stripe.num) { g.fillStyle = stripe.numC || '#fff'; g.font = '900 60px Inter'; g.textAlign = 'center'; g.fillText(stripe.num, 128 + 0, 150); }
      });
    }
    this.mShirt.map = this._stripes[key]; this.mShirt.color.set(0xffffff); this.mShirt.needsUpdate = true;
  }
  setFace(expr) { if (expr === this.expr) return; this.expr = expr; this.faceMat.map = faceTex(expr, { beard: this.o.beard }); }
  // pose: valores en radianes
  pose(p) {
    const P = { sp: [0, 0, 0], nk: [0, 0, 0], sL: [0, 0, 0.12], eL: 0, sR: [0, 0, -0.12], eR: 0, hL: [0, 0, 0], kL: 0, hR: [0, 0, 0], kR: 0, y: 0, hx: 0, ...p };
    this.spine.rotation.set(...P.sp); this.neck.rotation.set(...P.nk);
    this.aL.sh.rotation.set(...P.sL); this.aL.el.rotation.x = -P.eL;
    this.aR.sh.rotation.set(...P.sR); this.aR.el.rotation.x = -P.eR;
    this.lL.hp.rotation.set(...P.hL); this.lL.kn.rotation.x = P.kL;
    this.lR.hp.rotation.set(...P.hR); this.lR.kn.rotation.x = P.kR;
    this.hips.position.y = 0.95 + P.y; this.hips.rotation.x = P.hx || 0;
    // pie plano aproximado
    this.lL.boot.rotation.x = -(P.hL[0] + P.kL) * 0.6; this.lR.boot.rotation.x = -(P.hR[0] + P.kR) * 0.6;
    this.shadow.position.y = 0.01 - P.y * 0 ; this.shadow.scale.setScalar(1 - Math.max(0, P.y) * 0.5);
  }
  hold(side, obj) { (side === 'L' ? this.aL : this.aR).grip.add(obj); }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; }
}

// ---------- biblioteca de poses ----------
const S = Math.sin, C = Math.cos;
export const POSES = {
  idle: (t) => ({ sp: [0.02 * S(t * 2), 0, 0], nk: [0.03 * S(t * 1.3), 0, 0], sL: [0.05 * S(t * 2), 0, 0.12], sR: [-0.05 * S(t * 2), 0, -0.12], eL: 0.15, eR: 0.15 }),
  run: (t, k = 1) => {
    const p = t * 9 * k, a = S(p);
    return { sp: [0.22, 0.12 * a, 0], nk: [-0.15, -0.1 * a, 0], y: Math.abs(C(p)) * 0.06 - 0.03,
      hL: [-0.85 * a - 0.1, 0, 0], kL: 0.4 + 0.7 * Math.max(0, S(p + 1.4)), hR: [0.85 * a - 0.1, 0, 0], kR: 0.4 + 0.7 * Math.max(0, S(p + 1.4 + Math.PI)),
      sL: [0.9 * a, 0, 0.15], eL: 1.4, sR: [-0.9 * a, 0, -0.15], eR: 1.4 };
  },
  walk: (t, k = 1) => {
    const p = t * 5.2 * k, a = S(p);
    return { sp: [0.04, 0.05 * a, 0], y: Math.abs(C(p)) * 0.025 - 0.015,
      hL: [-0.45 * a, 0, 0], kL: 0.15 + 0.4 * Math.max(0, S(p + 1.3)), hR: [0.45 * a, 0, 0], kR: 0.15 + 0.4 * Math.max(0, S(p + 1.3 + Math.PI)),
      sL: [0.4 * a, 0, 0.1], eL: 0.25, sR: [-0.4 * a, 0, -0.1], eR: 0.25 };
  },
  cuffed: (t) => { const w = POSES.walk(t, 0.8); return { ...w, sL: [0.45, 0, -0.25], eL: 1.0, sR: [0.45, 0, 0.25], eR: 1.0, nk: [0.3, 0, 0], sp: [0.12, 0, 0] }; },
  celebrate: (t) => ({ sp: [-0.18, 0, 0], nk: [-0.35, 0, 0], sL: [0, 0, 2.5 + 0.1 * S(t * 8)], eL: 0.3, sR: [0, 0, -2.5 - 0.1 * S(t * 8)], eR: 0.3, y: Math.abs(S(t * 6)) * 0.12, hL: [-0.2, 0, 0.1], hR: [0.1, 0, -0.1], kL: 0.3, kR: 0.2 }),
  armsWide: (t) => ({ sp: [-0.28, 0, 0], nk: [-0.4, 0, 0], sL: [0, 0, 1.45], eL: 0.15, sR: [0, 0, -1.45], eR: 0.15, y: -0.32, hL: [-1.3, 0, 0.2], kL: 1.9, hR: [0.3, 0, -0.2], kR: 2.2, hx: 0 }),
  trophy: (t) => ({ sp: [-0.1, 0, 0], nk: [-0.45, 0, 0], sL: [-2.75, 0, 0.25], eL: 0.5, sR: [-2.75, 0, -0.25], eR: 0.5, y: Math.abs(S(t * 5)) * 0.05 }),
  sad: (t) => ({ sp: [0.15, 0, 0], nk: [0.45, 0, 0], sL: [0.05, 0, 0.05], sR: [0.05, 0, -0.05], eL: 0.1, eR: 0.1 }),
  point: (t) => ({ sp: [0, -0.15, 0], nk: [0, -0.2, 0], sR: [-1.55, 0.1, -0.15], eR: 0.05, sL: [0, 0, 0.15], eL: 1.4 }),
  sit: (t) => ({ y: -0.48, hL: [-1.5, 0, 0.12], kL: 1.5, hR: [-1.5, 0, -0.12], kR: 1.5, sp: [0.32, 0, 0], nk: [0.4, 0, 0], sL: [-0.7, 0, 0.1], eL: 1.2, sR: [-0.7, 0, -0.1], eR: 1.2 }),
  sitUp: (t) => ({ y: -0.48, hL: [-1.5, 0, 0.1], kL: 1.5, hR: [-1.5, 0, -0.1], kR: 1.5, sp: [0.0, 0, 0], sL: [-0.5, 0, 0.1], eL: 1.1, sR: [-0.5, 0, -0.1], eR: 1.1 }),
  phones: (t) => ({ sp: [0.03, 0, 0], nk: [0.3 + 0.03 * S(t * 2), 0, 0], sL: [-0.45, 0, -0.12], eL: 1.45, sR: [-0.45, 0, 0.12], eR: 1.45 }),
  phoneEar: (t) => ({ nk: [0.05, 0.15, 0.08], sR: [-0.2, 0, -0.95], eR: 2.45, sL: [0, 0, 0.12], eL: 0.2 }),
  kick: (t) => { const k = clamp(t); const sw = Math.sin(k * Math.PI);
    return { sp: [-0.2 * sw, 0, 0], hR: [0.6 - 2.0 * ease(k * 1.4) + 0.4 * clamp(k * 2 - 1.2), 0, -0.1], kR: 0.9 * (1 - ease(k * 1.6)) + 0.1, hL: [0.1, 0, 0.05], kL: 0.15, sL: [-0.6 * sw, 0, 0.9], eL: 0.5, sR: [0.5 * sw, 0, -0.6], eR: 0.5 }; },
  juggle: (t) => { const a = Math.max(0, S(t * 7)); return { hR: [-0.9 * a, 0, 0], kR: 0.6 * a + 0.1, sL: [-0.2, 0, 0.6], eL: 0.4, sR: [-0.2, 0, -0.6], eR: 0.4, sp: [0.08, 0, 0], nk: [0.35, 0, 0] }; },
  standTalk: (t) => ({ sL: [-0.35 - 0.15 * S(t * 3), 0, 0.2], eL: 1.1 + 0.2 * S(t * 4), sR: [0.05, 0, -0.1], eR: 0.2, nk: [0.02 * S(t * 2.3), 0.1 * S(t * 0.9), 0] }),
  gavel: (t) => { const k = t % 1; const hit = k < 0.25 ? 1 - k / 0.25 : 0; return { y: -0.48, hL: [-1.5, 0, 0.1], kL: 1.5, hR: [-1.5, 0, -0.1], kR: 1.5, sR: [-1.2 - 0.8 * (1 - hit), 0, -0.2], eR: 0.9, sL: [-0.5, 0, 0.15], eL: 1.2, nk: [0.1, 0, 0] }; },
  arguing: (t) => ({ sp: [0.12, 0, 0], sR: [-1.2 + 0.4 * S(t * 7), 0, -0.25], eR: 0.6, sL: [-0.6, 0, 0.3], eL: 1.2, nk: [-0.1, 0, 0] }),
  typing: (t) => ({ y: -0.48, hL: [-1.5, 0, 0.1], kL: 1.5, hR: [-1.5, 0, -0.1], kR: 1.5, sp: [0.15, 0, 0], sL: [-0.9 + 0.05 * S(t * 20), 0, 0.12], eL: 0.8, sR: [-0.9 + 0.05 * S(t * 23), 0, -0.12], eR: 0.8, nk: [0.1, 0, 0] }),
};

// ---------- props ----------
export function phone(screenTex) {
  const g = new THREE.Group();
  box(0.085, 0.17, 0.012, 0x15151a, 0, 0, 0, g, { th: 0.004 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.155), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  scr.position.z = 0.0075; g.add(scr);
  g.userData.screen = scr;
  return g;
}
export function ball(r = 0.11) {
  const t = canvasTex(256, 128, (g) => {
    g.fillStyle = '#fafafa'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1b1b1b';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = i * 44 + (j % 2) * 22, y = 20 + j * 44; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.lineTo(x + 11 * Math.cos(a), y + 11 * Math.sin(a)); } g.fill(); }
  });
  return sph(r, 0, 0, 0, 0, null, { mat: mat(0xffffff, { map: t }), th: 0.008 });
}
export function trophy() {
  const g = new THREE.Group(); const gold = 0xe8b730;
  cyl(0.07, 0.09, 0.08, 0x3a2a1a, 0, 0, 0, g);
  cyl(0.02, 0.03, 0.18, gold, 0, 0.13, 0, g);
  cyl(0.13, 0.05, 0.2, gold, 0, 0.32, 0, g);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 16, Math.PI), mat(gold)); h.position.set(s * 0.13, 0.33, 0); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; ink(h, 0.005); g.add(h); }
  return g;
}

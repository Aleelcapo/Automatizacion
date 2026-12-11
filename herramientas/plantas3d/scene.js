// Escena 3D "La planta de tomate, pieza por pieza".
// render.js llama a window.frameAt(t) y recibe un JPEG del fotograma.
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 540), H = +(Q.get('h') || 960);
const TL = await (await fetch('/timeline.json')).json();
const B = {}; TL.beats.forEach(b => (B[b.id] = b));

// ---------------------------------------------------------------- tiempo
let T = 0;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const io = x => { x = cl(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const ob = (x, s = 1.7) => { x = cl(x); const c = s + 1; return 1 + c * (x - 1) ** 3 + s * (x - 1) ** 2; };
const pr = (id, a = 0, d = null) => { const b = B[id]; const s = b.t0 + a; const e = d == null ? b.t1 : s + d; return cl((T - s) / (e - s)); };
const lerp = (a, b, p) => a + (b - a) * p;
let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };

// ---------------------------------------------------------------- render
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const out = document.createElement('canvas');
out.width = W; out.height = H;
document.body.appendChild(out);
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9d9ff);
scene.fog = new THREE.Fog(0xc9e8ff, 14, 45);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.02, 200);

scene.add(new THREE.HemisphereLight(0xe6f4ff, 0x5f7f35, 1.1));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.6);
sun.position.set(4, 9, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, near: 1, far: 25 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.01;
scene.add(sun);

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, ...o });
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };

// ---------------------------------------------------------------- terreno (huerta en corte)
function soilTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#6b4528'); gr.addColorStop(.35, '#5a3a22'); gr.addColorStop(1, '#3f2816');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${150 + rnd(0, 60)},${110 + rnd(0, 50)},${80 + rnd(0, 40)},${rnd(.25, .6)})`;
    g.beginPath(); g.ellipse(rnd(0, 512), rnd(10, 256), rnd(2, 7), rnd(1.5, 5), rnd(0, 3), 0, 7); g.fill();
  }
  g.fillStyle = '#4d8f34'; g.fillRect(0, 0, 512, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const soilMat = std(0xffffff, { map: soilTexture() });
const grassMat = std(0x6db84a);
const block = mesh(new THREE.BoxGeometry(8, 1.6, 5), [soilMat, soilMat, grassMat, soilMat, soilMat, soilMat], false);
block.position.set(0, -0.8, -2.5);
scene.add(block);
const ground = mesh(new THREE.PlaneGeometry(120, 120), std(0x7cc257), false);
ground.rotation.x = -Math.PI / 2; ground.position.y = -1.6;
scene.add(ground);
// tierra removida alrededor de la planta
const bed = mesh(new THREE.CylinderGeometry(.6, .6, .04, 24, 1, false, Math.PI / 2, Math.PI), std(0x5c3b22), false);
bed.position.set(0, 0.0, 0); scene.add(bed);
// árboles y lomas de fondo
for (let i = 0; i < 14; i++) {
  const g = new THREE.Group();
  const h = rnd(1.4, 2.6);
  g.add(mesh(new THREE.CylinderGeometry(.08, .11, h * .5, 6), std(0x8a5a33)));
  const top = mesh(new THREE.IcosahedronGeometry(h * .38, 0), std(i % 2 ? 0x4f9e3d : 0x5fae45, { flatShading: true }));
  top.position.y = h * .55; g.add(top);
  const ang = rnd(-1.2, 1.2) + Math.PI;
  const r = rnd(9, 16);
  g.position.set(Math.sin(ang) * r * 1.3, -1.6 + h * .25, Math.cos(ang) * r - 2);
  scene.add(g);
}
for (let i = 0; i < 5; i++) {
  const hill = mesh(new THREE.SphereGeometry(rnd(6, 10), 16, 10), std(0x86c766), false);
  hill.position.set(rnd(-20, 20), -1.6 - 4, rnd(-30, -18)); scene.add(hill);
}
// pasto instanciado
const NG = 900;
const bladeGeo = new THREE.ConeGeometry(.022, 1, 3); bladeGeo.translate(0, .5, 0);
const grass = new THREE.InstancedMesh(bladeGeo, std(0x58a83c), NG);
grass.castShadow = true; grass.receiveShadow = true;
const blades = [];
while (blades.length < NG) {
  const x = rnd(-3.9, 3.9), z = rnd(-4.9, -0.04);
  if (Math.hypot(x, z + .2) < .62) continue;
  blades.push({ x, z, h: rnd(.1, .22), ry: rnd(0, 6.28), tx: rnd(-.25, .25), tz: rnd(-.25, .25) });
}
scene.add(grass);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function updateGrass(k) {
  blades.forEach((b, i) => {
    const sway = Math.sin(T * 1.7 + b.x * 2 + b.z) * .06;
    _e.set(b.tx + sway, b.ry, b.tz);
    _q.setFromEuler(_e);
    _m.compose(_p.set(b.x, 0, b.z), _q, _s.set(1, b.h * k, 1));
    grass.setMatrixAt(i, _m);
  });
  grass.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------- hojas
function shapeLeaf(geo, L, Wd, bend, cup) {
  const p = geo.attributes.position, b = geo.userData.base;
  for (let i = 0; i < p.count; i++) {
    const u = b[i * 2], v = b[i * 2 + 1];
    const hw = Wd / 2 * Math.pow(Math.sin(Math.PI * Math.min(u, .999)), .75) * (1 - .25 * u);
    p.setXYZ(i, u * L, v * hw, -bend * u * u * L + cup * v * v);
  }
  p.needsUpdate = true; geo.computeVertexNormals();
}
function leafGeo(L, Wd, bend = .12, cup = .04) {
  const g = new THREE.PlaneGeometry(1, 2, 18, 6);
  const p = g.attributes.position; g.userData.base = [];
  for (let i = 0; i < p.count; i++) g.userData.base.push(p.getX(i) + .5, p.getY(i));
  shapeLeaf(g, L, Wd, bend, cup); return g;
}
const leafColor = new THREE.Color(0x3fa34d), dryColor = new THREE.Color(0xa39a3c);
// hoja con tres niveles: raíz (posición) -> giro (y) -> inclinación (z) -> malla (cara hacia arriba)
function makeLeaf(L, Wd, mat) {
  const root = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group();
  const m = mesh(leafGeo(L, Wd), mat); m.rotation.x = -Math.PI / 2;
  const rib = mesh(new THREE.CylinderGeometry(.006, .01, L * .85, 5), std(0x2f7f3a));
  rib.rotation.z = Math.PI / 2; rib.position.set(L * .42, 0, 0.004); m.add(rib);
  root.add(yaw); yaw.add(pitch); pitch.add(m); scene.add(root);
  return { root, yaw, pitch, m, L, Wd };
}
const leaf0Mat = new THREE.MeshPhysicalMaterial({ color: 0x3fa34d, roughness: .6, side: THREE.DoubleSide, clearcoat: 0, clearcoatRoughness: .08 });
const leaf0 = makeLeaf(.62, .34, leaf0Mat);

// ---------------------------------------------------------------- tallo
const BASE = new THREE.Vector3(0, 0, -.2);
const stemCurve = new THREE.CatmullRomCurve3([
  BASE.clone(), new THREE.Vector3(.06, .7, -.17), new THREE.Vector3(-.05, 1.4, -.21), new THREE.Vector3(.03, 2.2, -.2)]);
const SEG = 80, RAD = 10;
const stemMat = std(0x5a9e3a, { transparent: true });
const stem = mesh(new THREE.TubeGeometry(stemCurve, SEG, .055, RAD), stemMat);
scene.add(stem);
const TOP = stemCurve.getPoint(1);
const beads = [];
for (let i = 0; i < 16; i++) {
  const b = mesh(new THREE.SphereGeometry(.03, 8, 6), std(0x3aa0ff, { emissive: 0x1060c0, emissiveIntensity: .6 }), false);
  scene.add(b); beads.push(b);
}

// ---------------------------------------------------------------- raíces
const roots = [];
function addRoot(p0, dir, len, depth, r) {
  const pts = [p0.clone()];
  let p = p0.clone(), d = dir.clone();
  for (let i = 0; i < 5; i++) {
    d.x += rnd(-.35, .35); d.y = Math.min(-.2, d.y + rnd(-.2, .2)); d.normalize();
    p = p.clone().addScaledVector(d, len / 5); p.z = lerp(p.z, .06, .6); pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const m = mesh(new THREE.TubeGeometry(curve, 40, r, 6), std(0xeadfbf), false);
  m.geometry.setDrawRange(0, 0); scene.add(m);
  roots.push({ m, depth, n: 40 * 6 * 6 });
  if (depth < 2) for (let k = 0; k < 2; k++) {
    const u = rnd(.3, .8);
    const q = curve.getPoint(u);
    addRoot(q, new THREE.Vector3(rnd(-1, 1), -.6, 0), len * .55, depth + 1, r * .6);
  }
}
for (let i = 0; i < 4; i++) addRoot(BASE.clone().add(new THREE.Vector3(0, -.02, 0)), new THREE.Vector3(-1.2 + i * .8, -1, .3), rnd(.8, 1.2), 0, .028);

// ---------------------------------------------------------------- más hojas (filotaxis)
const GOLD = 2.39996;
const leaves = [];
for (let i = 0; i < 8; i++) {
  const u = .28 + i * .078;
  const L = makeLeaf(.5 - i * .012, .28, std(0x46a84f, { side: THREE.DoubleSide, roughness: .6 }));
  L.u = u; L.root.position.copy(stemCurve.getPoint(u)); L.root.scale.setScalar(0);
  leaves.push(L);
}

// ---------------------------------------------------------------- flores
function makeFlower() {
  const g = new THREE.Group();
  const petal = std(0xffd21f, { side: THREE.DoubleSide, roughness: .5 });
  for (let i = 0; i < 6; i++) {
    const p = mesh(leafGeo(.13, .05, -.15, .01), petal);
    const a = new THREE.Group(); a.rotation.y = i * Math.PI / 3; p.rotation.z = -1.0; a.add(p); g.add(a);
  }
  const cone = mesh(new THREE.ConeGeometry(.03, .1, 8), std(0xf0a81a)); cone.rotation.x = Math.PI; cone.position.y = -.04; g.add(cone);
  const cap = mesh(new THREE.SphereGeometry(.035, 8, 6), std(0x4c9a3a)); cap.position.y = .02; g.add(cap);
  return g;
}
const FL = [[.5, 4.1], [.66, 5.3], [.84, 3.7]].map(([u, yaw]) => {
  const base = stemCurve.getPoint(u);
  const dir = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const pos = base.clone().addScaledVector(dir, .3).add(new THREE.Vector3(0, -.06, 0));
  const branch = new THREE.CatmullRomCurve3([base, base.clone().addScaledVector(dir, .18).add(new THREE.Vector3(0, .06, 0)), pos.clone().add(new THREE.Vector3(0, .04, 0))]);
  const br = mesh(new THREE.TubeGeometry(branch, 12, .015, 6), std(0x5a9e3a));
  br.scale.setScalar(.0001); scene.add(br);
  const f = makeFlower(); f.position.copy(pos); f.scale.setScalar(0); scene.add(f);
  return { pos, f, br, base };
});

// ---------------------------------------------------------------- frutos
const tomatoes = FL.slice(0, 2).map(fl => {
  const g = new THREE.Group();
  const mat = std(0x5db33a, { roughness: .35 });
  const s = mesh(new THREE.SphereGeometry(.17, 24, 16), mat); s.scale.y = .85; s.position.y = -.17; g.add(s);
  for (let i = 0; i < 5; i++) {
    const c = mesh(new THREE.ConeGeometry(.02, .1, 4), std(0x3f8f34));
    const a = new THREE.Group(); a.rotation.y = i * 1.256; c.rotation.z = Math.PI / 2 + .3; c.position.set(.045, -.01, 0); a.add(c); g.add(a);
  }
  g.position.copy(fl.pos).add(new THREE.Vector3(0, .03, 0)); g.scale.setScalar(0); scene.add(g);
  return { g, mat };
});

// ---------------------------------------------------------------- semillas y brotes
const seeds = [], sprouts = [];
for (let i = 0; i < 6; i++) {
  const s = mesh(new THREE.SphereGeometry(.025, 8, 6), std(0xe8d9a0)); s.scale.set(1, .6, .8); s.visible = false; scene.add(s);
  const a = rnd(0, 6.28), r = rnd(.2, .45);
  seeds.push({ s, from: stemCurve.getPoint(rnd(.4, .7)).add(new THREE.Vector3(rnd(-.3, .3), 0, rnd(-.1, .3))), to: new THREE.Vector3(Math.cos(a) * r, .02, -.2 + Math.abs(Math.sin(a)) * r) });
}
seeds.forEach((sd, i) => {
  if (i > 4) return;
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.008, .01, .12, 5), std(0x7fb35a)).translateY(.06));
  for (const sx of [-1, 1]) {
    const l = mesh(leafGeo(.07, .045, .05, .01), std(0x8cc26a, { side: THREE.DoubleSide }));
    l.rotation.set(-Math.PI / 2, sx > 0 ? 0 : Math.PI, .4); l.position.y = .12; g.add(l);
  }
  g.position.copy(sd.to); g.scale.setScalar(0); scene.add(g); sprouts.push(g);
});

// ---------------------------------------------------------------- abejorro y pájaro
function makeBee() {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(.07, 14, 10), std(0xffc21a, { roughness: .5 })); body.scale.set(1, 1, 1.35); g.add(body);
  for (const z of [-.03, .02]) { const t = mesh(new THREE.TorusGeometry(.066, .014, 6, 16), std(0x1b1b1b)); t.position.z = z; t.scale.set(1, 1, 1); g.add(t); }
  const head = mesh(new THREE.SphereGeometry(.045, 10, 8), std(0x222222)); head.position.z = .1; g.add(head);
  const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .65, side: THREE.DoubleSide });
  const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(.07, 12), wm); w.scale.set(.6, 1, 1); w.position.set(s * .05, .07, -.01); w.rotation.x = -Math.PI / 2; g.add(w); return w; });
  g.userData.wings = wings; g.visible = false; scene.add(g); return g;
}
function makeBird() {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(.15, 16, 12), std(0x3d7fd6, { roughness: .5 })); body.scale.set(1, .9, 1.3); g.add(body);
  const belly = mesh(new THREE.SphereGeometry(.11, 12, 10), std(0xf4efe2)); belly.position.set(0, -.04, .06); g.add(belly);
  const head = mesh(new THREE.SphereGeometry(.1, 14, 10), std(0x3d7fd6)); head.position.set(0, .1, .17); g.add(head);
  const beak = mesh(new THREE.ConeGeometry(.035, .1, 8), std(0xffa21f)); beak.rotation.x = Math.PI / 2; beak.position.set(0, .08, .3); g.add(beak);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.018, 8, 6), std(0x111111)); e.position.set(s * .06, .14, .24); g.add(e); }
  const wings = [-1, 1].map(s => { const w = mesh(new THREE.SphereGeometry(.12, 10, 8), std(0x2f68b8)); w.scale.set(.15, .7, 1); w.position.set(s * .15, .03, 0); g.add(w); return w; });
  const tail = mesh(new THREE.ConeGeometry(.06, .16, 6), std(0x2f68b8)); tail.rotation.x = -Math.PI / 2 - .4; tail.position.set(0, .03, -.22); g.add(tail);
  g.userData.wings = wings; g.visible = false; scene.add(g); return g;
}
const bee = makeBee(), bird = makeBird();
const pollen = Array.from({ length: 24 }, () => { const p = mesh(new THREE.SphereGeometry(.012, 6, 4), std(0xffe14a, { emissive: 0x806000 }), false); p.visible = false; scene.add(p); return { p, v: new THREE.Vector3(rnd(-.15, .15), rnd(-.1, .15), rnd(-.15, .15)) }; });
const vapor = Array.from({ length: 30 }, () => { const p = mesh(new THREE.SphereGeometry(.014, 6, 4), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .8 }), false); p.visible = false; scene.add(p); return { p, u: rnd(.15, .9), v: rnd(-.7, .7), ph: rnd(0, 1) }; });

// estomas sobre la hoja principal (dos "labios" cada uno)
const stomata = [];
for (let i = 0; i < 16; i++) {
  const g = new THREE.Group();
  const lips = [-1, 1].map(s => { const l = mesh(new THREE.SphereGeometry(1, 10, 8), std(0x2c7a35, { roughness: .4 }), false); l.scale.set(.03, .009, .008); g.add(l); return l; });
  g.userData = { lips, u: rnd(.18, .85), v: rnd(-.6, .6) };
  g.scale.setScalar(0); leaf0.m.add(g); stomata.push(g);
}

// ---------------------------------------------------------------- cámara
function orbit(p, t, a) {
  const dx = p[0] - t[0], dz = p[2] - t[2], c = Math.cos(a), s = Math.sin(a);
  return [t[0] + dx * c - dz * s, p[1], t[2] + dx * s + dz * c];
}
const F = FL.map(f => [f.pos.x, f.pos.y, f.pos.z]);
const add = (a, b) => a.map((x, i) => x + b[i]);
const LC = [.28, 2.33, -.1];
const shots = [
  ['hoja', 0, [1.4, .9, 1.6], [.2, .05, -.1], .05],
  ['seca', 0, [.8, .55, .75], [.25, .03, -.1], .06],
  ['raiz', 0, [.2, -.45, 2.7], [0, -.55, 0], .03],
  ['sombra', 0, [1.0, .32, 1.25], [.2, .15, -.25], .05],
  ['tallo', 0, [.6, 1.3, 4.8], [0, 1.1, -.2], .03],
  ['tallo', 3.4, [.9, 1.0, 2.2], [0, 1.0, -.2], .05],
  ['pierde', 0, [1.0, 2.8, .95], LC, .05],
  ['cera', 0, [.55, 2.62, .38], LC, .04],
  ['cera', 2.6, [.42, 2.55, .16], [.32, 2.34, -.08], .03],
  ['muchas', 0, [2.6, 1.9, 3.5], [0, 1.3, -.2], .04],
  ['espiral', 0, [.25, 5.4, .35], [0, 1.3, -.2], .12],
  ['filo_l', 0, [2.1, 2.6, 2.7], [0, 1.4, -.2], .06],
  ['pareja', 0, [-2.3, 1.6, 3.1], [0, 1.4, -.2], .05],
  ['flores', 0, add(F[0], [.9, .3, 1.0]), F[0], .05],
  ['madre', 0, [1.25, .55, 1.6], [0, .15, -.15], .05],
  ['fruto', 0, add(F[0], [1.0, .3, 1.2]), F[0], .04],
  ['fruto', 2.6, [1.8, 2.3, 3.8], [0, 1.6, -.2], .03],
  ['fruto_l', 0, add(F[1], [.9, .25, 1.0]), F[1], .05],
  ['tip', 0, add(F[2], [.8, .15, .9]), F[2], .05],
  ['final', 0, [2.7, 1.8, 3.8], [0, 1.2, -.2], .14],
].map(([id, off, p, t, d]) => ({ time: B[id].t0 + off, p, t, d }));
function camState(k, tt) { const s = shots[k]; return { p: orbit(s.p, s.t, s.d * (tt - s.time)), t: s.t }; }
function updateCamera() {
  let k = 0;
  while (k + 1 < shots.length && shots[k + 1].time <= T) k++;
  let { p, t } = camState(k, T);
  const tr = .9;
  if (k > 0 && T - shots[k].time < tr) {
    const a = camState(k - 1, T), q = io((T - shots[k].time) / tr);
    p = p.map((x, i) => lerp(a.p[i], x, q)); t = t.map((x, i) => lerp(a.t[i], x, q));
  }
  if (T < .9) { const q = io(T / .9); p = orbit(p, t, -.25 * (1 - q)); }
  camera.position.set(...p); camera.lookAt(...t);
}

// ---------------------------------------------------------------- textos
const chunks = [];
TL.beats.forEach(b => {
  let cur = [];
  b.words.forEach((w, i) => {
    cur.push(w);
    const s = cur.map(x => x[2]).join(' ');
    if (s.length >= 22 || /[.!?,:…]$/.test(w[2]) || i === b.words.length - 1) { chunks.push(cur); cur = []; }
  });
});
const FONT = '"Inter", "DejaVu Sans", sans-serif';
function strokeText(txt, x, y, size, fill, lw) {
  ctx.font = `900 ${size}px ${FONT}`; ctx.lineJoin = 'round';
  ctx.lineWidth = lw; ctx.strokeStyle = '#141016'; ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}
function drawCaption() {
  let ch = null;
  for (let i = 0; i < chunks.length; i++) {
    const a = chunks[i][0][0] - .05, b = Math.min(chunks[i].at(-1)[1] + .35, i + 1 < chunks.length ? chunks[i + 1][0][0] - .05 : 1e9);
    if (T >= a && T < b) { ch = chunks[i]; break; }
  }
  if (!ch) return;
  const size = Math.round(W * .062);
  ctx.font = `900 ${size}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = ctx.measureText(' ').width;
  const lines = [[]]; let lw = 0;
  ch.forEach((w, i) => {
    const wl = ctx.measureText(w[2]).width;
    if (lines.at(-1).length && lw + sp + wl > W * .88) { lines.push([]); lw = 0; }
    lw += (lines.at(-1).length ? sp : 0) + wl; lines.at(-1).push([w, wl]);
  });
  let cur = 0; ch.forEach((w, i) => { if (w[0] <= T) cur = i; });
  let idx = 0;
  lines.forEach((ln, li) => {
    const tot = ln.reduce((s, x) => s + x[1], 0) + sp * (ln.length - 1);
    let x = (W - tot) / 2; const y = H * .82 + li * size * 1.2;
    ln.forEach(([w, wl]) => { strokeText(w[2], x, y, size, idx === cur ? '#ffd600' : '#ffffff', size * .2); x += wl + sp; idx++; });
  });
}
function drawLabel() {
  let txt = null, a0 = 0, a1 = 0;
  TL.beats.forEach(b => { if (b.label && T >= b.t0 && T < b.t1 + .3) { txt = b.label; a0 = b.t0; a1 = b.t1 + .3; } });
  if (T >= B.tip.t0 && T < B.tip.t1) { txt = 'Tip de huerta'; a0 = B.tip.t0; a1 = B.tip.t1; }
  if (!txt) return;
  const s = ob((T - a0) / .3) * (1 - sm((T - a1 + .25) / .25));
  if (s <= .01) return;
  ctx.save(); ctx.translate(W / 2, H * .13); ctx.scale(s, s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  strokeText(txt, 0, 0, Math.round(W * .085), '#ffffff', W * .02);
  ctx.restore();
}

// ---------------------------------------------------------------- animación
const tmpV = new THREE.Vector3();
function bezier(a, b, c, t) { const u = 1 - t; return new THREE.Vector3().addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(c, t * t); }

function update() {
  // hoja principal: marchita / recupera / cera
  const wilt = sm(pr('seca', .2, 2.0)) * (1 - sm(pr('raiz', 1.6, 1.8))) + .5 * sm(pr('pierde', .6, 2.0)) * (1 - sm(pr('cera', .4, 1.6)));
  shapeLeaf(leaf0.m.geometry, leaf0.L, leaf0.Wd, .12 + .45 * wilt, .04 + .1 * wilt);
  leaf0Mat.color.copy(leafColor).lerp(dryColor, cl(wilt));
  leaf0Mat.clearcoat = sm(pr('cera', .4, 1.4));
  // tallo
  const gs = sm(pr('tallo', .4, 3.0));
  stem.geometry.setDrawRange(0, Math.floor(gs * SEG) * RAD * 6);
  stem.visible = gs > 0;
  const water = T > B.tallo.t0 + 1.2 && T < B.tallo_l.t1;
  stemMat.opacity = water ? .45 : 1; stemMat.depthWrite = !water;
  beads.forEach((b, i) => { b.visible = water && gs > .05; b.position.copy(stemCurve.getPoint(((T * .3 + i / beads.length) % 1) * gs)); });
  const tip = stemCurve.getPoint(Math.max(gs, 1e-4));
  leaf0.root.position.copy(gs > 0 ? tip : new THREE.Vector3(0, .03, -.15));
  leaf0.yaw.rotation.y = -.45;
  leaf0.pitch.rotation.z = lerp(0, .45, gs) - .15 * wilt * gs;
  // raíces
  const gr = sm(pr('raiz', .6, 3.2));
  roots.forEach(r => { const q = cl(gr * 1.6 - r.depth * .3); r.m.geometry.setDrawRange(0, Math.floor(q * 40) * 36); });
  // pasto alto para la sombra
  updateGrass(1 + 4.2 * sm(pr('sombra', .3, 1.5)) - 2.5 * sm(pr('tallo', 2.0, 2.0)));
  // estomas
  const sv = sm(pr('cera', 2.2, .5));
  const open = sm(pr('cera', 2.8, .6)) * (1 - sm(pr('cera', 4.7, .5))) + sm(pr('estomas_l', 0, .5));
  stomata.forEach(g => {
    g.scale.setScalar(sv);
    const { u, v } = g.userData, L = leaf0.L, Wd = leaf0.Wd;
    const hw = Wd / 2 * Math.pow(Math.sin(Math.PI * u), .75) * (1 - .25 * u);
    const bend = .12 + .45 * wilt, cup = .04 + .1 * wilt;
    g.position.set(u * L, v * hw, -bend * u * u * L + cup * v * v + .004);
    g.userData.lips.forEach((l, k) => l.position.set(0, (k ? 1 : -1) * (.006 + .01 * cl(open)), 0));
  });
  // vapor que escapa
  const vp = T > B.pierde.t0 + .4 && T < B.cera.t0 + 1.5;
  vapor.forEach(o => {
    o.p.visible = vp;
    if (!vp) return;
    const a = (T * .6 + o.ph) % 1;
    const L = leaf0.L, hw = leaf0.Wd / 2 * Math.sin(Math.PI * o.u);
    tmpV.set(o.u * L, o.v * hw, 0); leaf0.m.localToWorld(tmpV);
    o.p.position.copy(tmpV).add(new THREE.Vector3(0, a * .35, 0));
    o.p.scale.setScalar(1 - a);
  });
  // hojas: aparecen apiladas y después giran en espiral
  leaves.forEach((L, i) => {
    L.root.scale.setScalar(ob(pr('muchas', 1.4 + i * .22, .35)));
    const spin = sm(pr('espiral', .5 + i * .3, .6));
    L.yaw.rotation.y = -.45 + spin * (i + 1) * GOLD;
    L.pitch.rotation.z = .3 + .05 * Math.sin(T * 1.3 + i);
  });
  // flores
  FL.forEach((fl, i) => {
    const g = ob(pr('pareja', 1.2 + i * .35, .5));
    fl.br.scale.setScalar(Math.max(1e-4, sm(pr('pareja', .8 + i * .35, .5))));
    let s = g;
    if (i < 2) s *= 1 - sm(pr('fruto', .2, 1.2));
    fl.f.scale.setScalar(s);
    let shake = 0;
    if (i === 0) shake = (T > B.flores.t0 + 2.3 && T < B.flores.t0 + 4.6) ? .14 : 0;
    if (i === 1) shake = (T > B.flores.t0 + 5.0 && T < B.flores.t0 + 5.8) ? .14 : 0;
    if (i === 2) shake = (T > B.tip.t0 + 1.0 && T < B.tip.t1 - .3) ? .2 : 0;
    fl.f.rotation.set(Math.sin(T * 70) * shake, 0, Math.cos(T * 63) * shake);
  });
  // abejorro
  {
    const t0 = B.flores.t0, f0 = FL[0].pos, f1 = FL[1].pos;
    const start = new THREE.Vector3(2.4, 2.6, 1.6), end = new THREE.Vector3(-2.5, 3.2, 1.2);
    const h0 = f0.clone().add(new THREE.Vector3(.1, .02, .12)), h1 = f1.clone().add(new THREE.Vector3(.1, .02, .12));
    let p = null, look = null;
    if (T > t0 + .8 && T < t0 + 2.2) { const q = io((T - t0 - .8) / 1.4); p = bezier(start, start.clone().lerp(h0, .5).add(new THREE.Vector3(0, .6, 0)), h0, q); look = h0; }
    else if (T >= t0 + 2.2 && T < t0 + 4.6) { p = h0.clone().add(new THREE.Vector3(Math.sin(T * 9) * .01, Math.sin(T * 13) * .01, 0)); look = f0; }
    else if (T >= t0 + 4.6 && T < t0 + 5.0) { const q = io((T - t0 - 4.6) / .4); p = h0.clone().lerp(h1, q); look = h1; }
    else if (T >= t0 + 5.0 && T < t0 + 5.8) { p = h1.clone(); look = f1; }
    else if (T >= t0 + 5.8 && T < t0 + 7.2) { const q = io((T - t0 - 5.8) / 1.4); p = h1.clone().lerp(end, q); look = end; }
    bee.visible = !!p;
    if (p) { bee.position.copy(p); bee.lookAt(look); bee.userData.wings.forEach((w, k) => (w.rotation.y = (k ? 1 : -1) * (.4 + .5 * Math.sin(T * 90)))); }
    pollen.forEach(o => {
      const a = T - t0 - 2.6; o.p.visible = a > 0 && a < 2.2;
      if (o.p.visible) o.p.position.copy(f0).addScaledVector(o.v, a).add(new THREE.Vector3(0, -.06 - .45 * a * a, 0));
    });
  }
  // semillas y brotes a la sombra
  seeds.forEach((sd, i) => {
    const q = pr('madre', .3 + i * .15, .7);
    sd.s.visible = q > 0 && T < B.fruto.t0;
    const p = sd.from.clone().lerp(sd.to, q); p.y = lerp(sd.from.y, sd.to.y, q * q);
    sd.s.position.copy(p);
  });
  sprouts.forEach((g, i) => {
    const s = ob(pr('madre', 1.4 + i * .2, .5)) * (1 - sm(pr('fruto', 0, .6)));
    g.scale.setScalar(Math.max(1e-4, s));
    g.rotation.z = .35 * sm(pr('madre', 2.8, 1.0));
  });
  // tomates
  tomatoes.forEach((tm, i) => {
    const g = sm(pr('fruto', .3 + i * .2, 1.6));
    tm.g.scale.setScalar(Math.max(1e-4, g));
    tm.mat.color.set(0x5db33a).lerp(new THREE.Color(0xe0321f), sm(pr('fruto', 1.2 + i * .2, 1.4)));
  });
  // pájaro que se lleva un tomate
  {
    const t0 = B.fruto.t0 + 2.9, tm = tomatoes[0].g, f0 = FL[0].pos;
    const a = new THREE.Vector3(3.2, 3.2, 2.0), grab = f0.clone().add(new THREE.Vector3(.0, -.05, .32)), z = new THREE.Vector3(-3.5, 3.8, .5);
    let p = null, look = null;
    if (T > t0 && T < t0 + 1.0) { const q = io((T - t0) / 1.0); p = bezier(a, grab.clone().add(new THREE.Vector3(1, .2, .4)), grab, q); look = f0.clone().add(new THREE.Vector3(0, .1, 0)); }
    else if (T >= t0 + 1.0 && T < t0 + 2.8) { const q = io((T - t0 - 1.0) / 1.8); p = bezier(grab, grab.clone().add(new THREE.Vector3(-.6, .8, .5)), z, q); look = bezier(grab, grab.clone().add(new THREE.Vector3(-.6, .8, .5)), z, Math.min(1, q + .05)); }
    bird.visible = !!p;
    if (p) {
      bird.position.copy(p); bird.lookAt(look);
      bird.userData.wings.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * Math.sin(T * 30) * .8));
    }
    if (T >= t0 + 1.0 && p) { tmpV.set(0, -.08, .3); bird.localToWorld(tmpV); tm.position.copy(tmpV).add(new THREE.Vector3(0, .12, 0)); }
    else if (T >= t0 + 2.8) tm.visible = false;
    else tm.position.copy(f0).add(new THREE.Vector3(0, .03, 0));
  }
}

window.frameAt = t => {
  T = t;
  update();
  updateCamera();
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  drawLabel();
  drawCaption();
  return out.toDataURL('image/jpeg', .9);
};
window.total = TL.total;
await document.fonts.load(`900 40px Inter`).catch(() => {});
window.ready = true;

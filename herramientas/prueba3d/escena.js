// Prueba 3D "muelas del juicio": todo modelado y animado por código (three.js).
// window.renderFrame(f) dibuja el fotograma f de forma determinista (30 fps).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920, FPS = 30;
const VOICE_OFFSET = 0.4;
export const TOTAL_FRAMES = Math.round(12.6 * FPS);

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function noise3(x, y, z) { // value noise suave
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
    r += hash3(xi + dx, yi + dy, zi + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  return r;
}

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// ---------- texturas procedurales ----------
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
function gradientBg(top, bottom) {
  return canvasTex(8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
// mapa de normales "húmedo / irregular" para encía
const gumNormal = canvasTex(512, 512, (g, w, h) => {
  const img = g.createImageData(w, h), r = rng(7);
  const hgt = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    hgt[y * w + x] = noise3(x / 22, y / 22, 0.5) * 0.7 + noise3(x / 7, y / 7, 3.1) * 0.3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const dx = hgt[y * w + (x + 1) % w] - hgt[y * w + (x - 1 + w) % w];
    const dy = hgt[((y + 1) % h) * w + x] - hgt[((y - 1 + h) % h) * w + x];
    const nx = -dx * 2.2, ny = -dy * 2.2, nz = 1, l = Math.hypot(nx, ny, nz);
    img.data[i * 4] = (nx / l * 0.5 + 0.5) * 255; img.data[i * 4 + 1] = (ny / l * 0.5 + 0.5) * 255;
    img.data[i * 4 + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, false);
// hueso esponjoso para el corte
const boneTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#e8d3ac'; g.fillRect(0, 0, w, h);
  const r = rng(42);
  for (let i = 0; i < 2600; i++) {
    const x = r() * w, y = r() * h, rad = 3 + Math.pow(r(), 3) * 26;
    const gr = g.createRadialGradient(x, y - rad * 0.3, rad * 0.1, x, y, rad);
    gr.addColorStop(0, 'rgba(150,105,60,0.95)'); gr.addColorStop(0.7, 'rgba(190,145,95,0.7)'); gr.addColorStop(1, 'rgba(232,211,172,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * (0.7 + r() * 0.5), r() * 3, 0, 6.3); g.fill();
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,245,225,${0.25 * r()})`; g.fillRect(r() * w, r() * h, 2, 2); }
});
const boneNormal = canvasTex(512, 512, (g, w, h) => {
  const img = g.createImageData(w, h), r = rng(3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = noise3(x / 9, y / 9, 1.7) - 0.5, m = noise3(x / 9 + 9, y / 9, 1.7) - 0.5;
    const i = (y * w + x) * 4; img.data[i] = 128 + n * 140; img.data[i + 1] = 128 + m * 140; img.data[i + 2] = 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, false);

// ---------- materiales ----------
const enamel = new THREE.MeshPhysicalMaterial({
  color: 0xf4ecdc, roughness: 0.26, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.12,
  sheen: 0.4, sheenColor: new THREE.Color(0xfff6e6), sheenRoughness: 0.5, vertexColors: true, envMapIntensity: 1.1,
});
const gumMat = new THREE.MeshPhysicalMaterial({
  color: 0xd86f78, roughness: 0.42, clearcoat: 1.0, clearcoatRoughness: 0.18,
  normalMap: gumNormal, normalScale: new THREE.Vector2(0.35, 0.35), sheen: 0.6, sheenColor: new THREE.Color(0xff9aa4),
  envMapIntensity: 0.9,
});
const boneMat = new THREE.MeshStandardMaterial({ map: boneTex, roughness: 0.85, normalMap: boneNormal, normalScale: new THREE.Vector2(0.6, 0.6) });
const boneSideMat = new THREE.MeshStandardMaterial({ color: 0xe9d6b2, roughness: 0.7 });

// ---------- geometría de dientes ----------
// Corona: esfera deformada con cúspides; raíces: conos curvados. Color por vértice: cuello amarillento.
function crownGeo(kind) {
  const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position;
  const cusps = {
    molar: [[0.42, 0.36], [-0.42, 0.36], [0.42, -0.36], [-0.42, -0.36], [0, 0.05]],
    premolar: [[0, 0.38], [0, -0.38]],
    canine: [[0, 0]],
    incisor: [],
  }[kind];
  const sx = { molar: 1, premolar: 0.78, canine: 0.6, incisor: 0.62 }[kind];
  const sz = { molar: 0.92, premolar: 0.82, canine: 0.62, incisor: 0.3 }[kind];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let { x, y, z } = v;
    if (y > 0) {
      if (kind === 'canine') { y = Math.pow(y, 0.75) * 1.05; x *= 1 - y * 0.55; z *= 1 - y * 0.45; }
      else if (kind === 'incisor') { y = Math.pow(y, 0.35) * 1.25; z *= 1 - y * 0.6; }
      else {
        // corona plana con cúspides
        y = Math.pow(y, 1.8) * 0.55 + 0.2 * (1 - Math.pow(1 - y, 4));
        let bump = 0;
        for (const [cx, cz] of cusps) bump += Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / 0.075);
        const top = sstep(0.35, 0.85, v.y);
        y += (bump * 0.2 - 0.07) * top;
        // surco central
        y -= Math.exp(-(x * x) / 0.01) * 0.05 * top * (kind === 'molar' ? 1 : 0.6);
        const bulge = 1 + 0.06 * (1 - top);
        x *= bulge; z *= bulge;
      }
    } else {
      // cuello: se estrecha hacia la raíz
      const t = -y;
      x *= 1 - 0.18 * t; z *= 1 - 0.16 * t; y *= 0.55;
    }
    x *= sx; z *= sz;
    // irregularidad sutil
    const n = noise3(v.x * 3 + 4, v.y * 3, v.z * 3) - 0.5;
    p.setXYZ(i, x * (1 + n * 0.03), y, z * (1 + n * 0.03));
  }
  g.computeVertexNormals();
  return g;
}
function rootGeo(kind) {
  const roots = kind === 'molar' ? [[-0.4, 0.1], [0.4, -0.08]] : [[0, 0]];
  const len = { molar: 1.9, premolar: 2.0, canine: 2.6, incisor: 2.1 }[kind];
  const rad = { molar: 0.5, premolar: 0.46, canine: 0.42, incisor: 0.32 }[kind];
  const parts = roots.map(([rx, bend]) => {
    const c = new THREE.CylinderGeometry(rad, rad * 0.4, len, 28, 24, false);
    const p = c.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i); const t = (len / 2 - y) / len; // 0 arriba, 1 punta
      const r = Math.pow(1 - t, 0.5) * 0.15 + 0.85;
      p.setXYZ(i, p.getX(i) * r + rx + bend * t * t * 1.5 - rx * t * 0.25, y - len / 2 - 0.35, p.getZ(i) * r * (kind === 'incisor' ? 0.75 : 1));
    }
    c.computeVertexNormals();
    return c;
  });
  return parts.length > 1 ? mergeGeometries(parts) : parts[0];
}
function colorize(g, neckY) {
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const white = new THREE.Color(0xfbf6ec), neck = new THREE.Color(0xe7cf9f), root = new THREE.Color(0xe2c79a);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > neckY) c.copy(neck).lerp(white, sstep(neckY, neckY + 0.7, y));
    else c.copy(root);
    const n = noise3(p.getX(i) * 6, y * 6, p.getZ(i) * 6) * 0.06;
    col[i * 3] = c.r - n; col[i * 3 + 1] = c.g - n; col[i * 3 + 2] = c.b - n * 1.3;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const geoCache = {};
function toothGeo(kind) {
  if (!geoCache[kind]) {
    const c = crownGeo(kind), r = rootGeo(kind);
    c.deleteAttribute('uv'); r.deleteAttribute('uv');
    const m = mergeGeometries([c.toNonIndexed(), r.toNonIndexed()]);
    geoCache[kind] = colorize(m, -0.45);
  }
  return geoCache[kind];
}
function makeTooth(kind, mat = enamel) {
  const m = new THREE.Mesh(toothGeo(kind), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------- luces comunes ----------
function addLights(scene, warm = false) {
  scene.environment = envTex;
  const key = new THREE.DirectionalLight(warm ? 0xffd9a8 : 0xfff3e6, warm ? 2.6 : 2.2);
  key.position.set(4, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8;
  key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.0005; key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(warm ? 0xffb070 : 0xbfd8ff, 1.3); rim.position.set(-6, 4, -7); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfff0f0, 0x502530, 0.45));
}

// ---------- arcada dental (escenas A, B, C) ----------
// Se encuadra solo el sector de atrás (premolares, molares y la rama de la mandíbula),
// con la fila de dientes en vertical para aprovechar el formato 9:16.
const ARCH_TEETH = ['incisor', 'incisor', 'canine', 'premolar', 'premolar', 'molar', 'molar', 'molar'];
const TOOTH_W = { incisor: 0.95, canine: 1.0, premolar: 1.25, molar: 1.62 };
const TOOTH_SC = { incisor: 0.6, canine: 0.6, premolar: 0.68, molar: 0.8 };
const GUM_R = 1.3, TOOTH_Y = 0.5;
const gumArchMat = gumMat.clone(); gumArchMat.vertexColors = true; gumArchMat.color.set(0xffffff); gumArchMat.sheen = 0.25;
function archPoint(theta, A, B) { return new THREE.Vector3(A * Math.sin(theta), 0, -B * Math.cos(theta) + B); }
class Arch {
  constructor(scene, A = 5.4, B = 8.0) {
    this.A = A; this.B = B;
    const N = 600, thMax = 1.75; this.pts = []; this.acc = [0];
    for (let i = 0; i <= N; i++) this.pts.push(archPoint((i / N) * thMax, A, B));
    for (let i = 1; i <= N; i++) this.acc.push(this.acc[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
    this.N = N;
    this.group = new THREE.Group(); scene.add(this.group);
    this.teeth = [];
    for (const side of [-1, 1]) ARCH_TEETH.forEach((k, i) => {
      const t = makeTooth(k); t.userData = { side, i, kind: k }; this.group.add(t); this.teeth.push(t);
    });
    this.wisdom = this.teeth.find(t => t.userData.side > 0 && t.userData.i === 7);
    this.gum = new THREE.Mesh(new THREE.BufferGeometry(), gumArchMat); this.gum.receiveShadow = true; this.group.add(this.gum);
    // rama de la mandíbula: el "muro" del fondo, cubierto de encía
    this.ramus = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), gumMat);
    this.ramus.receiveShadow = true; this.ramus.castShadow = true; this.group.add(this.ramus);
    this.ramusL = this.ramus.clone(); this.group.add(this.ramusL);
  }
  at(s) {
    const { acc, pts, N } = this; s = clamp(s, 0, acc[N]);
    let lo = 1, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; if (acc[m] < s) lo = m + 1; else hi = m; }
    const f = (s - acc[lo - 1]) / (acc[lo] - acc[lo - 1] || 1); return pts[lo - 1].clone().lerp(pts[lo], f);
  }
  tan(s) { return this.at(s + 0.05).sub(this.at(s - 0.05)).normalize(); }
  out(s) { const p = this.at(s); return new THREE.Vector3(p.x, 0, p.z - this.B).normalize(); }
  nominal(i) { let s = 0.48; for (let j = 0; j < i; j++) s += (TOOTH_W[ARCH_TEETH[j]] + TOOTH_W[ARCH_TEETH[j + 1]]) / 2; return s; }
  // wallS: dónde empieza la rama; erupt 0..1; inflam 0..1 (encía roja e hinchada)
  update({ wallS, erupt = 1, inflam = 0 }) {
    const sW = this.nominal(7);
    const free = wallS - 1.05 - sW;           // espacio libre detrás de la muela del juicio
    const over = Math.max(0, -free);          // cuánto le falta
    const sWis = sW - Math.min(over, 0.55);   // la empujan hacia adelante un poco...
    const tilt = Math.min(1.0, Math.max(0, over - 0.55) * 1.4 + over * 0.35); // ...y el resto la inclina
    const wisPos = this.at(sWis);
    // encía: tubo achatado que sigue la arcada, con color por vértice (rojo cerca de la muela)
    const spineL = wallS + 0.4;
    const cps = []; for (let i = -24; i <= 24; i++) { const q = this.at(Math.abs(i) / 24 * spineL); q.x *= Math.sign(i) || 1; cps.push(q); }
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cps), 320, GUM_R, 48, false);
    const p = tube.attributes.position, col = new Float32Array(p.count * 3);
    const pink = new THREE.Color(0xe07f88), red = new THREE.Color(0xb8222f), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      y = y > 0 ? y * 0.55 - 0.3 : y * 0.9 - 0.3;
      const d2 = (x - wisPos.x) ** 2 + (z - wisPos.z) ** 2;
      const k = inflam * Math.exp(-d2 / 1.7);
      y += k * 0.22 * clamp(y + 0.6);
      p.setXYZ(i, x, y, z);
      const n = noise3(x * 2, y * 2, z * 2) * 0.08;
      c.copy(pink).lerp(red, clamp(k * 1.5)); col[i * 3] = c.r - n; col[i * 3 + 1] = c.g - n; col[i * 3 + 2] = c.b - n;
    }
    tube.setAttribute('color', new THREE.BufferAttribute(col, 3));
    tube.computeVertexNormals();
    this.gum.geometry.dispose(); this.gum.geometry = tube;
    // rama
    for (const [m, sd] of [[this.ramus, 1], [this.ramusL, -1]]) {
      const q = this.at(wallS + 1.6), d = this.tan(wallS + 1.6); q.x *= sd; d.x *= sd;
      m.position.set(q.x, -0.05, q.z);
      m.rotation.set(0, Math.atan2(d.x, d.z), 0, 'YXZ');
      m.scale.set(1.7, 0.62, 2.8);
    }
    for (const t of this.teeth) {
      const { side, i, kind } = t.userData;
      const isW = i === 7;
      const s = isW ? sWis : this.nominal(i) - (i === 6 ? Math.max(0, over - 0.55) * 0.12 : 0);
      const q = this.at(s), d = this.tan(s); q.x *= side; d.x *= side;
      t.position.set(q.x, TOOTH_Y, q.z);
      const yaw = Math.atan2(d.x, d.z);
      t.rotation.set(0, kind === 'incisor' ? yaw + Math.PI / 2 : yaw, 0, 'YXZ');
      t.scale.setScalar(TOOTH_SC[kind]);
      if (isW) {
        t.position.y = lerp(-0.75, TOOTH_Y, erupt) - tilt * 0.35;
        t.rotation.x = tilt;   // cabecea hacia adelante, contra la vecina
      }
    }
    return { wisPos, tan: this.tan(sWis), out: this.out(sWis) };
  }
}

// ---------- ESCENA A: primer plano, la muela asoma con la encía roja ----------
const sceneA = new THREE.Scene();
sceneA.background = gradientBg('#6b2430', '#240a10');
addLights(sceneA);
const archA = new Arch(sceneA);
const camA = new THREE.PerspectiveCamera(34, W / H, 0.05, 100);

// ---------- ESCENA B/C: sector de atrás visto desde arriba ----------
const sceneB = new THREE.Scene();
const bgWarm = gradientBg('#f0b368', '#8a4524'), bgCool = gradientBg('#8ec8f2', '#e3f2fd');
sceneB.background = bgWarm;
addLights(sceneB, true);
const archB = new Arch(sceneB);
const camB = new THREE.PerspectiveCamera(34, W / H, 0.1, 200);

// ---------- ESCENA D: corte del hueso con las muelas medio incrustadas ----------
const sceneD = new THREE.Scene();
sceneD.background = gradientBg('#8cc6f2', '#dff0fc');
addLights(sceneD);
const boneBlock = new THREE.Mesh(new THREE.BoxGeometry(11, 12, 4, 1, 1, 1),
  [boneSideMat, boneSideMat, boneSideMat, boneSideMat, boneMat, boneSideMat]);
boneBlock.position.set(0.3, -6.25, -2); boneBlock.receiveShadow = true; sceneD.add(boneBlock);
boneTex.repeat.set(1.25, 1.35);
// encía encima del hueso
const gumD = new THREE.Mesh(new THREE.CapsuleGeometry(1, 8.4, 16, 64), gumMat);
gumD.rotation.z = Math.PI / 2; gumD.scale.set(0.78, 1.15, 1.25); gumD.position.set(0.3, -0.15, -1.0);
gumD.receiveShadow = true; sceneD.add(gumD);
const molarD1 = makeTooth('molar'); molarD1.position.set(-2.7, 0.25, 0); molarD1.scale.setScalar(1.1); sceneD.add(molarD1);
const molarD2 = makeTooth('molar'); molarD2.position.set(-0.55, 0.25, 0); molarD2.scale.setScalar(1.1); sceneD.add(molarD2);
const wisdomD = makeTooth('molar'); wisdomD.scale.setScalar(1.1); sceneD.add(wisdomD);
// sombra de contacto donde los dientes entran al hueso
const aoTex = canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(90,50,20,0.55)'); gr.addColorStop(1, 'rgba(90,50,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
for (const m of [molarD1, molarD2, wisdomD]) {
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
  ao.position.z = 0.01; sceneD.add(ao); m.userData.ao = ao;
}
const glowTex = canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,70,55,1)'); gr.addColorStop(0.4, 'rgba(235,35,45,0.5)'); gr.addColorStop(1, 'rgba(200,0,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.NormalBlending, depthTest: false }));
glow.scale.setScalar(3.0); sceneD.add(glow);
const camD = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);

// ---------- post (profundidad de campo) ----------
function makeComposer(scene, cam) {
  const c = new EffectComposer(renderer); c.setPixelRatio(1); c.setSize(W, H);
  c.addPass(new RenderPass(scene, cam));
  const bokeh = new BokehPass(scene, cam, { focus: 8, aperture: 0.002, maxblur: 0.01 });
  c.addPass(bokeh); c.addPass(new OutputPass());
  return { c, bokeh };
}
const compA = makeComposer(sceneA, camA), compB = makeComposer(sceneB, camB), compD = makeComposer(sceneD, camD);

// ---------- línea de tiempo ----------
const T = { A: [0, 3.25], B: [3.25, 7.3], C: [7.3, 9.05], D: [9.05, 12.6] };
const words = window.PALABRAS || [];
const sub = document.getElementById('sub');
const flash = document.getElementById('flash');
const ACCENT = new Set(['muelas', 'juicio', 'antepasados', 'enormes', 'chica', 'atrapada', 'empujando']);

function setCaption(t) {
  const vt = t - VOICE_OFFSET;
  let cur = null;
  for (let i = 0; i < words.length; i++) {
    const w = words[i], next = words[i + 1];
    const end = next ? Math.min(next.s, w.e + 0.45) : w.e + 0.6;
    if (vt >= w.s - 0.03 && vt < end) cur = { ...w, k: i };
  }
  if (cur) {
    const raw = cur.w.replace(/[.,]/g, '');
    let text = raw;
    const prev = words[cur.k - 1];
    if (prev && prev.w.replace(/[.,]/g, '').length <= 3 && !/[.,]/.test(prev.w) && vt - prev.s < 0.7) text = prev.w + ' ' + raw;
    const age = vt - cur.s;
    const pop = 0.82 + 0.18 * sstep(0, 0.12, age) + 0.05 * Math.sin(clamp(age / 0.18) * Math.PI);
    sub.textContent = text.toLowerCase();
    sub.style.transform = `translate(-50%,-50%) scale(${pop})`;
    sub.style.color = ACCENT.has(raw.toLowerCase()) ? '#ffd54a' : '#ffffff';
    sub.style.opacity = 1;
  } else sub.style.opacity = 0;
}
function shake(t, at, amp = 0.06) { const d = t - at; if (d < 0 || d > 0.25) return 0; return amp * Math.sign(Math.sin(d * 120)) * (1 - d / 0.25); }
const UP = new THREE.Vector3(0, 1, 0);

window.renderFrame = (f) => {
  const t = f / FPS;
  setCaption(t);
  let fl = 0; for (const c of [T.B[0], T.C[0], T.D[0]]) { const d = t - c; if (d >= 0 && d < 0.2) fl = Math.max(fl, 1 - d / 0.2); }
  flash.style.opacity = fl * 0.85;
  const wallRoomy = archB.nominal(7) + 1.05 + 1.7;   // antepasados: sobra lugar
  const wallTight = archB.nominal(7) + 1.05 - 1.25;  // hoy: falta lugar

  if (t < T.A[1]) {
    const u = (t - T.A[0]) / (T.A[1] - T.A[0]);
    const { wisPos, tan, out } = archA.update({ wallS: archA.nominal(7) + 1.05 + 0.15, erupt: lerp(0.3, 0.9, sstep(0.1, 0.65, u)), inflam: sstep(0.2, 0.7, u) });
    // cámara: desde adelante y afuera, mirando la muela que asoma, se acerca despacio
    const target = wisPos.clone().setY(0.55).addScaledVector(tan, -0.4);
    const dist = lerp(8.6, 6.6, sstep(0, 1, u));
    camA.position.copy(target).addScaledVector(tan, -dist * 0.55).addScaledVector(out, dist * 0.35).addScaledVector(UP, dist * 0.78);
    camA.up.copy(UP); camA.lookAt(target);
    camA.rotation.z += lerp(-0.06, 0.02, u) + shake(t, 2.62, 0.012);
    compA.bokeh.uniforms.focus.value = camA.position.distanceTo(target);
    compA.bokeh.uniforms.aperture.value = 0.003;
    compA.c.render();
  } else if (t < T.C[1]) {
    const inB = t < T.B[1];
    const u = inB ? (t - T.B[0]) / (T.B[1] - T.B[0]) : (t - T.C[0]) / (T.C[1] - T.C[0]);
    let wallS, ang;
    if (inB) { sceneB.background = bgWarm; wallS = wallRoomy; ang = lerp(0.55, 0.4, u); }
    else { sceneB.background = bgCool; wallS = lerp(wallRoomy, wallTight, sstep(0.08, 0.7, u)); ang = lerp(0.4, 0.33, u); }
    archB.update({ wallS, erupt: 1 });
    // encuadre fijo sobre el sector posterior; la fila de dientes queda vertical en pantalla
    const sMid = archB.nominal(6) + 0.6;
    const mid = archB.at(sMid); const tn = archB.tan(sMid), ou = archB.out(sMid);
    const h = inB ? lerp(15.5, 13.5, u) : lerp(13.5, 12.6, u);
    camB.position.copy(mid).addScaledVector(UP, h).addScaledVector(tn, -h * ang).addScaledVector(ou, h * 0.18);
    camB.up.copy(tn); camB.lookAt(mid.clone().addScaledVector(tn, 0.4).setY(0.3));
    camB.rotation.z += inB ? 0 : shake(t, T.C[0] + 1.15, 0.02);
    compB.bokeh.uniforms.aperture.value = 0.0004;
    compB.bokeh.uniforms.focus.value = h;
    compB.c.render();
  } else {
    const u = (t - T.D[0]) / (T.D[1] - T.D[0]);
    const push = sstep(0.2, 0.42, u) * 0.22 + 0.035 * Math.sin(t * 9) * sstep(0.3, 0.5, u);
    wisdomD.position.set(2.45 - push, -2.1, 0);
    wisdomD.rotation.set(0, 0, 0.95 + push * 0.5);
    molarD2.rotation.z = -push * 0.12;
    for (const m of [molarD1, molarD2, wisdomD]) { const ao = m.userData.ao; ao.position.set(m.position.x, m.position.y - 0.5, 0.02); ao.scale.set(3.2, 4.2, 1); ao.rotation.z = m.rotation.z; }
    glow.position.set(0.75, -1.3, 1.2);
    glow.material.opacity = sstep(0.22, 0.45, u) * (0.75 + 0.25 * Math.sin(t * 10));
    const cz = lerp(25, 22, sstep(0, 1, u));
    camD.position.set(lerp(0.9, 0.6, u), lerp(-0.2, -0.6, u), cz);
    camD.up.copy(UP); camD.lookAt(0.35, -1.6, 0);
    camD.rotation.z += lerp(0.03, 0, u) + shake(t, T.D[0] + 0.9, 0.012);
    compD.bokeh.uniforms.aperture.value = 0.0002;
    compD.bokeh.uniforms.focus.value = cz;
    compD.c.render();
  }
  return true;
};
window.TOTAL_FRAMES = TOTAL_FRAMES;
window.READY = true;

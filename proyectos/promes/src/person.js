// Personajes de proporciones realistas con cabeza esculpida y cara pintada.
import { THREE, canvasTex, blob, rng, clamp, ease } from './engine.js';

const INK = 0x120c0c;
const olCache = new Map();
function olMat(th) {
  if (olCache.has(th)) return olCache.get(th);
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${th.toFixed(4)};`); };
  olCache.set(th, m); return m;
}
const ink = (m, th = 0.0055) => { const o = new THREE.Mesh(m.geometry, olMat(th)); m.add(o); return m; };
export const smat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o });

function mesh(geo, material, parent, th = 0.0055) { const m = new THREE.Mesh(geo, material); if (th) ink(m, th); if (parent) parent.add(m); return m; }
function taper(r0, r1, len, material, parent, y, seg = 20) {
  const m = mesh(new THREE.CylinderGeometry(r1, r0, len, seg, 1), material, parent); m.position.y = y; return m;
}
function lathe(profile, material, parent, sz = 1, seg = 32) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const m = mesh(g, material, parent); m.scale.z = sz; return m;
}
const ball = (r, material, parent, x = 0, y = 0, z = 0, th = 0.0045) => { const m = mesh(new THREE.SphereGeometry(r, 20, 14), material, parent, th); m.position.set(x, y, z); return m; };

// ---------- cabeza esculpida ----------
const gauss = (d2, s) => Math.exp(-d2 / (2 * s * s));
function headGeometry(r, f) {
  const g = new THREE.SphereGeometry(r, 64, 48);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(r);
    let { x, y, z } = v;
    const front = Math.max(0, z);
    // forma general
    x *= f.w; y *= 1.05; z *= 0.98;
    if (z < 0) z *= 1.06; // occipital
    // mandíbula: la parte baja se estrecha y avanza
    { const t0 = clamp((-y + 0.05) / 1.0); const k = t0 * t0 * (3 - 2 * t0); x *= 1 - f.jawNarrow * k; z = z * (1 - 0.22 * k) + 0.08 * k * front; }
    // sienes ligeramente planas
    if (Math.abs(x) > 0.55 && y > -0.1) x *= 0.97;
    // nariz
    const ny = y + 0.1;
    z += f.nose.proj * gauss(x * x, 0.075 * f.nose.w) * gauss(ny * ny, f.nose.len) * front * (1 + 0.6 * clamp(-ny * 3, 0, 1));
    // aletas de la nariz
    for (const s of [-1, 1]) z += 0.05 * f.nose.w * gauss((x - s * 0.12 * f.nose.w) ** 2 + (y + 0.24) ** 2, 0.06) * front;
    // arco de las cejas
    z += f.brow * gauss((y - 0.22) ** 2, 0.06) * gauss(x * x, 0.42) * front;
    // cuencas de los ojos
    for (const s of [-1, 1]) z -= 0.05 * gauss((x - s * 0.33) ** 2 + (y - 0.06) ** 2, 0.11) * front;
    // pómulos
    for (const s of [-1, 1]) { const d = (x - s * 0.5) ** 2 + (y + 0.08) ** 2; z += f.cheek * gauss(d, 0.13) * front; x += s * f.cheek * 0.5 * gauss(d, 0.15); }
    // labios
    z += f.lips * gauss(x * x * 1.6 + (y + 0.44) ** 2, 0.09) * front;
    // mentón
    z += f.chin * gauss(x * x + (y + 0.78) ** 2, 0.16) * front;
    p.setXYZ(i, x * r, y * r, z * r);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- pintura de la cara (UV equirectangular, frente en u=0.25) ----------
const FX = 256, EY = 246; // centro de la cara en el lienzo 1024x512
function hex(c) { return '#' + new THREE.Color(c).getHexString(); }
function shade(c, k) { const col = new THREE.Color(c); col.multiplyScalar(k); return '#' + col.getHexString(); }
function paintFace(c, f, expr) {
  const W = 1024, H = 512, g = c;
  const D = 1024 / 360; // píxeles por grado alrededor de la cabeza
  const skin = hex(f.skin), dk = shade(f.skin, 0.72), dk2 = shade(f.skin, 0.52);
  g.fillStyle = skin; g.fillRect(0, 0, W, H);
  let gr = g.createLinearGradient(0, 120, 0, 470); gr.addColorStop(0, 'rgba(255,255,255,0.07)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.2)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const soft = (x, y, rx, ry, col, a) => { const R = Math.max(rx, ry); const rg = g.createRadialGradient(0, 0, 0, 0, 0, R); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(rx / R, ry / R); g.fillStyle = rg; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); };
  const r = rng(f.seed || 3);
  // pelo rapado (degradado) en lados y nuca: puntitos suaves
  const stubbleRegion = (path, dens, alpha, col) => { g.save(); path(); g.clip(); for (let i = 0; i < dens; i++) { const x = r() * W, y = r() * H; g.fillStyle = `rgba(${col},${alpha * (0.5 + r() * 0.5)})`; g.fillRect(x, y, 2, 3); } g.restore(); };
  if (f.fade) {
    const fadePath = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 235);
      g.bezierCurveTo(900, 262, 640, 262, FX + 256, 205); // nuca → oreja
      g.lineTo(FX + 222, 200); g.lineTo(FX + 214, 262); g.lineTo(FX + 200, 262); g.lineTo(FX + 196, 196); // patilla
      g.quadraticCurveTo(FX + 120, 150, FX + 60, 156); g.quadraticCurveTo(FX, 150, FX - 60, 156); g.quadraticCurveTo(FX - 120, 150, FX - 196, 196);
      g.lineTo(FX - 200, 262); g.lineTo(FX - 214, 262); g.lineTo(FX - 222, 200); g.lineTo(0, 205); g.closePath(); };
    g.save(); fadePath(); g.clip(); g.fillStyle = 'rgba(15,10,9,0.42)'; g.fillRect(0, 0, W, H); g.restore();
    stubbleRegion(fadePath, 9000, 0.55, '10,7,6');
  }
  // sombras: cuencas, lados de la nariz, bajo el labio, mejillas
  for (const s of [-1, 1]) { soft(FX + s * 24 * D, EY - 2, 44, 24, dk2, 0.5); soft(FX + s * 30 * D, EY + 58, 50, 34, dk, 0.25); soft(FX + s * 8 * D, EY + 42, 14, 30, dk2, 0.3); }
  soft(FX, EY + 118, 30, 12, dk2, 0.35);
  soft(FX, EY - 70, 120, 40, 'rgba(255,255,255,1)', 0.05);
  if (f.wrinkles) { g.strokeStyle = 'rgba(60,30,20,0.32)'; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(FX + s * 26, EY + 62); g.quadraticCurveTo(FX + s * 44, EY + 90, FX + s * 40, EY + 112); g.stroke(); g.beginPath(); g.moveTo(FX + s * 92, EY - 4); g.lineTo(FX + s * 104, EY - 10); g.moveTo(FX + s * 92, EY + 4); g.lineTo(FX + s * 104, EY + 6); g.stroke(); } for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(FX - 60, EY - 66 - k * 12); g.quadraticCurveTo(FX, EY - 72 - k * 12, FX + 60, EY - 66 - k * 12); g.stroke(); } }
  // barba
  const beardPath = () => { g.beginPath();
    g.moveTo(FX - 222, EY - 30); g.lineTo(FX - 205, EY + 34); g.quadraticCurveTo(FX - 140, EY + 60, FX - 52, EY + 78);
    g.quadraticCurveTo(FX - 30, EY + 66, FX, EY + 70); g.quadraticCurveTo(FX + 30, EY + 66, FX + 52, EY + 78);
    g.quadraticCurveTo(FX + 140, EY + 60, FX + 205, EY + 34); g.lineTo(FX + 222, EY - 30);
    g.lineTo(FX + 240, EY + 120); g.quadraticCurveTo(FX + 150, EY + 205, FX, EY + 212); g.quadraticCurveTo(FX - 150, EY + 205, FX - 240, EY + 120); g.closePath(); };
  if (f.beard) {
    g.save(); g.filter = 'blur(5px)'; beardPath(); g.fillStyle = f.beardColor || 'rgba(12,8,7,0.62)'; g.fill(); g.restore(); g.save(); beardPath(); g.clip();
    for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.25})`; g.fillRect(FX - 250 + r() * 500, EY - 40 + r() * 260, 2, 3); }
    g.restore();
  } else if (f.stubble) { stubbleRegion(beardPath, 5000, 0.22, '30,25,22'); }
  // ojos
  const closed = expr === 'blink';
  const brow = { angry: [12, -6], serious: [6, -2], sad: [-10, 8], shout: [8, -4], smile: [-3, 0], talk: [0, 0] }[expr] || [0, 0];
  const ex = 23 * D;
  for (const s of [-1, 1]) {
    const cx = FX + s * ex, cy = EY;
    const ew = 22 * (f.eyeW || 1), eh = (expr === 'sad' ? 7 : expr === 'shout' || expr === 'angry' ? 8 : 9.5) * (f.eyeH || 1);
    if (closed) { g.strokeStyle = '#1a0e0c'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - ew, cy + 2); g.quadraticCurveTo(cx, cy + 7, cx + ew, cy + 2); g.stroke(); }
    else {
      const inner = cx - s * ew, outer = cx + s * ew;
      g.save(); g.beginPath(); g.moveTo(inner, cy + 1); g.bezierCurveTo(cx - s * ew * 0.4, cy - eh * 1.5, cx + s * ew * 0.5, cy - eh * 1.4, outer, cy - 2);
      g.bezierCurveTo(cx + s * ew * 0.4, cy + eh * 1.1, cx - s * ew * 0.4, cy + eh * 1.1, inner, cy + 1); g.closePath();
      g.fillStyle = '#e8e0d4'; g.fill(); g.clip();
      const ix = cx + (f.look || 0) * 5;
      g.fillStyle = f.iris || '#3a2414'; g.beginPath(); g.arc(ix, cy - 1, eh * 1.1, 0, 7); g.fill();
      g.fillStyle = '#0a0605'; g.beginPath(); g.arc(ix, cy - 1, eh * 0.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(cx - ew, cy - eh * 1.7, ew * 2, eh * 0.9);
      g.restore();
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(ix + 3, cy - 4, 2.2, 0, 7); g.fill();
      g.strokeStyle = '#100806'; g.lineWidth = 4.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(inner, cy + 1); g.bezierCurveTo(cx - s * ew * 0.4, cy - eh * 1.55, cx + s * ew * 0.5, cy - eh * 1.45, outer + s * 3, cy - 1); g.stroke();
      g.strokeStyle = dk2; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx - s * ew * 0.7, cy - eh * 1.9); g.quadraticCurveTo(cx, cy - eh * 2.5, cx + s * ew * 0.9, cy - eh * 1.6); g.stroke();
      g.strokeStyle = 'rgba(30,15,10,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - s * ew * 0.7, cy + eh * 0.9); g.quadraticCurveTo(cx, cy + eh * 1.4, cx + s * ew * 0.9, cy + eh * 0.5); g.stroke();
    }
    g.fillStyle = f.browColor || '#100806';
    const bx0 = cx - s * 26, bx1 = cx + s * 32, by = cy - 30 - (f.browH || 0), bt = f.browThick || 10;
    g.beginPath(); g.moveTo(bx0, by + brow[0] * 0.5 + 3); g.quadraticCurveTo(cx, by - 8 + brow[1], bx1, by + 5 - brow[0] * 0.3);
    g.lineTo(bx1, by + 9 - brow[0] * 0.3); g.quadraticCurveTo(cx, by + 1 + brow[1] + bt * 0.4, bx0, by + brow[0] * 0.5 + 3 + bt); g.closePath(); g.fill();
    for (let i = 0; i < 40; i++) { const t = r(); g.fillRect(bx0 + (bx1 - bx0) * t, by + brow[0] * 0.5 * (1 - t) - 4 + r() * (bt + 2), 2, 4); }
  }
  // nariz: fosas y aletas
  const nw = 9 * D * (f.nose.w || 1) * 0.55;
  g.fillStyle = 'rgba(18,7,5,0.8)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(FX + s * nw * 0.55, EY + 64, 6, 3.5, s * 0.35, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(30,12,8,0.5)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(FX + s * nw, EY + 58, 7, 10, 0, s > 0 ? -1.6 : 1.6, s > 0 ? 1.6 : 4.7); g.stroke(); }
  soft(FX, EY + 52, 12, 8, 'rgba(255,255,255,1)', 0.08);
  // boca
  const lw = 34 * (f.mouthW || 1), my = EY + 96, lipC = f.lipColor || shade(f.skin, 0.66), lipL = f.lipLow || shade(f.skin, 0.84), lt = f.lipThick || 1;
  if (expr === 'shout' || expr === 'talk') {
    const oh = expr === 'shout' ? 26 : 9;
    g.fillStyle = '#2a0a0a'; g.beginPath(); g.moveTo(FX - lw, my); g.quadraticCurveTo(FX, my - 8, FX + lw, my); g.quadraticCurveTo(FX, my + oh * 1.6, FX - lw, my); g.fill();
    g.fillStyle = '#ece4d6'; g.fillRect(FX - lw * 0.6, my - 3, lw * 1.2, expr === 'shout' ? 8 : 5);
    g.strokeStyle = lipC; g.lineWidth = 6 * lt; g.beginPath(); g.moveTo(FX - lw, my); g.quadraticCurveTo(FX, my - 9, FX + lw, my); g.stroke();
    g.strokeStyle = lipL; g.lineWidth = 7 * lt; g.beginPath(); g.moveTo(FX - lw * 0.9, my + 2); g.quadraticCurveTo(FX, my + oh * 1.6 + 4, FX + lw * 0.9, my + 2); g.stroke();
  } else {
    const cv = { smile: -9, sad: 6, angry: 3, serious: 1 }[expr] || 0;
    g.fillStyle = lipC; g.beginPath(); g.moveTo(FX - lw, my + cv); g.quadraticCurveTo(FX - lw * 0.45, my - 12 * lt, FX, my - 6 * lt); g.quadraticCurveTo(FX + lw * 0.45, my - 12 * lt, FX + lw, my + cv); g.quadraticCurveTo(FX, my + 2, FX - lw, my + cv); g.fill();
    g.fillStyle = lipL; g.beginPath(); g.moveTo(FX - lw * 0.92, my + cv + 1); g.quadraticCurveTo(FX, my + 2 - cv * 0.3, FX + lw * 0.92, my + cv + 1); g.quadraticCurveTo(FX, my + 17 * lt, FX - lw * 0.92, my + cv + 1); g.fill();
    g.strokeStyle = 'rgba(25,8,6,0.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(FX - lw, my + cv); g.quadraticCurveTo(FX, my + 2 - cv * 0.4, FX + lw, my + cv); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.ellipse(FX, my + 8 * lt, lw * 0.4, 3, 0, 0, 7); g.fill();
  }
  // orejas: sombra en los lados (a 90°)
  for (const s of [-1, 1]) soft(FX + s * 256, EY + 20, 26, 40, dk2, 0.45);
}

function hairEdge(u, f) {
  const front = f.hairline ?? 150, side = f.hairSide ?? 170, back = f.hairBack ?? 190;
  const d = Math.abs(((u - 0.25 + 1.5) % 1) - 0.5) * 2;
  return d < 0.35 ? front + (side - front) * (d / 0.35) ** 2 : side + (back - side) * ((d - 0.35) / 0.65);
}
function paintHair(c, f) {
  const W = 1024, H = 512;
  c.clearRect(0, 0, W, H);
  const col = hex(f.hair ?? 0x111014);
  // máscara del pelo: línea frontal alta, baja hacia atrás
  c.fillStyle = col;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0);
  const front = f.hairline ?? 150, side = f.hairSide ?? 170, back = f.hairBack ?? 190;
  const pts = [];
  for (let x = 0; x <= W; x += 8) pts.push([x, hairEdge(x / W, f)]);
  for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
  // textura de mechones / rizos
  const r = rng(f.seed || 9);
  for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * (back + 10); c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.18)'; c.fillRect(x, y, f.curly ? 4 : 2, f.curly ? 4 : 7); }
  // canas
  if (f.grey) { for (let i = 0; i < 1500; i++) { c.fillStyle = 'rgba(235,235,235,0.35)'; c.fillRect(r() * W, r() * (back + 10), 2, 6); } }
}

const FACE_DEF = {
  skin: 0x8a5638, w: 0.86, jawNarrow: 0.22, nose: { w: 1, len: 0.17, proj: 0.16 }, brow: 0.04, cheek: 0.025, lips: 0.035, chin: 0.05,
  hair: 0x111014, hairVol: 0.012,
};
export const FACES = {
  promes: { skin: 0x7b4a2f, w: 0.9, jawNarrow: 0.14, nose: { w: 1.45, len: 0.15, proj: 0.15 }, lips: 0.06, lipThick: 1.35, mouthW: 1.12, chin: 0.06, cheek: 0.03, beard: true, fade: true, hairline: 166, hairSide: 140, hairBack: 120, hairVol: 0.017, curly: true, browThick: 11, eyeH: 0.95, earring: true, tattoos: true, iris: '#2a160c', seed: 4 },
  promesKid: { skin: 0x7b4a2f, w: 0.9, jawNarrow: 0.15, nose: { w: 1.3, len: 0.13, proj: 0.12 }, lips: 0.05, lipThick: 1.2, chin: 0.04, fade: true, hairline: 150, hairSide: 150, hairBack: 140, hairVol: 0.016, curly: true, eyeW: 1.1, eyeH: 1.15 },
  coach: { skin: 0xd9a988, jawNarrow: 0.2, nose: { w: 1.05, len: 0.2, proj: 0.2 }, hair: 0x8a8a8a, hairline: 128, hairSide: 175, hairBack: 200, grey: true, stubble: true, wrinkles: true, browColor: '#6a6a6a', iris: '#4a6a8a' },
  judge: { skin: 0xe3b596, jawNarrow: 0.25, nose: { w: 1.0, len: 0.22, proj: 0.22 }, hair: 0xc8c8c8, hairline: 120, hairSide: 180, hairBack: 205, grey: true, wrinkles: true, browColor: '#9a9a9a', iris: '#5a7a9a', hairVol: 0.02 },
  pros: { skin: 0xe0b293, jawNarrow: 0.3, w: 0.84, nose: { w: 0.85, len: 0.17, proj: 0.17 }, hair: 0x3a2416, hairline: 135, hairSide: 230, hairBack: 330, hairVol: 0.02, lipColor: '#a04a48', lipLow: '#b85a58', iris: '#5a3a20', browThick: 7 },
  cop: { skin: 0xa8784f, nose: { w: 1.15, len: 0.18, proj: 0.17 }, beard: true, beardColor: 'rgba(20,12,10,0.7)', hair: 0x111, hairline: 140 },
  officer: { skin: 0xdcae8c, nose: { w: 1.0, len: 0.18, proj: 0.18 }, hair: 0x5a3a22, stubble: true, iris: '#3a5a7a' },
  agent: { skin: 0xe8bea0, w: 0.84, jawNarrow: 0.3, nose: { w: 0.85, len: 0.16, proj: 0.16 }, hair: 0x7a4a26, hairline: 135, hairSide: 220, hairBack: 300, lipColor: '#b0605a', browThick: 7 },
  cousin: { skin: 0x5e3826, nose: { w: 1.35, len: 0.16, proj: 0.15 }, lips: 0.055, lipThick: 1.3, fade: true, hairline: 150, hairVol: 0.012, stubble: true, curly: true },
  fam1: { skin: 0x7a4a30, nose: { w: 1.3, len: 0.15, proj: 0.14 }, lips: 0.05, hairline: 140, hairSide: 230, hairBack: 300, curly: true, hairVol: 0.03, lipColor: '#6a3028' },
  fam2: { skin: 0x5a3622, nose: { w: 1.4, len: 0.16, proj: 0.15 }, lips: 0.05, beard: true, fade: true, curly: true },
  fam3: { skin: 0x8a5a3c, nose: { w: 1.2, len: 0.15, proj: 0.14 }, hairline: 140, hairSide: 230, hairBack: 320, curly: true, hairVol: 0.035, lipColor: '#7a3530' },
  rival: { skin: 0xdcae8c, nose: { w: 1.0, len: 0.18, proj: 0.18 }, hair: 0x5a3a20, stubble: true },
};

const texCache = new Map();
function faceTexture(key, f, expr) {
  const k = key + ':' + expr; if (texCache.has(k)) return texCache.get(k);
  const t = canvasTex(1024, 512, (c) => paintFace(c, f, expr)); texCache.set(k, t); return t;
}

function tattooTex(seed) {
  return canvasTex(256, 256, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256);
    const r = rng(seed); c.strokeStyle = 'rgba(20,20,30,0.55)'; c.fillStyle = 'rgba(20,20,30,0.45)'; c.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const x = r() * 256, y = r() * 256, s = 12 + r() * 26, k = Math.floor(r() * 4);
      c.beginPath();
      if (k === 0) { c.arc(x, y, s, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, s * 0.5, 0, 7); c.stroke(); }
      else if (k === 1) { for (let j = 0; j < 5; j++) { const a = j / 5 * 6.28; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); c.lineTo(x + Math.cos(a + .63) * s * 0.4, y + Math.sin(a + .63) * s * 0.4); } c.closePath(); c.fill(); }
      else if (k === 2) { c.moveTo(x - s, y); c.bezierCurveTo(x - s / 2, y - s, x + s / 2, y + s, x + s, y); c.stroke(); }
      else { c.font = `700 ${s}px serif`; c.fillText(['✝', '♛', '☾', '✦'][i % 4], x, y); }
    }
  });
}

// ---------- personaje ----------
export class Person {
  constructor(o = {}) {
    this.o = o;
    const fkey = o.face || 'promes';
    this.fkey = fkey + (o.skin ? ':' + o.skin : '');
    this.f = { ...FACE_DEF, ...(FACES[fkey] || {}), ...(o.skin ? { skin: o.skin } : {}) };
    if (o.beard === false) this.f.beard = false;
    const f = this.f;
    const s = o.scale || 1;
    this.root = new THREE.Group(); this.root.scale.setScalar(s); this.root.userData.person = this;
    const R = this.root;
    const mSkin = smat(f.skin, { roughness: 0.62 });
    const mArm = f.tattoos ? smat(f.skin, { roughness: 0.62, map: tattooTex(f.seed || 5) }) : mSkin;
    this.kit = { shirt: o.shirt ?? 0xffffff, shorts: o.shorts ?? 0xffffff, socks: o.socks ?? 0xffffff };
    this.mShirt = smat(this.kit.shirt, { roughness: 0.85 });
    this.mShorts = smat(this.kit.shorts, { roughness: 0.85 });
    this.mSocks = smat(this.kit.socks, { roughness: 0.9 });
    const mBoot = smat(o.boot ?? 0x18181c, { roughness: 0.5 });
    if (o.stripe !== undefined) this.setStripe(o.stripe);
    const LS = !!o.longSleeve, TR = !!o.trousers;

    this.hips = new THREE.Group(); this.hips.position.y = 0.98; R.add(this.hips);
    // pelvis / pantalón
    lathe([[0.001, -0.1], [0.15, -0.1], [0.162, -0.02], [0.152, 0.06], [0.142, 0.1], [0.001, 0.1]], this.mShorts, this.hips, 0.72);
    // torso
    this.spine = new THREE.Group(); this.spine.position.y = 0.06; this.hips.add(this.spine);
    this.torso = lathe([[0.001, 0.0], [0.14, 0.0], [0.142, 0.08], [0.16, 0.2], [0.188, 0.3], [0.198, 0.37], [0.185, 0.42], [0.13, 0.47], [0.065, 0.495], [0.001, 0.495]], this.mShirt, this.spine, 0.64);
    if (o.robe) { lathe([[0.18, -0.55], [0.2, -0.2], [0.18, 0.1], [0.17, 0.3], [0.001, 0.3]], smat(0x121216, { side: THREE.DoubleSide }), this.spine, 0.75); }
    if (o.jabot) { const j = mesh(new THREE.BoxGeometry(0.07, 0.1, 0.02), smat(0xf2f2f2), this.spine, 0.003); j.position.set(0, 0.41, 0.115); }
    if (o.tie) { const t = mesh(new THREE.BoxGeometry(0.04, 0.24, 0.015), smat(o.tie), this.spine, 0.003); t.position.set(0, 0.33, 0.118); t.rotation.x = -0.12; }
    // cuello del uniforme
    const collar = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), this.mShirt, this.spine, 0.003); collar.rotation.x = Math.PI / 2; collar.position.y = 0.48;
    // cuello y cabeza
    this.neck = new THREE.Group(); this.neck.position.y = 0.47; this.spine.add(this.neck);
    taper(0.062, 0.055, 0.12, mSkin, this.neck, 0.05);
    this.head = new THREE.Group(); this.head.position.y = 0.11; this.neck.add(this.head);
    const r = 0.1;
    const hg = headGeometry(r, f);
    this.faceMat = smat(0xffffff, { roughness: 0.6, map: faceTexture(this.fkey, f, 'neutral') });
    const headM = new THREE.Mesh(hg, this.faceMat); ink(headM, 0.004); headM.position.set(0, 0.03, 0.005); this.head.add(headM);
    this.headMesh = headM;
    // pelo (misma geometría hinchada, con máscara)
    const hairT = canvasTex(1024, 512, (c) => paintHair(c, f));
    const hairG = hg.clone(); const hp = hairG.attributes.position, hn = hairG.attributes.normal;
    const huv = hairG.attributes.uv;
    for (let i = 0; i < hp.count; i++) {
      const y = hp.getY(i) / r, u = huv.getX(i), py = (1 - huv.getY(i)) * 512;
      const edge = hairEdge(u, f), inside = clamp((edge - py) / 40);
      const vol = (f.hairVol ?? 0.012) * (0.5 + 0.8 * clamp((y + 0.2) / 1.2)) * inside * inside * (3 - 2 * inside) + 0.0015;
      hp.setXYZ(i, hp.getX(i) + hn.getX(i) * vol, hp.getY(i) + hn.getY(i) * vol, hp.getZ(i) + hn.getZ(i) * vol);
    }
    hairG.computeVertexNormals();
    const hair = new THREE.Mesh(hairG, smat(0xffffff, { map: hairT, alphaTest: 0.5, roughness: 0.9 }));
    hair.position.copy(headM.position); this.head.add(hair);
    if (o.cap) { const cp = mesh(new THREE.SphereGeometry(r * 1.08, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), smat(o.cap), this.head, 0.004); cp.position.set(0, 0.05, 0); cp.scale.set(0.95, 0.9, 1.05); const v = mesh(new THREE.BoxGeometry(0.16, 0.012, 0.09), smat(o.cap), this.head, 0.003); v.position.set(0, 0.075, 0.12); }
    // orejas
    for (const sd of [-1, 1]) { const e = ball(0.021, mSkin, this.head, sd * 0.084, 0.022, -0.006, 0.003); e.scale.set(0.42, 1.2, 0.8); }
    if (f.earring) { const er = ball(0.006, smat(0xf4f4ff, { metalness: 0.9, roughness: 0.15, emissive: 0x444444 }), this.head, -0.092, -0.0, 0.0, 0); er.visible = true; const er2 = er.clone(); er2.position.x = 0.092; this.head.add(er2); }
    this.expr = 'neutral';
    // brazos
    const arm = (sd) => {
      const sh = new THREE.Group(); sh.position.set(sd * 0.205, 0.405, -0.005); this.spine.add(sh);
      ball(0.058, this.mShirt, sh, 0, -0.035, 0);
      taper(0.056, 0.043, 0.28, LS ? this.mShirt : mArm, sh, -0.15);
      if (!LS) { const sl = taper(0.066, 0.06, 0.13, this.mShirt, sh, -0.06); }
      const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
      ball(0.043, LS ? this.mShirt : mArm, el, 0, 0, 0, 0.003);
      taper(0.044, 0.031, 0.25, LS ? this.mShirt : mArm, el, -0.125);
      const hand = new THREE.Group(); hand.position.y = -0.26; el.add(hand);
      const palm = mesh(new THREE.BoxGeometry(0.06, 0.075, 0.028, 2, 2, 2), mSkin, hand, 0.003); palm.position.y = -0.035;
      const fing = mesh(new THREE.BoxGeometry(0.058, 0.045, 0.024), mSkin, hand, 0.003); fing.position.set(0, -0.085, 0.006); fing.rotation.x = 0.35;
      const th = mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.05, 8), mSkin, hand, 0.003); th.position.set(-sd * 0.032, -0.04, 0.016); th.rotation.z = sd * 0.5;
      const grip = new THREE.Group(); grip.position.set(0, -0.075, 0.03); el.add(grip); grip.position.y = -0.33;
      return { sh, el, grip };
    };
    this.aL = arm(1); this.aR = arm(-1);
    // piernas
    const leg = (sd) => {
      const hp2 = new THREE.Group(); hp2.position.set(sd * 0.085, -0.04, 0); this.hips.add(hp2);
      if (!TR) taper(0.094, 0.086, 0.21, this.mShorts, hp2, -0.08);
      taper(0.082, 0.056, 0.44, TR ? this.mShorts : mSkin, hp2, -0.22);
      const kn = new THREE.Group(); kn.position.y = -0.44; hp2.add(kn);
      ball(0.057, TR ? this.mShorts : mSkin, kn, 0, 0, 0, 0.003);
      lathe([[0.001, -0.43], [0.035, -0.43], [0.036, -0.38], [0.054, -0.24], [0.064, -0.11], [0.056, 0], [0.001, 0]], TR ? this.mShorts : this.mSocks, kn, 1, 20);
      const boot = new THREE.Group(); boot.position.set(0, -0.45, 0); kn.add(boot);
      const b = mesh(new THREE.CapsuleGeometry(0.042, 0.15, 4, 12), mBoot, boot, 0.004); b.rotation.x = Math.PI / 2; b.position.set(0, 0.0, 0.05); b.scale.set(1.05, 1, 0.75);
      return { hp: hp2, kn, boot };
    };
    this.lL = leg(1); this.lR = leg(-1);
    this.shadow = blob(0.8, R, 0.85);
    this.blinkSeed = (o.seed || 1) * 1.37;
  }
  setKit(shirt, shorts, socks, stripe) { this.kit.shirt = shirt; this.mShorts.color.set(shorts ?? shirt); this.mSocks.color.set(socks ?? shirt); this.setStripe(stripe); }
  setStripe(stripe) {
    if (stripe == null) { this.mShirt.map = null; this.mShirt.color.set(this.kit.shirt); this.mShirt.needsUpdate = true; return; }
    const key = JSON.stringify(stripe); this._st = this._st || {};
    if (!this._st[key]) this._st[key] = canvasTex(512, 256, (g) => {
      g.fillStyle = stripe.base; g.fillRect(0, 0, 512, 256); g.fillStyle = stripe.band;
      // la lathe tiene el frente en u=0 / u=1 y la espalda en u=0.5
      if (stripe.type === 'vert') { g.fillRect(0, 0, 56, 256); g.fillRect(512 - 56, 0, 56, 256); g.fillRect(256 - 56, 0, 112, 256); }
      else if (stripe.type === 'hoop') g.fillRect(0, 70, 512, 40);
      if (stripe.num) { g.fillStyle = stripe.numC || '#fff'; g.font = '900 120px Poppins'; g.textAlign = 'center'; g.save(); g.translate(256, 150); g.scale(1, -1); g.restore(); g.fillText(stripe.num, 256, 175); }
      // pliegues
      const gr = g.createLinearGradient(0, 0, 512, 0); for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, i % 2 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    });
    const t = this._st[key]; t.flipY = true; t.needsUpdate = true;
    this.mShirt.map = t; this.mShirt.color.set(0xffffff); this.mShirt.needsUpdate = true;
  }
  setFace(expr) { if (expr === this.expr) return; this.expr = expr; this.faceMat.map = faceTexture(this.fkey, this.f, expr); }
  tick(t) { // parpadeo automático
    const k = (t * 0.45 + this.blinkSeed) % 1.7;
    if (k < 0.06 && this.expr !== 'shout') { if (!this._blink) { this._prev = this.expr; this.setFace('blink'); this._blink = true; } }
    else if (this._blink) { this._blink = false; this.setFace(this._prev || 'neutral'); }
  }
  pose(p) {
    const P = { sp: [0, 0, 0], nk: [0, 0, 0], sL: [0, 0, 0.1], eL: 0, sR: [0, 0, -0.1], eR: 0, hL: [0, 0, 0], kL: 0, hR: [0, 0, 0], kR: 0, y: 0, ...p };
    this.spine.rotation.set(...P.sp); this.neck.rotation.set(...P.nk);
    this.aL.sh.rotation.set(...P.sL); this.aL.el.rotation.x = -P.eL;
    this.aR.sh.rotation.set(...P.sR); this.aR.el.rotation.x = -P.eR;
    this.lL.hp.rotation.set(...P.hL); this.lL.kn.rotation.x = P.kL;
    this.lR.hp.rotation.set(...P.hR); this.lR.kn.rotation.x = P.kR;
    this.hips.position.y = 0.98 + P.y;
    this.lL.boot.rotation.x = -(P.hL[0] + P.kL) * 0.7; this.lR.boot.rotation.x = -(P.hR[0] + P.kR) * 0.7;
    this.shadow.scale.setScalar(1 - Math.max(0, P.y) * 0.5);
  }
  hold(side, obj) { (side === 'L' ? this.aL : this.aR).grip.add(obj); }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.y = ry; return this; }
}

const S = Math.sin, C = Math.cos;
export const POSES = {
  idle: (t) => ({ sp: [0.02 * S(t * 2), 0, 0], nk: [0.03 * S(t * 1.3), 0, 0], sL: [0.05 * S(t * 2), 0, 0.1], sR: [-0.05 * S(t * 2), 0, -0.1], eL: 0.15, eR: 0.15 }),
  run: (t, k = 1) => { const p = t * 9 * k, a = S(p);
    return { sp: [0.18, 0.12 * a, 0], nk: [-0.12, -0.1 * a, 0], y: Math.abs(C(p)) * 0.05 - 0.03,
      hL: [-0.8 * a - 0.1, 0, 0], kL: 0.4 + 0.8 * Math.max(0, S(p + 1.4)), hR: [0.8 * a - 0.1, 0, 0], kR: 0.4 + 0.8 * Math.max(0, S(p + 1.4 + Math.PI)),
      sL: [0.85 * a, 0, 0.12], eL: 1.5, sR: [-0.85 * a, 0, -0.12], eR: 1.5 }; },
  walk: (t, k = 1) => { const p = t * 5.2 * k, a = S(p);
    return { sp: [0.03, 0.05 * a, 0], y: Math.abs(C(p)) * 0.02 - 0.012,
      hL: [-0.42 * a, 0, 0], kL: 0.12 + 0.45 * Math.max(0, S(p + 1.3)), hR: [0.42 * a, 0, 0], kR: 0.12 + 0.45 * Math.max(0, S(p + 1.3 + Math.PI)),
      sL: [0.35 * a, 0, 0.08], eL: 0.25, sR: [-0.35 * a, 0, -0.08], eR: 0.25 }; },
  cuffed: (t) => { const w = POSES.walk(t, 0.8); return { ...w, sL: [0.4, 0, -0.2], eL: 1.1, sR: [0.4, 0, 0.2], eR: 1.1, nk: [0.3, 0, 0], sp: [0.1, 0, 0] }; },
  celebrate: (t) => ({ sp: [-0.15, 0, 0], nk: [-0.3, 0, 0], sL: [0, 0, 2.6 + 0.08 * S(t * 8)], eL: 0.35, sR: [0, 0, -2.6 - 0.08 * S(t * 8)], eR: 0.35, y: Math.abs(S(t * 6)) * 0.1, hL: [-0.2, 0, 0.08], hR: [0.1, 0, -0.08], kL: 0.3, kR: 0.2 }),
  armsWide: (t) => ({ sp: [-0.3, 0, 0], nk: [-0.35, 0, 0], sL: [0, 0, 1.4], eL: 0.15, sR: [0, 0, -1.4], eR: 0.15, y: -0.34, hL: [-1.3, 0, 0.18], kL: 1.95, hR: [0.35, 0, -0.18], kR: 2.25 }),
  trophy: (t) => ({ sp: [-0.1, 0, 0], nk: [-0.4, 0, 0], sL: [-2.8, 0, 0.2], eL: 0.45, sR: [-2.8, 0, -0.2], eR: 0.45, y: Math.abs(S(t * 5)) * 0.04 }),
  sad: (t) => ({ sp: [0.12, 0, 0], nk: [0.42, 0, 0], sL: [0.05, 0, 0.04], sR: [0.05, 0, -0.04], eL: 0.12, eR: 0.12 }),
  point: (t) => ({ sp: [0, -0.15, 0], nk: [0, -0.2, 0], sR: [-1.5, 0.1, -0.12], eR: 0.05, sL: [0, 0, 0.12], eL: 1.3 }),
  sit: (t) => ({ y: -0.48, hL: [-1.5, 0, 0.1], kL: 1.5, hR: [-1.5, 0, -0.1], kR: 1.5, sp: [0.35, 0, 0], nk: [0.4, 0, 0], sL: [-0.75, 0, 0.08], eL: 1.15, sR: [-0.75, 0, -0.08], eR: 1.15 }),
  phones: (t) => ({ sp: [0.03, 0, 0], nk: [0.32 + 0.03 * S(t * 2), 0, 0], sL: [-0.42, 0, -0.1], eL: 1.5, sR: [-0.42, 0, 0.1], eR: 1.5 }),
  kick: (t) => { const k = clamp(t); const sw = Math.sin(k * Math.PI);
    return { sp: [-0.2 * sw, 0, 0], hR: [0.6 - 2.0 * ease(k * 1.4) + 0.4 * clamp(k * 2 - 1.2), 0, -0.1], kR: 0.9 * (1 - ease(k * 1.6)) + 0.1, hL: [0.1, 0, 0.05], kL: 0.15, sL: [-0.6 * sw, 0, 0.9], eL: 0.5, sR: [0.5 * sw, 0, -0.6], eR: 0.5 }; },
  juggle: (t) => { const a = Math.max(0, S(t * 7)); return { hR: [-0.9 * a, 0, 0], kR: 0.6 * a + 0.1, sL: [-0.2, 0, 0.5], eL: 0.4, sR: [-0.2, 0, -0.5], eR: 0.4, sp: [0.08, 0, 0], nk: [0.35, 0, 0] }; },
  standTalk: (t) => ({ sL: [-0.35 - 0.15 * S(t * 3), 0, 0.18], eL: 1.1 + 0.2 * S(t * 4), sR: [0.05, 0, -0.08], eR: 0.2, nk: [0.02 * S(t * 2.3), 0.1 * S(t * 0.9), 0] }),
  gavel: (t) => { const k = t % 1; const hit = k < 0.25 ? 1 - k / 0.25 : 0; return { y: -0.48, hL: [-1.5, 0, 0.1], kL: 1.5, hR: [-1.5, 0, -0.1], kR: 1.5, sR: [-1.2 - 0.8 * (1 - hit), 0, -0.2], eR: 0.9, sL: [-0.5, 0, 0.12], eL: 1.2, nk: [0.1, 0, 0] }; },
  arguing: (t) => ({ sp: [0.1, 0, 0], sR: [-1.15 + 0.4 * S(t * 7), 0, -0.22], eR: 0.6, sL: [-0.6, 0, 0.25], eL: 1.2, nk: [-0.1, 0, 0] }),
  typing: (t) => ({ y: -0.48, hL: [-1.5, 0, 0.1], kL: 1.5, hR: [-1.5, 0, -0.1], kR: 1.5, sp: [0.15, 0, 0], sL: [-0.9 + 0.05 * S(t * 20), 0, 0.1], eL: 0.8, sR: [-0.9 + 0.05 * S(t * 23), 0, -0.1], eR: 0.8, nk: [0.1, 0, 0] }),
};

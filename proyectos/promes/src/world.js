// Escenarios 3D. Cada uno devuelve { g, light(), update(t) } y se muestra solo cuando está activo.
import { THREE, mat, flat, box, cyl, sph, plane, canvasTex, glow, skyDome, rng, ball, trophy, textTex, ink, blob } from './engine.js';
import { Person } from './person.js';

function lights(g, o) {
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xbfd4ff, o.ground ?? 0x4a3a30, o.hemi ?? 0.9); g.add(hemi);
  const sun = new THREE.DirectionalLight(o.sun ?? 0xffffff, o.sunI ?? 2.2); sun.position.set(...(o.sunPos || [8, 14, 10])); g.add(sun); g.add(sun.target);
  if (o.rim) { const r = new THREE.DirectionalLight(o.rim, o.rimI ?? 1.5); r.position.set(...(o.rimPos || [-6, 5, -10])); g.add(r); }
  return { hemi, sun };
}

function pitchTex(o = {}) {
  return canvasTex(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? (o.a || '#3d8b3a') : (o.b || '#46993f'); g.fillRect(0, i * h / 16, w, h / 16 + 1); }
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6;
    g.strokeRect(40, 40, w - 80, h - 80); g.beginPath(); g.moveTo(40, h / 2); g.lineTo(w - 40, h / 2); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 110, 0, 7); g.stroke();
    g.strokeRect(w / 2 - 230, 40, 460, 180); g.strokeRect(w / 2 - 230, h - 220, 460, 180);
    g.strokeRect(w / 2 - 110, 40, 220, 70); g.strokeRect(w / 2 - 110, h - 110, 220, 70);
    if (o.snow) { const r = rng(5); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 900; i++) g.fillRect(r() * w, r() * h, 4, 4); }
  });
}

function crowd(g, o) {
  // gradas en anillo rectangular con público instanciado
  const r = rng(o.seed || 7);
  const tiers = o.tiers || 14, n = [];
  const standMat = mat(o.stand || 0x2b2f3c);
  const geom = new THREE.BoxGeometry(0.45, 0.75, 0.35);
  const headG = new THREE.SphereGeometry(0.17, 8, 6);
  const sides = [ // [cx, cz, len, rotY]
    [0, -o.hz, o.hx * 2, 0], [0, o.hz, o.hx * 2, Math.PI], [-o.hx, 0, o.hz * 2, Math.PI / 2], [o.hx, 0, o.hz * 2, -Math.PI / 2]];
  const pts = [];
  for (const [cx, cz, len, ry] of sides) {
    const sg = new THREE.Group(); sg.position.set(cx, 0, cz); sg.rotation.y = ry; g.add(sg);
    for (let t = 0; t < tiers; t++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(len + t * 1.6, 0.8, 1.1), standMat);
      step.position.set(0, 0.4 + t * 0.8, -t * 1.1 - 0.6); sg.add(step);
      for (let x = -len / 2 - t * 0.8; x < len / 2 + t * 0.8; x += 0.62) {
        if (r() < 0.1) continue;
        const p = new THREE.Vector3(x + (r() - 0.5) * 0.15, 1.15 + t * 0.8, -t * 1.1 - 0.6);
        p.applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); p.x += cx; p.z += cz;
        pts.push(p);
      }
    }
    // techo
    const roof = new THREE.Mesh(new THREE.BoxGeometry(len + tiers * 1.8, 0.6, tiers * 1.3), mat(0x1a1c24));
    roof.position.set(0, tiers * 0.8 + 4.5, -tiers * 0.55); sg.add(roof);
  }
  const body = new THREE.InstancedMesh(geom, mat(0xffffff), pts.length);
  const head = new THREE.InstancedMesh(headG, mat(0xffffff), pts.length);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  const pal = o.palette || ['#e8e8e8', '#d63030', '#f08a24', '#2b5fbf', '#1c1c1c', '#f2d43c', '#ffffff'];
  const skins = ['#e2b48f', '#a8724d', '#6e4429', '#f0c8a5'];
  pts.forEach((p, i) => {
    m.makeTranslation(p.x, p.y, p.z); body.setMatrixAt(i, m);
    c.set(pal[Math.floor(r() * pal.length)]); body.setColorAt(i, c);
    m.makeTranslation(p.x, p.y + 0.55, p.z); head.setMatrixAt(i, m);
    c.set(skins[Math.floor(r() * skins.length)]); head.setColorAt(i, c);
  });
  g.add(body, head);
  // flashes de cámaras
  const flashes = [];
  for (let i = 0; i < 70; i++) { const p = pts[Math.floor(r() * pts.length)]; const s = glow(0xffffff, 1.4, p.x, p.y + 0.6, p.z, g, 0); s.userData.ph = r() * 10; s.userData.sp = 0.6 + r(); flashes.push(s); }
  return { body, head, pts, flashes };
}

// ============ ESTADIO (noche) ============
export function stadium() {
  const g = new THREE.Group();
  const L = lights(g, { sky: 0x9fb4ff, ground: 0x2a3a22, hemi: 1.0, sun: 0xf4f6ff, sunI: 2.4, sunPos: [6, 20, 12], rim: 0xb9c8ff, rimI: 1.2 });
  const sky = skyDome(0x070b1e, 0x24305a, g);
  const pt = pitchTex(); pt.anisotropy = 16;
  const pitch = plane(70, 105, mat(0xffffff, { map: pt }), 0, 0, 0, g); pitch.rotation.x = -Math.PI / 2; pitch.rotation.z = Math.PI / 2;
  const ground = plane(260, 260, mat(0x2f6b2c), 0, -0.02, 0, g); ground.rotation.x = -Math.PI / 2;
  const cr = crowd(g, { hx: 58, hz: 40, tiers: 16, seed: 3 });
  // vallas publicitarias
  const adT = canvasTex(2048, 128, (c, w, h) => { const cols = ['#e03a3a', '#1e4fd8', '#f5a623', '#111']; for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * w / 8, 0, w / 8, h); c.fillStyle = '#fff'; c.font = '900 70px Inter'; c.textAlign = 'center'; c.fillText(['GOL', 'FÚTBOL', 'LIGA', '★★★'][i % 4], i * w / 8 + w / 16, 92); } });
  adT.wrapS = THREE.RepeatWrapping; adT.repeat.set(3, 1);
  const adM = new THREE.MeshBasicMaterial({ map: adT, toneMapped: false });
  for (const [x, z, ry, len] of [[0, -38, 0, 110], [0, 38, Math.PI, 110], [-56, 0, Math.PI / 2, 76], [56, 0, -Math.PI / 2, 76]]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(len, 1, 0.2), adM); a.position.set(x, 0.5, z); a.rotation.y = ry; g.add(a);
  }
  // torres de luz
  for (const [x, z] of [[-62, -46], [62, -46], [-62, 46], [62, 46]]) {
    cyl(0.6, 0.9, 36, 0x3a3d48, x, 18, z, g);
    box(9, 4, 0.6, 0x2a2d36, x, 37, z, g).lookAt(0, 0, 0);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) glow(0xfff4dd, 7, x + (i - 2.5) * 1.4 * Math.sign(-z), 36 + j * 1.6, z, g, 0.9);
    glow(0xd6e4ff, 60, x, 36, z, g, 0.25);
  }
  // porterías
  const goal = (z, s) => { const gg = new THREE.Group(); gg.position.set(0, 0, z); g.add(gg);
    for (const x of [-3.66, 3.66]) cyl(0.07, 0.07, 2.44, 0xffffff, x, 1.22, 0, gg);
    const bar = cyl(0.07, 0.07, 7.32, 0xffffff, 0, 2.44, 0, gg); bar.rotation.z = Math.PI / 2;
    const net = plane(7.3, 2.44, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, wireframe: false }), 0, 1.22, s * 1.6, gg);
    return gg; };
  goal(-52, -1); goal(52, 1);
  // nieve
  const snowG = new THREE.BufferGeometry(); const N = 5000; const sp = new Float32Array(N * 3); const r = rng(9);
  for (let i = 0; i < N; i++) { sp[i * 3] = (r() - 0.5) * 70; sp[i * 3 + 1] = r() * 30; sp[i * 3 + 2] = (r() - 0.5) * 70; }
  snowG.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const snow = new THREE.Points(snowG, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9 })); snow.visible = false; g.add(snow);
  const confG = new THREE.BufferGeometry(); const cp = new Float32Array(3000 * 3); const cc = new Float32Array(3000 * 3);
  const cpal = [[1, .84, .2], [1, 1, 1], [.9, .2, .2], [1, .5, .1]];
  for (let i = 0; i < 3000; i++) { cp[i * 3] = (r() - 0.5) * 20; cp[i * 3 + 1] = r() * 12; cp[i * 3 + 2] = (r() - 0.5) * 20; const k = cpal[i % 4]; cc.set(k, i * 3); }
  confG.setAttribute('position', new THREE.BufferAttribute(cp, 3)); confG.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const confetti = new THREE.Points(confG, new THREE.PointsMaterial({ size: 0.12, vertexColors: true })); confetti.visible = false; g.add(confetti);

  const player = new Person({ face: 'promes',  beard: true, shirt: 0xf07a1a, shorts: 0xffffff, socks: 0xf07a1a });
  g.add(player.root);
  const rival = new Person({ face: 'rival',  hair: 0x5a3a20, shirt: 0x1d2e6e, shorts: 0x1d2e6e, socks: 0x1d2e6e, beard: false }); g.add(rival.root); rival.root.visible = false;
  const bl = ball(); g.add(bl);
  const tro = trophy(); tro.scale.setScalar(1.6);
  const env = {
    g, player, rival, ball: bl, trophy: tro, snow, confetti, sky, L, fog: [0x1b2448, 40, 260],
    variant(v) {
      snow.visible = v === 'snow';
      sky.material.uniforms.top.value.set(v === 'snow' ? 0x1a2238 : 0x070b1e);
      sky.material.uniforms.bot.value.set(v === 'snow' ? 0x8a93a8 : 0x24305a);
      env.fog = v === 'snow' ? [0x7d8698, 20, 160] : [0x1b2448, 40, 260];
      pt.userData.ctx; // no-op
    },
    update(t) {
      cr.flashes.forEach(s => { const k = (t * s.userData.sp + s.userData.ph) % 3; s.material.opacity = k < 0.08 ? 1 : 0; });
      if (snow.visible) { const a = snowG.attributes.position; for (let i = 0; i < N; i++) { let y = sp[i * 3 + 1] - 0.05; if (y < 0) y += 30; a.array[i * 3 + 1] = y; } a.needsUpdate = true; }
      if (confetti.visible) { const a = confG.attributes.position; for (let i = 0; i < 3000; i++) { let y = (cp[i * 3 + 1] - t * 2.2 * (0.6 + (i % 7) / 10)) % 12; if (y < 0) y += 12; a.array[i * 3 + 1] = y; a.array[i * 3] = cp[i * 3] + Math.sin(t * 2 + i) * 0.3; } a.needsUpdate = true; }
    }
  };
  return env;
}

// ============ CELDA ============
export function cell() {
  const g = new THREE.Group();
  lights(g, { sky: 0x8fa6d8, ground: 0x2c3448, hemi: 1.0, sun: 0xbcd3ff, sunI: 2.4, sunPos: [3, 6, 4] });
  skyDome(0x05070c, 0x0a0f1a, g);
  const wallT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5d6577'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(20,24,34,0.35)'; c.lineWidth = 4; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 64 % 2) * 64; x < w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); } } }, { repeat: [3, 2] });
  const wm = mat(0xffffff, { map: wallT });
  box(5, 3.4, 0.2, 0, 0, 1.7, -1.6, g, { mat: wm }); box(0.2, 3.4, 3.4, 0, -2.5, 1.7, 0, g, { mat: wm }); box(0.2, 3.4, 3.4, 0, 2.5, 1.7, 0, g, { mat: wm });
  box(5, 0.1, 3.6, 0x3a3f4b, 0, -0.05, 0, g);
  box(5, 0.1, 3.6, 0x2a2e38, 0, 3.45, 0, g);
  // ventana con barrotes y rayo de luz
  box(0.9, 0.6, 0.25, 0x0e1626, 0.9, 2.6, -1.55, g, { ink: false });
  glow(0x9fc0ff, 1.6, 0.9, 2.6, -1.4, g, 0.8);
  for (let i = -1; i <= 1; i++) cyl(0.025, 0.025, 0.6, 0x222, 0.9 + i * 0.25, 2.6, -1.42, g);
  const beamM = new THREE.MeshBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.1, 3.4, 4, 1, true), beamM); beam.position.set(0.4, 1.4, -0.6); beam.rotation.set(0.6, 0.78, 0.25); g.add(beam);
  // banco / cama
  box(2.2, 0.12, 0.8, 0x6b6f78, -0.6, 0.5, -1.1, g); box(2.2, 0.08, 0.7, 0x8c97ab, -0.6, 0.6, -1.1, g);
  for (const x of [-1.6, 0.4]) box(0.08, 0.5, 0.7, 0x4b4f58, x, 0.25, -1.1, g);
  // barrotes frontales (los colocamos delante)
  const bars = new THREE.Group(); g.add(bars); bars.position.z = 1.5;
  for (let i = -10; i <= 10; i++) cyl(0.035, 0.035, 3.4, 0x2b2e36, i * 0.24, 1.7, 0, bars);
  for (const y of [0.15, 1.7, 3.3]) { const b = cyl(0.04, 0.04, 5, 0x2b2e36, 0, y, 0, bars); b.rotation.z = Math.PI / 2; }
  const p = new Person({ face: 'promes',  beard: true, shirt: 0xd9732e, shorts: 0xd9732e, socks: 0xd9732e, trousers: true, longSleeve: true });
  p.at(-0.6, 0, -0.75, 0); g.add(p.root);
  return { g, player: p, bars, fog: [0x0a0f1a, 6, 30], update() {} };
}

// ============ CALLE DE ÁMSTERDAM ============
function facade(w, h, color, seed) {
  const r = rng(seed);
  return canvasTex(256, 512, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < H; y += 12) c.fillRect(0, y, W, 2);
    const rows = 4, cols = 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = 40 + i * 100, y = 60 + j * 105;
      c.fillStyle = '#f4f1ea'; c.fillRect(x - 6, y - 6, 68, 88);
      c.fillStyle = r() < 0.3 ? '#ffd98a' : '#2c3e57'; c.fillRect(x, y, 56, 76);
      c.fillStyle = '#f4f1ea'; c.fillRect(x + 25, y, 6, 76); c.fillRect(x, y + 34, 56, 6);
    }
    c.fillStyle = '#3b2a20'; c.fillRect(100, H - 110, 56, 110);
  });
}
export function street() {
  const g = new THREE.Group();
  lights(g, { sky: 0xcfe3ff, ground: 0x7a6a55, hemi: 1.1, sun: 0xfff1d6, sunI: 2.6, sunPos: [10, 14, 8] });
  skyDome(0x4f8ad8, 0xc6dcf2, g);
  const road = plane(80, 12, mat(0x8f8a80, { map: canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#8d867b'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,35,30,0.35)'; c.lineWidth = 2; for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) c.strokeRect(x + (y / 16 % 2) * 8, y, 16, 16); }, { repeat: [20, 3] }) }), 0, 0, 1, g);
  road.rotation.x = -Math.PI / 2;
  const water = plane(80, 10, new THREE.MeshToonMaterial({ color: 0x3f6f8f }), 0, -0.4, 12, g); water.rotation.x = -Math.PI / 2;
  box(80, 0.5, 0.4, 0x6f6458, 0, -0.15, 7.1, g);
  const cols = ['#8c3b2c', '#5b3a2a', '#2f4a3a', '#c9b48a', '#7a2d2d', '#3d3a52', '#a5683d', '#dccfb0'];
  let x = -30; let i = 0;
  while (x < 30) {
    const w = 3.6 + (i % 3) * 0.5, h = 9 + (i * 37 % 4);
    const fm = mat(0xffffff, { map: facade(w, h, cols[i % cols.length], i + 1) });
    const b = box(w, h, 6, 0, x + w / 2, h / 2, -6, g, { mat: [mat(0x4a3a30), mat(0x4a3a30), mat(0x3a2f28), mat(0x3a2f28), fm, mat(0x4a3a30)] });
    // frontón escalonado
    const gc = cols[i % cols.length];
    for (let k = 1; k <= 3; k++) box(w * (1 - k * 0.22), 0.7, 0.3, gc, x + w / 2, h + 0.35 + (k - 1) * 0.7, -2.9, g);
    x += w + 0.05; i++;
  }
  // árboles y bicis (simples)
  for (let k = -3; k <= 3; k++) { cyl(0.12, 0.16, 2.6, 0x5a4030, k * 8 + 2, 1.3, 5.6, g); sph(1.4, 0x4d8a3c, k * 8 + 2, 3.4, 5.6, g); }
  const kid = new Person({ face: 'promesKid',  scale: 0.72, beard: false, shirt: 0x2a62c9, shorts: 0x1c1c22, socks: 0xffffff });
  kid.head.scale.setScalar(1.18); g.add(kid.root);
  const bl = ball(0.12); g.add(bl);
  return { g, kid, ball: bl, fog: [0xc6dcf2, 30, 140], update() {} };
}

// ============ CAMPO DE ENTRENAMIENTO (día) ============
export function training() {
  const g = new THREE.Group();
  lights(g, { sky: 0xd6e8ff, ground: 0x4d6a35, hemi: 1.1, sun: 0xfff3dc, sunI: 2.5, sunPos: [10, 16, 6] });
  skyDome(0x4c88d6, 0xcfe1f3, g);
  const p = plane(70, 105, mat(0xffffff, { map: pitchTex({ a: '#4c9a3f', b: '#56a646' }) }), 0, 0, 0, g); p.rotation.x = -Math.PI / 2; p.rotation.z = Math.PI / 2;
  const gr = plane(400, 400, mat(0x4f8f3c), 0, -0.03, 0, g); gr.rotation.x = -Math.PI / 2;
  // edificios de la academia al fondo
  for (let k = -3; k <= 3; k++) { const h = 6 + (k * k % 3) * 2; box(14, h, 8, k % 2 ? 0xd9d2c3 : 0xb8432e, k * 16, h / 2, -48, g); }
  for (let k = -12; k <= 12; k++) { sph(2.4, 0x3f7a35, k * 6, 3.2, -42, g, { ink: true }); cyl(0.2, 0.25, 2, 0x5a4030, k * 6, 1, -42, g); }
  // valla
  for (let k = -20; k <= 20; k++) cyl(0.05, 0.05, 1.2, 0xdddddd, k * 2.5, 0.6, -36, g, { ink: false });
  const rail = cyl(0.05, 0.05, 100, 0xdddddd, 0, 1.2, -36, g); rail.rotation.z = Math.PI / 2;
  // conos
  for (let k = 0; k < 6; k++) { const c = cyl(0.02, 0.16, 0.32, 0xff7a1a, -6 + k * 1.6, 0.16, 6, g); }
  // portería pequeña
  const gg = new THREE.Group(); gg.position.set(0, 0, -20); g.add(gg);
  for (const x of [-2.5, 2.5]) cyl(0.06, 0.06, 2, 0xffffff, x, 1, 0, gg);
  const bar = cyl(0.06, 0.06, 5, 0xffffff, 0, 2, 0, gg); bar.rotation.z = Math.PI / 2;
  const kid = new Person({ face: 'promesKid',  scale: 0.8, shirt: 0xffffff, shorts: 0xffffff, socks: 0xffffff, stripe: { base: '#ffffff', band: '#d0202a', type: 'vert' } });
  kid.head.scale.setScalar(1.12); g.add(kid.root);
  const coach = new Person({ face: 'coach',  hairStyle: 'bald', shirt: 0x1d2433, shorts: 0x1d2433, longSleeve: true, trousers: true, beard: false });
  g.add(coach.root);
  const pro = new Person({ face: 'promes',  beard: true, shirt: 0xd8262e, shorts: 0xffffff, socks: 0xd8262e }); g.add(pro.root);
  const bl = ball(); g.add(bl);
  return { g, kid, coach, pro, ball: bl, fog: [0xcfe1f3, 40, 220], update() {} };
}

// ============ ESTUDIO OSCURO (teléfonos) ============
export function studio() {
  const g = new THREE.Group();
  lights(g, { sky: 0x405a9a, ground: 0x10121a, hemi: 0.55, sun: 0xffffff, sunI: 1.6, sunPos: [4, 6, 8], rim: 0xff4040, rimI: 2.2, rimPos: [-5, 3, -6] });
  const r2 = new THREE.DirectionalLight(0x5ab0ff, 2.0); r2.position.set(6, 3, -6); g.add(r2);
  skyDome(0x05060a, 0x141a2c, g);
  const fl = plane(40, 40, mat(0x101219), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2;
  // bokeh de fondo
  const r = rng(11);
  for (let i = 0; i < 40; i++) glow(r() < 0.5 ? 0x4a7dff : 0xff4a4a, 0.6 + r() * 1.6, (r() - 0.5) * 18, 1 + r() * 6, -6 - r() * 8, g, 0.25 + r() * 0.3);
  const p = new Person({ face: 'promes',  beard: true, shirt: 0x39425a, shorts: 0x23262f, longSleeve: true, trousers: true });
  g.add(p.root);
  // pantallas de los teléfonos
  const starTex = canvasTex(256, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d5bd8'); gr.addColorStop(1, '#0b2a6b'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffd21f'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.fillText('★', w / 2, 230);
    c.fillStyle = '#fff'; c.font = '800 34px Inter';
    ['⚽ ¡GOLAZO!', '❤ 1,2 M', '🏆 CHAMPIONS'].forEach((s, i) => { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(20, 290 + i * 70, w - 40, 56); c.fillStyle = '#fff'; c.fillText(s, w / 2, 330 + i * 70); });
  });
  const ghostTex = canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#07090c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8e8e8'; c.beginPath(); c.arc(w / 2, 170, 62, Math.PI, 0); c.lineTo(w / 2 + 62, 250);
    for (let k = 0; k < 4; k++) c.lineTo(w / 2 + 62 - (k + 0.5) * 31, k % 2 ? 250 : 232); c.lineTo(w / 2 - 62, 250); c.fill();
    c.fillStyle = '#07090c'; c.beginPath(); c.arc(w / 2 - 22, 165, 11, 0, 7); c.arc(w / 2 + 22, 165, 11, 0, 7); c.fill();
    c.fillStyle = '#e03b3b'; c.font = '900 34px Inter'; c.textAlign = 'center'; c.fillText('FANTASMA', w / 2, 300);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#1f5130' : '#26282e'; const bw = 120 + (i * 53 % 60); c.fillRect(i % 2 ? w - bw - 18 : 18, 330 + i * 42, bw, 32); c.fillStyle = '#6fd18a'; c.font = '700 20px JetBrains Mono'; c.textAlign = 'left'; c.fillText('■■■ ■■ ■■■■', (i % 2 ? w - bw - 10 : 26), 352 + i * 42); }
  });
  return { g, player: p, starTex, ghostTex, fog: [0x0b0e18, 8, 40], update() {} };
}

// ============ PUERTO ============
export function port() {
  const g = new THREE.Group();
  lights(g, { sky: 0xffb48a, ground: 0x30384a, hemi: 1.0, sun: 0xffb070, sunI: 2.6, sunPos: [-20, 8, -30], rim: 0x8a8cff, rimI: 0.8, rimPos: [10, 6, 10] });
  skyDome(0x2c2d5e, 0xff9c5a, g);
  glow(0xffc27a, 40, -120, 18, -300, g, 0.9);
  const water = plane(600, 600, new THREE.MeshToonMaterial({ color: 0x24405a }), 0, -1.5, -100, g); water.rotation.x = -Math.PI / 2;
  box(140, 1.5, 40, 0x6a6f78, 0, -0.75, 10, g);
  // contenedores
  const ctex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 0; x < w; x += 10) c.fillRect(x, 0, 4, h); });
  const r = rng(4); const cols = [0xc23b2e, 0x2a5aa8, 0xe08a2a, 0x2f8a55, 0x7d3f8f, 0xd8c43a, 0x9a9a9a];
  const cg = new THREE.BoxGeometry(6.1, 2.6, 2.44);
  const stacks = [];
  for (let sx = -5; sx <= 5; sx++) for (let sz = 0; sz < 3; sz++) {
    const hgt = 1 + Math.floor(r() * 4);
    for (let k = 0; k < hgt; k++) stacks.push([sx * 6.6, 1.3 + k * 2.6, 17 + sz * 3.2, cols[Math.floor(r() * cols.length)]]);
  }
  const cm = new THREE.InstancedMesh(cg, mat(0xffffff, { map: ctex }), stacks.length);
  const m4 = new THREE.Matrix4(), cc = new THREE.Color();
  stacks.forEach(([x, y, z, c], i) => { m4.makeTranslation(x, y, z); cm.setMatrixAt(i, m4); cm.setColorAt(i, cc.set(c)); });
  g.add(cm);
  // contenedor abierto con sacos de sal
  const open = new THREE.Group(); open.position.set(0, 0, 6); g.add(open);
  box(6.1, 0.15, 2.44, 0x2a5aa8, 0, 0.07, 0, open); box(6.1, 2.6, 0.12, 0x2a5aa8, 0, 1.3, -1.16, open); box(6.1, 0.12, 2.44, 0x2a5aa8, 0, 2.6, 0, open);
  box(0.12, 2.6, 2.44, 0x2a5aa8, -3, 1.3, 0, open);
  const door = box(0.08, 2.5, 1.2, 0x2a5aa8, 3.0, 1.3, 1.8, open); door.rotation.y = -1.2;
  const sackT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#efeae0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,110,90,0.35)'; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } c.fillStyle = '#4060a0'; c.font = '900 30px Inter'; c.textAlign = 'center'; c.fillText('SAL', 64, 74); });
  const sm = mat(0xffffff, { map: sackT });
  for (let x = -2.4; x <= 2.6; x += 0.9) for (let y = 0; y < 3; y++) for (let z = -0.8; z <= 0.8; z += 0.8) {
    const s = box(0.82, 0.5, 0.7, 0, x, 0.3 + y * 0.52, z, open, { mat: sm, th: 0.012 }); s.rotation.y = (x * 7 + y * 3 + z) % 0.3 - 0.15;
  }
  // paquetes de cocaína (bloques envueltos) que aparecen
  const bricks = new THREE.Group(); open.add(bricks); bricks.position.set(1.8, 0, 1.6);
  for (let i = 0; i < 9; i++) box(0.45, 0.16, 0.3, 0xd9cfb8, (i % 3) * 0.48 - 0.5, 0.08 + Math.floor(i / 3) * 0.17, (i % 2) * 0.1, bricks, { th: 0.008 });
  // grúas pórtico
  for (const x of [-26, 24]) {
    const cr = new THREE.Group(); cr.position.set(x, 0, -2); g.add(cr);
    for (const dx of [-4, 4]) for (const dz of [-3, 3]) box(0.8, 26, 0.8, 0xc8332b, dx, 13, dz, cr);
    box(9, 1.2, 1.2, 0xc8332b, 0, 25, -3, cr); box(9, 1.2, 1.2, 0xc8332b, 0, 25, 3, cr);
    box(1.4, 1.4, 50, 0xd8d8d8, 0, 27, -12, cr); box(3, 2.5, 3, 0x3a3f4b, 0, 25.5, -18, cr);
    glow(0xffe0a8, 2.5, 0, 26, 4, cr, 0.9);
  }
  // barco
  const ship = new THREE.Group(); ship.position.set(-10, -1.5, -22); g.add(ship);
  box(90, 9, 16, 0x1d2a3a, 0, 3.5, 0, ship);
  box(90, 1.2, 16.4, 0xa83226, 0, -0.4, 0, ship, { ink: false });
  box(12, 10, 14, 0xe8e8e8, -36, 13, 0, ship);
  for (let k = 0; k < 6; k++) glow(0xffe7b0, 1.2, -36 + 6.1, 10 + (k % 2) * 3, -5 + k * 2, ship, 0.9);
  const sr = rng(8);
  const shipC = [];
  for (let x = -26; x < 42; x += 6.4) for (let z = -5; z <= 5; z += 2.6) { const n = 1 + Math.floor(sr() * 3); for (let k = 0; k < n; k++) shipC.push([x, 9.3 + k * 2.6, z, cols[Math.floor(sr() * cols.length)]]); }
  const sm2 = new THREE.InstancedMesh(cg, mat(0xffffff, { map: ctex }), shipC.length);
  shipC.forEach(([x, y, z, c], i) => { m4.makeTranslation(x, y, z); sm2.setMatrixAt(i, m4); sm2.setColorAt(i, cc.set(c)); });
  ship.add(sm2);
  // farolas del puerto
  for (let k = -3; k <= 3; k++) { cyl(0.12, 0.12, 10, 0x50545e, k * 20, 5, 4, g); glow(0xffd59a, 4, k * 20, 10, 4, g, 0.85); }
  // agente de aduanas con linterna
  const officer = new Person({ face: 'officer',  hair: 0x4a3020, shirt: 0x1d2a44, shorts: 0x1d2a44, longSleeve: true, trousers: true, cap: 0x1d2a44, beard: false });
  g.add(officer.root);
  const flash = new THREE.SpotLight(0xffffff, 12, 12, 0.35, 0.6); g.add(flash); g.add(flash.target);
  const dog = new THREE.Group(); g.add(dog);
  const dbody = cap(0.16, 0.45, 0x2a1d14, dog); dbody.rotation.z = Math.PI / 2; dbody.position.y = 0.5;
  sph(0.15, 0x2a1d14, 0.42, 0.68, 0, dog); box(0.16, 0.1, 0.12, 0x2a1d14, 0.58, 0.64, 0, dog);
  for (const [dx, dz] of [[-0.2, 0.1], [-0.2, -0.1], [0.25, 0.1], [0.25, -0.1]]) { const l = cyl(0.04, 0.04, 0.4, 0x2a1d14, dx, 0.2, dz, dog); }
  for (const dz of [-0.07, 0.07]) box(0.05, 0.12, 0.04, 0x1a120c, 0.4, 0.82, dz, dog);
  return { g, open, bricks, officer, flash, dog, ship, fog: [0xd98a6a, 60, 420], update(t) { ship.position.x = -10 + t * 0.4; } };
}
function cap(r, len, color, parent) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), mat(color)); ink(m, 0.012); parent.add(m); return m; }

// ============ FIESTA FAMILIAR (noche) ============
export function party() {
  const g = new THREE.Group();
  lights(g, { sky: 0x7a5ab8, ground: 0x2a1e2a, hemi: 0.8, sun: 0xffc98a, sunI: 2.0, sunPos: [3, 6, 6], rim: 0x6a7dff, rimI: 1.4 });
  skyDome(0x0c0a24, 0x3a2550, g);
  const gr = plane(80, 80, mat(0x2f5a2c), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2;
  box(16, 7, 8, 0xcdb89a, 0, 3.5, -10, g);
  for (let i = -2; i <= 2; i++) { box(1.4, 1.6, 0.2, 0xffcf7a, i * 3, 4, -5.95, g, { mat: new THREE.MeshBasicMaterial({ color: 0xffcf7a }) }); }
  box(18, 0.6, 9, 0x6a3a2a, 0, 7.3, -10, g);
  // guirnalda de luces
  const bulbs = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i <= 24; i++) { const x = -9 + i * 0.75, sag = Math.sin(i / 24 * Math.PI) * 0.9; const s = glow([0xffd27a, 0xff7ad2, 0x7ad2ff][i % 3], 0.8, x, 4.2 - sag, -4 + k * 3.5, g, 0.95); bulbs.push(s); }
  // mesa
  box(4, 0.1, 1.4, 0xf2f2f2, 0, 0.9, -1.5, g); for (const x of [-1.8, 1.8]) for (const z of [-2, -1]) box(0.08, 0.9, 0.08, 0x5a3a2a, x, 0.45, z, g);
  for (let i = 0; i < 5; i++) cyl(0.05, 0.05, 0.2, [0x2a8a3a, 0xc83a3a, 0xf0c040][i % 3], -1.5 + i * 0.75, 1.05, -1.5, g);
  const p = new Person({ face: 'promes',  beard: true, shirt: 0xf2f2f2, shorts: 0x2a2a35, trousers: true }); g.add(p.root);
  const cousin = new Person({ face: 'cousin',  shirt: 0x7a2a3a, shorts: 0x2a2a35, trousers: true, beard: false }); g.add(cousin.root);
  const fam = [];
  for (let i = 0; i < 5; i++) { const f = new Person({ face: ['fam1', 'fam2', 'fam3'][i % 3],  shirt: [0xe8b23a, 0x3a6ad8, 0xd85a8a, 0x5ad88a, 0xffffff][i], shorts: 0x2a2a35, trousers: true, hairStyle: i % 2 ? 'long' : undefined }); g.add(f.root); fam.push(f); }
  return { g, player: p, cousin, fam, fog: [0x251a3a, 10, 60], update(t) { bulbs.forEach((b, i) => b.material.opacity = 0.75 + 0.25 * Math.sin(t * 3 + i)); } };
}

// ============ SALA DE POLICÍA (descifrado) ============
export function dataroom() {
  const g = new THREE.Group();
  lights(g, { sky: 0x3a6aff, ground: 0x0a1020, hemi: 0.7, sun: 0x9fd0ff, sunI: 1.6, sunPos: [2, 6, 8] });
  skyDome(0x02040c, 0x07122a, g);
  const fl = plane(60, 60, mat(0x0d1424), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2;
  // pantallas gigantes
  const scrT = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#04122c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,160,255,0.25)'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#5ab0ff'; c.font = '700 26px JetBrains Mono';
    const r = rng(3); for (let i = 0; i < 14; i++) { let s = ''; for (let k = 0; k < 40; k++) s += '0123456789ABCDEF#$%&'[Math.floor(r() * 20)]; c.fillText(s, 30, 40 + i * 34); }
  });
  const scr = plane(10, 5, new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }), 0, 4.2, -6, g);
  box(10.4, 5.4, 0.2, 0x111622, 0, 4.2, -6.15, g);
  // escritorio y agente
  box(3.2, 0.1, 1.2, 0x2a3040, 0, 0.85, -2, g); for (const x of [-1.5, 1.5]) box(0.1, 0.85, 1.1, 0x1d2230, x, 0.42, -2, g);
  for (const x of [-0.8, 0.8]) { box(0.9, 0.55, 0.05, 0x111, x, 1.25, -2.4, g); plane(0.82, 0.47, new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }), x, 1.25, -2.37, g); }
  const agent = new Person({ face: 'agent',  hair: 0x6a4a2a, shirt: 0x2d3c5a, shorts: 0x22283a, longSleeve: true, trousers: true, beard: false, hairStyle: 'long' });
  g.add(agent.root);
  box(0.7, 0.08, 0.6, 0x222833, 0, 0.5, -1.0, g);
  // burbujas de chat
  const bubbleTex = (hl) => canvasTex(512, 160, (c, w, h) => {
    c.fillStyle = hl ? '#e3342f' : 'rgba(30,60,110,0.92)'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 30, 30); c.fill();
    c.beginPath(); c.moveTo(60, h - 26); c.lineTo(40, h - 4); c.lineTo(100, h - 26); c.fill();
    c.fillStyle = '#fff'; c.font = hl ? '900 52px Inter' : '700 34px JetBrains Mono';
    c.textAlign = 'center'; c.fillText(hl ? '👻 FANTASMA' : '■■■ ■■■■ ■■', w / 2, hl ? 90 : 80);
  });
  const bubbles = [];
  const r = rng(21);
  const bt = bubbleTex(false), bh = bubbleTex(true);
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: bt, transparent: true, toneMapped: false, depthWrite: false }));
    m.userData = { x: (r() - 0.5) * 14, y0: r() * 12, z: -1 - r() * 8, sp: 0.4 + r() * 0.8 }; g.add(m); bubbles.push(m);
  }
  const hero = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.75), new THREE.MeshBasicMaterial({ map: bh, transparent: true, toneMapped: false }));
  hero.position.set(0, 3.2, -1.5); hero.visible = false; g.add(hero);
  return { g, agent, hero, fog: [0x050a18, 6, 40], update(t) {
    bubbles.forEach(b => { const u = b.userData; b.position.set(u.x, ((u.y0 - t * u.sp) % 12 + 12) % 12, u.z); });
  } };
}

// ============ TRIBUNAL ============
export function court() {
  const g = new THREE.Group();
  lights(g, { sky: 0xffe8c8, ground: 0x4a3020, hemi: 1.0, sun: 0xffe2b0, sunI: 2.2, sunPos: [4, 10, 8], rim: 0xa0b8ff, rimI: 0.6 });
  skyDome(0x1a120c, 0x2a1d14, g);
  const woodT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#7a4a2a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 128) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x, 0, 6, h); c.fillStyle = 'rgba(255,220,180,0.06)'; c.fillRect(x + 10, 20, 108, h - 40); } }, { repeat: [4, 1] });
  const wm = mat(0xffffff, { map: woodT });
  box(20, 9, 0.3, 0, 0, 4.5, -6, g, { mat: wm });
  box(20, 9, 0.3, 0, 0, 4.5, 9, g, { mat: wm }); box(0.3, 9, 16, 0, -9, 4.5, 1.5, g, { mat: wm }); box(0.3, 9, 16, 0, 9, 4.5, 1.5, g, { mat: wm });
  const fl = plane(30, 30, mat(0x5a3a26, { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5c3b26'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,0.3)'; for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [8, 8] }) }), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2;
  // estrado del juez
  box(7, 1.9, 1.6, 0, 0, 0.95, -4, g, { mat: wm }); box(7.3, 0.12, 1.8, 0x5a3218, 0, 1.95, -4, g);
  box(7, 1.25, 2.4, 0x5a3218, 0, 0.62, -4.9, g);
  // emblema de la balanza
  const emT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#5a3a10'; c.lineWidth = 8; c.beginPath(); c.moveTo(128, 50); c.lineTo(128, 200); c.moveTo(60, 90); c.lineTo(196, 90); c.moveTo(90, 210); c.lineTo(166, 210); c.stroke(); for (const x of [60, 196]) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x - 25, 150); c.lineTo(x + 25, 150); c.closePath(); c.stroke(); } });
  const em = plane(2.2, 2.2, mat(0xffffff, { map: emT, transparent: true }), 0, 6.3, -5.8, g);
  // juez
  const judge = new Person({ face: 'judge',  hair: 0xb8b8b8, shirt: 0x141418, shorts: 0x141418, longSleeve: true, trousers: true, robe: true, jabot: true, beard: false });
  judge.at(0, 1.25, -4.8, 0); g.add(judge.root);
  const gavel = new THREE.Group(); cyl(0.05, 0.05, 0.22, 0x3a2010, 0, 0, 0, gavel).rotation.z = Math.PI / 2; cyl(0.015, 0.015, 0.3, 0x3a2010, 0, -0.15, 0, gavel);
  judge.hold('R', gavel); gavel.rotation.x = Math.PI / 2;
  const block = cyl(0.1, 0.1, 0.05, 0x3a2010, -0.45, 2.04, -3.6, g);
  // banquillo del acusado
  const chair = new THREE.Group(); chair.position.set(0, 0, 0.6); g.add(chair);
  box(0.6, 0.08, 0.6, 0x4a2a18, 0, 0.5, 0, chair); box(0.6, 0.7, 0.08, 0x4a2a18, 0, 0.9, -0.28, chair);
  for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) box(0.05, 0.5, 0.05, 0x3a2010, x, 0.25, z, chair);
  // mesas laterales
  for (const x of [-4, 4]) { box(2.6, 0.1, 1.1, 0x5a3218, x, 0.85, -1, g); box(2.4, 0.8, 0.08, 0x4a2a18, x, 0.42, -0.5, g); }
  const pros = new Person({ face: 'pros',  hair: 0x2a2018, shirt: 0x141418, shorts: 0x141418, longSleeve: true, trousers: true, robe: true, jabot: true, beard: false, hairStyle: 'long' });
  pros.at(4, 0, -1.6, -0.4); g.add(pros.root);
  const defendant = new Person({ face: 'promes',  beard: true, shirt: 0xf2f2f2, shorts: 0x1d2433, longSleeve: true, trousers: true, tie: 0x1d2433 }); g.add(defendant.root);
  const fill = new THREE.DirectionalLight(0xffe0c0, 1.6); fill.position.set(-3, 5, -8); g.add(fill);
  const spot = new THREE.SpotLight(0xfff0d0, 25, 14, 0.32, 0.6); spot.position.set(0, 8, 2); spot.target.position.set(0, 0, 0.6); g.add(spot, spot.target);
  const spotCone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  spotCone.position.set(0, 4.3, 0.8); g.add(spotCone);
  return { g, judge, gavel, chair, defendant, pros, spot, spotCone, fog: [0x2a1d14, 10, 60], update() {} };
}

// ============ DUBÁI ============
export function dubai() {
  const g = new THREE.Group();
  lights(g, { sky: 0xffc89a, ground: 0x6a4a3a, hemi: 1.0, sun: 0xffa060, sunI: 2.6, sunPos: [-30, 10, -20], rim: 0x8a7dff, rimI: 1.0, rimPos: [10, 5, 10] });
  skyDome(0x3b3a7a, 0xffa25e, g);
  glow(0xffd08a, 60, -60, 14, -250, g, 1);
  const gr = plane(800, 800, mat(0xc79a6a), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2;
  const road = plane(400, 10, mat(0x3a3a42), 0, 0.02, 0, g); road.rotation.x = -Math.PI / 2;
  const winT = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#2b3c5c'; c.fillRect(0, 0, w, h); const r = rng(2); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 14) { c.fillStyle = r() < 0.35 ? '#ffd88a' : 'rgba(150,180,230,0.35)'; c.fillRect(x, y, 8, 6); } }, { repeat: [1, 3] });
  const r = rng(31);
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 300, z = -80 - r() * 160, w = 8 + r() * 14, h = 30 + r() * 90;
    const b = box(w, h, w, 0, x, h / 2, z, g, { mat: mat(0xffffff, { map: winT }), th: 0.15 });
    if (r() < 0.4) cyl(0.3, 0.6, 14, 0x9aa6b8, x, h + 7, z, g);
  }
  // torre gigante escalonada
  const tw = new THREE.Group(); tw.position.set(20, 0, -150); g.add(tw);
  let y = 0; for (let k = 0; k < 9; k++) { const rr = 14 - k * 1.4, hh = 30 - k * 1.5; cyl(rr * 0.8, rr, hh, 0, 0, y + hh / 2, 0, tw, { mat: mat(0xffffff, { map: winT }), seg: 6, th: 0.2 }); y += hh; }
  cyl(0.3, 1.5, 60, 0xb8c4d8, 0, y + 30, 0, tw, { th: 0.15 });
  // palmeras
  for (let k = -6; k <= 6; k++) { const x = k * 9, z = -9; cyl(0.25, 0.35, 7, 0x8a6a40, x, 3.5, z, g); for (let f = 0; f < 6; f++) { const l = box(3, 0.08, 0.6, 0x3e8a3a, x + Math.cos(f) * 1.3, 7.2, z + Math.sin(f) * 1.3, g, { th: 0.03 }); l.rotation.y = -f; l.rotation.z = -0.35; } }
  const player = new Person({ face: 'promes',  beard: true, shirt: 0xf2f2f2, shorts: 0x2a2a35, trousers: true, longSleeve: true }); g.add(player.root);
  const cops = [0, 1].map(() => { const c = new Person({ face: 'cop',  hair: 0x111, shirt: 0xd8cfb0, shorts: 0x5a4a30, trousers: true, longSleeve: true, cap: 0x2a3a2a, beard: true }); g.add(c.root); return c; });
  // coche patrulla
  const car = new THREE.Group(); g.add(car);
  box(4.4, 0.9, 1.9, 0xf4f4f4, 0, 0.75, 0, car); box(2.4, 0.7, 1.7, 0x2a3c5a, -0.2, 1.5, 0, car);
  box(4.42, 0.25, 1.92, 0x1f7a3a, 0, 0.8, 0, car, { ink: false });
  for (const [x, z] of [[-1.4, 0.95], [1.4, 0.95], [-1.4, -0.95], [1.4, -0.95]]) { const w = cyl(0.38, 0.38, 0.3, 0x111, x, 0.38, z, car); w.rotation.x = Math.PI / 2; }
  const sirenR = glow(0xff2a2a, 1.4, -0.3, 1.95, 0.3, car, 1), sirenB = glow(0x2a6aff, 1.4, -0.3, 1.95, -0.3, car, 1);
  // avión
  const plane3 = new THREE.Group(); g.add(plane3);
  const fus = cap(1.0, 9, 0xf4f4f4, plane3); fus.rotation.z = Math.PI / 2;
  box(3, 0.25, 13, 0xe8e8e8, 0.5, 0, 0, plane3); box(1.5, 2.6, 0.25, 0xd02a2a, -5, 1.6, 0, plane3); box(1.2, 0.2, 4, 0xe8e8e8, -5, 0.3, 0, plane3);
  for (let k = 0; k < 10; k++) for (const s of [-1, 1]) box(0.3, 0.3, 0.05, 0x22324a, -3.5 + k * 0.8, 0.35, s * 0.98, plane3, { ink: false });
  return { g, player, cops, car, plane: plane3, fog: [0xf0a070, 60, 380], update(t) { const on = Math.floor(t * 6) % 2; sirenR.material.opacity = on; sirenB.material.opacity = 1 - on; } };
}

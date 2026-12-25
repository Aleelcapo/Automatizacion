// Estadio de fútbol nocturno: césped con franjas, líneas, arcos con red, carteles LED propios,
// gradas llenas de puntitos de colores, torres de luz con halo.
import * as THREE from 'three';
import { toonMaterial } from './toon';

function mkRand(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function glowTex(size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size); return new THREE.CanvasTexture(c);
}
function dotTex() {
  const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s); return new THREE.CanvasTexture(c);
}

function pitchTex() {
  // 1 px = 10 cm; cancha 105 x 68 con 10 m de margen
  const W = 1250, H = 880, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const X = (m: number) => (m + 62.5) * 10, Y = (m: number) => (m + 44) * 10;
  g.fillStyle = '#2f7a35'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#3a8c3f' : '#2f7a35'; g.fillRect(X(-52.5 + i * 105 / 18), Y(-34), 105 / 18 * 10 + 1, 680); }
  // variación suave
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,200'},0.035)`; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, 6 + Math.random() * 20, 3 + Math.random() * 8, Math.random() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 1.4;
  g.strokeRect(X(-52.5), Y(-34), 1050, 680);
  g.beginPath(); g.moveTo(X(0), Y(-34)); g.lineTo(X(0), Y(34)); g.stroke();
  g.beginPath(); g.arc(X(0), Y(0), 91.5, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(X(0), Y(0), 2.5, 0, 7); g.fill();
  for (const s of [-1, 1]) {
    const gx = X(s * 52.5);
    g.strokeRect(s < 0 ? gx : gx - 165, Y(-20.16), 165, 403.2);
    g.strokeRect(s < 0 ? gx : gx - 55, Y(-9.16), 55, 183.2);
    g.beginPath(); g.arc(X(s * 41.5), Y(0), 2.5, 0, 7); g.fill();
    g.beginPath(); g.arc(X(s * 41.5), Y(0), 91.5, s < 0 ? -0.93 : Math.PI - 0.93, s < 0 ? 0.93 : Math.PI + 0.93); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function netTex() {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d')!; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * s / 4, 0); g.lineTo(i * s / 4, s); g.stroke(); g.beginPath(); g.moveTo(0, i * s / 4); g.lineTo(s, i * s / 4); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

const SPONSORS = ['VELOX', 'ZETA SPORT', 'NOVA BANK', 'CORAL', 'AERO+', 'KAPPA RED', 'MUNDI', 'SOLAR', 'PIXEL TV', 'BRAVA'];
function boardTex(seed: number) {
  const W = 2048, H = 96, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext("2d")!; const r = mkRand(Math.abs(Math.floor(seed)) * 13 + 17);
  let x = 0, i = Math.floor(r() * SPONSORS.length);
  const pal = [['#0c1a40', '#ffffff'], ['#b0101a', '#ffffff'], ['#101010', '#ffd23a'], ['#f2f2f2', '#c0101a'], ['#0a5a30', '#ffffff']];
  while (x < W) {
    const w = 300 + r() * 120, p = pal[Math.floor(r() * pal.length)];
    g.fillStyle = p[0]; g.fillRect(x, 0, w, H);
    g.fillStyle = p[1]; g.font = 'italic 900 58px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(SPONSORS[i++ % SPONSORS.length], x + w / 2, H / 2 + 3); x += w;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export type Stadium = { group: THREE.Group; ball: THREE.Mesh; goals: THREE.Group[]; net: THREE.Mesh[]; crowd: THREE.Points; flashes: THREE.Points; glows: THREE.Sprite[]; key: THREE.DirectionalLight };

export function ballMesh() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#151515';
  for (let i = 0; i < 12; i++) { const x = (i % 6) * 85 + (i < 6 ? 20 : 62), y = i < 6 ? 70 : 180; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); } g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16), toonMaterial({ map: t, spec: 1.0, shininess: 30, rim: 0.3 }));
  m.castShadow = true; return m;
}

export function buildStadium(scene: THREE.Scene, opts: { crowd?: boolean; seed?: number; crowdColors?: string[]; empty?: boolean } = {}): Stadium {
  const rnd = mkRand(opts.seed ?? 3);
  const group = new THREE.Group(); scene.add(group);
  // césped
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(125, 88), toonMaterial({ map: pitchTex(), rim: 0, shadeTint: 0x305060 }));
  pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; group.add(pitch);
  // arcos (en x = ±52.5, mirando al centro)
  const postM = toonMaterial({ color: 0xffffff, spec: 0.8, rim: 0.2 });
  const netM = new THREE.MeshBasicMaterial({ map: netTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.75 });
  const goals: THREE.Group[] = [], net: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const gg = new THREE.Group(); gg.position.set(s * 52.5, 0, 0); gg.rotation.y = s > 0 ? Math.PI : 0;
    const p = (w: number, h: number, d: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), postM); m.position.set(x, y, z); m.castShadow = true; gg.add(m); };
    p(0.12, 2.44, 0.12, 0, 1.22, -3.66); p(0.12, 2.44, 0.12, 0, 1.22, 3.66); p(0.12, 0.12, 7.44, 0, 2.44, 0);
    const mkNet = (geo: THREE.BufferGeometry, rx: number, ry: number) => { const t = (netM.map as THREE.Texture).clone(); t.repeat.set(rx, ry); t.needsUpdate = true; const m = new THREE.Mesh(geo, netM.clone()); (m.material as THREE.MeshBasicMaterial).map = t; gg.add(m); net.push(m); return m; };
    const back = mkNet(new THREE.PlaneGeometry(7.32, 2.44, 8, 4), 40, 14); back.position.set(-1.8, 1.22, 0); back.rotation.y = Math.PI / 2;
    const top = mkNet(new THREE.PlaneGeometry(1.8, 7.32), 10, 40); top.position.set(-0.9, 2.44, 0); top.rotation.x = -Math.PI / 2;
    for (const z of [-3.66, 3.66]) { const sd = mkNet(new THREE.PlaneGeometry(1.8, 2.44), 10, 14); sd.position.set(-0.9, 1.22, z); }
    group.add(gg); goals.push(gg);
  }
  // carteles LED
  const boardM = (seed: number) => new THREE.MeshBasicMaterial({ map: boardTex(seed), color: 0xdddddd });
  for (const [x, z, ry, w] of [[0, -38, 0, 110], [0, 38, Math.PI, 110], [-58, 0, Math.PI / 2, 76], [58, 0, -Math.PI / 2, 76]] as const) {
    const t = boardM(Math.floor(x + z + 7)); (t.map as THREE.Texture).wrapS = THREE.RepeatWrapping; (t.map as THREE.Texture).repeat.x = w / 40;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9), t); b.position.set(x, 0.45, z); b.rotation.y = ry; group.add(b);
  }
  // gradas: bloques escalonados oscuros + público como puntos
  const standM = toonMaterial({ color: 0x1a1c24, rim: 0 });
  const pos: number[] = [], col: number[] = [];
  const pal = (opts.crowdColors ?? ['#ffffff', '#e8343c', '#ffd34a', '#f0f0f0', '#d41e2a', '#7aa8ff']).map((c) => new THREE.Color(c));
  for (const side of [0, 1, 2, 3]) {
    const along = side < 2 ? 120 : 84, base = side < 2 ? 41 : 61;
    for (let row = 0; row < 34; row++) {
      const d = base + row * 0.85, y = 0.9 + row * 0.62;
      if (row % 4 === 0) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(along + row * 1.7, 2.6, 3.6), standM);
        const off = d + 1.6; step.position.y = y - 1.3;
        if (side === 0) step.position.z = -off; else if (side === 1) step.position.z = off; else if (side === 2) { step.position.x = -off; step.rotation.y = Math.PI / 2; } else { step.position.x = off; step.rotation.y = Math.PI / 2; }
        group.add(step);
      }
      if (opts.empty) continue;
      const n = Math.floor((along + row * 1.7) * 2.3);
      for (let i = 0; i < n; i++) {
        const a = (i / n - 0.5) * (along + row * 1.7) + (rnd() - 0.5) * 0.3;
        const yy = y + rnd() * 0.25, dd = d + (rnd() - 0.5) * 0.3;
        if (side === 0) pos.push(a, yy, -dd); else if (side === 1) pos.push(a, yy, dd); else if (side === 2) pos.push(-dd, yy, a); else pos.push(dd, yy, a);
        const c = pal[Math.floor(rnd() * pal.length)].clone().multiplyScalar(0.25 + rnd() * 0.65);
        col.push(c.r, c.g, c.b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos.length ? pos : [0, -100, 0], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col.length ? col : [0, 0, 0], 3));
  const crowd = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.55, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, alphaTest: 0.05 }));
  group.add(crowd);
  // flashes de cámaras
  const fp: number[] = [];
  for (let i = 0; i < 160; i++) { const side = Math.floor(rnd() * 4), a = (rnd() - 0.5) * 100, d = 44 + rnd() * 26, y = 2 + rnd() * 18; if (side === 0) fp.push(a, y, -d); else if (side === 1) fp.push(a, y, d); else if (side === 2) fp.push(-d - 18, y, a * 0.7); else fp.push(d + 18, y, a * 0.7); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  const flashes = new THREE.Points(fg, new THREE.PointsMaterial({ size: 1.6, map: dotTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flashes.visible = !opts.empty; group.add(flashes);
  // torres de luz
  const glows: THREE.Sprite[] = [];
  const halo = new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff2dc, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff6e8).multiplyScalar(4) });
  for (const [x, z] of [[-62, -48], [62, -48], [-62, 48], [62, 48]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 40, 8), new THREE.MeshLambertMaterial({ color: 0x15161c })); pole.position.set(x, 20, z); group.add(pole);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), lampM); l.position.set(x + (i - 2.5) * 1.6 * (z > 0 ? 1 : -1) * 0, 40 + j * 1.2, z); l.position.x += (i - 2.5) * 1.6; l.lookAt(0, 0, 0); group.add(l);
    }
    const sp = new THREE.Sprite(halo); sp.scale.setScalar(26); sp.position.set(x, 41.2, z); group.add(sp); glows.push(sp);
  }
  // techo / cielo nocturno
  scene.background = new THREE.Color(0x06070c);
  scene.fog = new THREE.Fog(0x0a0c14, 70, 160);
  // luces: luna/torres (direccional con sombra), relleno de cielo, contraluz cálida
  scene.add(new THREE.HemisphereLight(0xb8c8ff, 0x1a2a12, 0.55));
  const key = new THREE.DirectionalLight(0xfff1de, 2.2); key.position.set(30, 45, 25); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera as THREE.OrthographicCamera; sc.left = sc.bottom = -8; sc.right = sc.top = 8; sc.near = 10; sc.far = 120;
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  const ball = ballMesh(); ball.position.set(0, 0.11, 0); group.add(ball);
  return { group, ball, goals, net, crowd, flashes, glows, key };
}

/** Mueve la sombra del sol para que siga a un punto (sombras nítidas cerca de los personajes). */
export function followShadow(key: THREE.DirectionalLight, x: number, z: number) {
  key.target.position.set(x, 0, z); key.position.set(x + 30, 45, z + 25); key.target.updateMatrixWorld();
}

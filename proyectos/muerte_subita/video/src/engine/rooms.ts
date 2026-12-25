// Escenarios interiores (vestuario azul con lockers, habitación de hospital) y objetos.
import * as THREE from 'three';
import { toonMaterial } from './toon';

function canvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, parent?: THREE.Object3D) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
  parent?.add(o); return o;
};

function lockerTex() {
  return canvas(512, 1024, (g) => {
    g.fillStyle = '#1f4fa8'; g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = '#0d2a66'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 996);
    g.fillStyle = '#163d88'; for (let i = 0; i < 6; i++) g.fillRect(150, 90 + i * 34, 212, 14);
    g.fillStyle = '#c9d4e8'; g.fillRect(420, 480, 26, 90);
    g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(30, 30, 40, 960);
  });
}
function tileTex(a: string, b: string, n = 8) {
  return canvas(512, 512, (g) => {
    g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.strokeStyle = b; g.lineWidth = 4;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * 512 / n, 0); g.lineTo(i * 512 / n, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 512 / n); g.lineTo(512, i * 512 / n); g.stroke(); }
  });
}
function windowTex(warm = true) {
  return canvas(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, warm ? '#ffe6a8' : '#3a5a9a'); gr.addColorStop(1, warm ? '#ffb35a' : '#16244a');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1a1410'; g.fillRect(122, 0, 12, 256); g.fillRect(0, 122, 256, 12);
    g.strokeStyle = '#1a1410'; g.lineWidth = 16; g.strokeRect(0, 0, 256, 256);
  });
}

/** Camiseta enmarcada (dibujada) con el dorsal. */
export function shirtFrame(num = '16', name = 'PUERTA') {
  const t = canvas(512, 640, (g) => {
    g.fillStyle = '#121418'; g.fillRect(0, 0, 512, 640);
    g.fillStyle = '#f2f2f0'; g.beginPath();
    g.moveTo(170, 70); g.lineTo(100, 100); g.lineTo(30, 200); g.lineTo(100, 250); g.lineTo(130, 215); g.lineTo(130, 590); g.lineTo(382, 590); g.lineTo(382, 215); g.lineTo(412, 250); g.lineTo(482, 200); g.lineTo(412, 100); g.lineTo(342, 70);
    g.quadraticCurveTo(256, 120, 170, 70); g.fill();
    g.fillStyle = '#c40d18'; g.fillRect(130, 560, 252, 30); g.fillRect(36, 192, 70, 14); g.fillRect(406, 192, 70, 14);
    g.textAlign = 'center'; g.fillStyle = '#c40d18'; g.strokeStyle = '#111'; g.lineWidth = 6;
    g.font = '900 54px Poppins, sans-serif'; g.strokeText(name, 256, 205); g.fillText(name, 256, 205);
    g.font = '900 230px Poppins, sans-serif'; g.strokeText(num, 256, 440); g.fillText(num, 256, 440);
  });
  const grp = new THREE.Group();
  box(1.1, 1.36, 0.08, toonMaterial({ color: 0x2a1c12, spec: 0.6, rim: 0.2 }), 0, 0, 0, grp);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.2), toonMaterial({ map: t, rim: 0, spec: 0.2 })); face.position.z = 0.045; grp.add(face);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.06 })); glass.position.z = 0.05; grp.add(glass);
  return grp;
}

/** Trofeo (copa) dorado. */
export function trophy() {
  const m = toonMaterial({ color: 0xf0b83a, spec: 2.0, shininess: 40, rim: 0.5, rimColor: 0xfff0b0, shadeTint: 0x7a4a10 });
  const pts: THREE.Vector2[] = [];
  const prof = [[0.0, 0], [0.12, 0], [0.12, 0.04], [0.05, 0.06], [0.035, 0.12], [0.03, 0.2], [0.06, 0.24], [0.14, 0.32], [0.17, 0.45], [0.16, 0.55], [0.15, 0.56]];
  for (const [r, y] of prof) pts.push(new THREE.Vector2(r, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), m); cup.castShadow = true;
  const g = new THREE.Group(); g.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 10, 24, Math.PI * 1.3), m); h.position.set(s * 0.18, 0.42, 0); h.rotation.z = s > 0 ? -Math.PI * 0.65 : Math.PI * 0.35; g.add(h); }
  return g;
}

/** Desfibrilador en su gabinete de pared. */
export function defibCabinet() {
  const t = canvas(512, 640, (g) => {
    g.fillStyle = '#18a34a'; g.fillRect(0, 0, 512, 640);
    g.fillStyle = '#fff'; g.fillRect(30, 30, 452, 580);
    g.fillStyle = '#18a34a'; g.fillRect(50, 50, 412, 120);
    g.fillStyle = '#fff'; g.font = '900 64px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('DEA', 256, 135);
    // corazón con rayo
    g.fillStyle = '#d81b2a'; g.beginPath(); const cx = 256, cy = 360, s = 150;
    g.moveTo(cx, cy + s * 0.75); g.bezierCurveTo(cx - s * 1.2, cy - s * 0.1, cx - s * 0.6, cy - s * 0.95, cx, cy - s * 0.35);
    g.bezierCurveTo(cx + s * 0.6, cy - s * 0.95, cx + s * 1.2, cy - s * 0.1, cx, cy + s * 0.75); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(275, 230); g.lineTo(220, 370); g.lineTo(262, 370); g.lineTo(236, 480); g.lineTo(306, 320); g.lineTo(262, 320); g.lineTo(290, 230); g.fill();
    g.fillStyle = '#18a34a'; g.font = '800 40px Poppins, sans-serif'; g.fillText('DESFIBRILADOR', 256, 580);
  });
  const grp = new THREE.Group();
  box(0.62, 0.78, 0.18, toonMaterial({ color: 0x18a34a, spec: 0.6, rim: 0.2 }), 0, 0, 0, grp);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshBasicMaterial({ map: t })); face.position.z = 0.092; grp.add(face);
  return grp;
}

/** Monitor cardíaco con pantalla dibujada por frame. */
export function ecgMonitor() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group();
  box(0.62, 0.44, 0.12, toonMaterial({ color: 0x2b2f38, spec: 0.5, rim: 0.2 }), 0, 0, 0, grp);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), new THREE.MeshBasicMaterial({ map: t, color: 0xffffff })); scr.position.z = 0.062; grp.add(scr);
  const draw = (time: number, bpm: number, flat = false) => {
    const g = c.getContext('2d')!; g.fillStyle = '#04120a'; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = 'rgba(40,120,60,0.35)'; g.lineWidth = 1; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); } for (let y = 0; y < 320; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.strokeStyle = flat ? '#ff3b3b' : '#38ff7a'; g.lineWidth = 5; g.shadowColor = g.strokeStyle; g.shadowBlur = 12; g.beginPath();
    const period = 60 / bpm;
    for (let x = 0; x <= 512; x += 2) {
      const tt = time - (512 - x) / 512 * 2.0; const ph = ((tt % period) + period) % period / period;
      let y = 170;
      if (!flat) { if (ph > 0.1 && ph < 0.14) y -= 18; if (ph > 0.2 && ph < 0.23) y += 20; if (ph >= 0.23 && ph < 0.27) y -= 110 * (1 - Math.abs(ph - 0.25) / 0.02); if (ph > 0.27 && ph < 0.3) y += 30; if (ph > 0.42 && ph < 0.52) y -= 20 * Math.sin((ph - 0.42) / 0.1 * Math.PI); }
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke(); g.shadowBlur = 0;
    g.fillStyle = flat ? '#ff3b3b' : '#38ff7a'; g.font = '800 64px Poppins, sans-serif'; g.textAlign = 'right'; g.fillText(flat ? '0' : String(bpm), 490, 70);
    g.font = '700 22px Poppins, sans-serif'; g.fillText('BPM', 490, 98);
    t.needsUpdate = true;
  };
  draw(0, 72);
  return { grp, draw };
}

export type Room = { group: THREE.Group; props: Record<string, any> };

/** Vestuario azul con lockers, banco, camiseta enmarcada y desfibrilador. */
export function buildLockerRoom(scene: THREE.Scene): Room {
  const group = new THREE.Group(); scene.add(group);
  const floorT = tileTex('#5a6a80', '#3e4b5e', 10); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toonMaterial({ map: floorT, rim: 0, spec: 0.6, shininess: 30 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  const wallM = toonMaterial({ color: 0x2a3f6a, rim: 0 });
  box(14, 4, 0.2, wallM, 0, 2, -2.2, group); box(0.2, 4, 14, wallM, -5, 2, 0, group); box(0.2, 4, 14, wallM, 5, 2, 0, group);
  const ceil = box(14, 0.2, 14, toonMaterial({ color: 0x12182a, rim: 0 }), 0, 4, 0, group); ceil.castShadow = false;
  const lt = lockerTex(); const lm = toonMaterial({ map: lt, spec: 0.8, shininess: 26, rim: 0.15, shadeTint: 0x203060 });
  for (let i = -6; i <= 6; i++) box(0.62, 2.1, 0.5, lm, i * 0.64, 1.05, -1.9, group);
  for (let i = -2; i <= 4; i++) { const l = box(0.62, 2.1, 0.5, lm, -4.7, 1.05, i * 0.64); l.rotation.y = Math.PI / 2; }
  // banco de madera
  const wood = toonMaterial({ color: 0xb07a42, spec: 0.5, rim: 0.2 });
  box(4.2, 0.08, 0.42, wood, 0, 0.46, -1.1, group);
  for (const x of [-1.8, 0, 1.8]) box(0.08, 0.44, 0.36, toonMaterial({ color: 0x3a3e46 }), x, 0.22, -1.1, group);
  // ventana alta con luz cálida
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.7), new THREE.MeshBasicMaterial({ map: windowTex(true), color: 0xffffff })); win.position.set(2.6, 3.2, -2.09); group.add(win);
  const frame = shirtFrame(); frame.position.set(-1.9, 2.75, -1.62); group.add(frame); frame.scale.setScalar(0.62);
  const defib = defibCabinet(); defib.position.set(4.88, 1.5, -0.6); defib.rotation.y = -Math.PI / 2; group.add(defib);
  // luces: tubo frío cenital + calidez de ventana + contraluz
  scene.background = new THREE.Color(0x0a0e18); scene.fog = new THREE.Fog(0x0a0e18, 8, 18);
  const key = new THREE.DirectionalLight(0xeaf2ff, 1.9); key.position.set(1.5, 3.8, 2.5); key.target.position.set(0, 0.8, -1); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera as THREE.OrthographicCamera; sc.left = sc.bottom = -4; sc.right = sc.top = 4; sc.near = 0.5; sc.far = 12; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight(0x9ab8ff, 0x2a2018, 0.6));
  const warm = new THREE.PointLight(0xffb060, 6, 7, 1.6); warm.position.set(2.6, 3.0, -1.4); scene.add(warm);
  return { group, props: { frame, defib, key } };
}

/** Habitación de hospital: cama, monitor, ventana nocturna, luz fría. */
export function buildHospital(scene: THREE.Scene): Room {
  const group = new THREE.Group(); scene.add(group);
  const floorT = tileTex('#8fa3a8', '#73888e', 8); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(2, 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), toonMaterial({ map: floorT, rim: 0, spec: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  const wallM = toonMaterial({ color: 0x5f8f92, rim: 0 });
  box(12, 3.6, 0.2, wallM, 0, 1.8, -2.4, group); box(0.2, 3.6, 12, wallM, -3.2, 1.8, 0, group); box(0.2, 3.6, 12, wallM, 3.4, 1.8, 0, group);
  box(12, 0.2, 12, toonMaterial({ color: 0x1c2a30, rim: 0 }), 0, 3.6, 0, group).castShadow = false;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ map: windowTex(false), color: 0xffffff })); win.position.set(1.4, 1.9, -2.29); group.add(win);
  // cama: base metálica, colchón, almohada, sábana (la sábana tapa el cuerpo hasta el pecho)
  const metal = toonMaterial({ color: 0xc8ccd4, spec: 1.2, shininess: 30, rim: 0.2 });
  const bed = new THREE.Group(); group.add(bed);
  box(1.05, 0.12, 2.15, metal, 0, 0.55, 0, bed);
  for (const [x, z] of [[-0.45, -1], [0.45, -1], [-0.45, 1], [0.45, 1]]) box(0.05, 0.55, 0.05, metal, x, 0.27, z, bed);
  box(1.05, 0.5, 0.05, metal, 0, 0.85, -1.08, bed);
  box(0.98, 0.16, 2.05, toonMaterial({ color: 0xe8eef0, rim: 0.1 }), 0, 0.69, 0, bed);
  const pillow = box(0.7, 0.12, 0.38, toonMaterial({ color: 0xf6f8fa, rim: 0.15 }), 0, 0.82, -0.82, bed);
  const sheet = box(1.04, 0.24, 1.15, toonMaterial({ color: 0x8fc0d8, spec: 0.3, rim: 0.2, shadeTint: 0x405070 }), 0, 0.9, 0.5, bed);
  const mon = ecgMonitor(); mon.grp.position.set(-0.95, 1.55, -1.3); mon.grp.rotation.y = 0.45; group.add(mon.grp);
  box(0.06, 1.5, 0.06, metal, -0.95, 0.75, -1.3, group);
  scene.background = new THREE.Color(0x0a1216); scene.fog = new THREE.Fog(0x0a1216, 7, 16);
  const key = new THREE.DirectionalLight(0xdff4ff, 1.4); key.position.set(-1.5, 3.4, 2.2); key.target.position.set(0, 0.7, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera as THREE.OrthographicCamera; sc.left = sc.bottom = -3; sc.right = sc.top = 3; sc.near = 0.5; sc.far = 10; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight(0x9adfff, 0x203030, 0.55));
  const glow = new THREE.PointLight(0x38ff7a, 1.6, 3, 2); glow.position.set(-0.8, 1.55, -1.0); scene.add(glow);
  const moon = new THREE.PointLight(0x5a7aff, 4, 6, 1.5); moon.position.set(1.4, 2.0, -1.8); scene.add(moon);
  return { group, props: { bed, sheet, pillow, monitor: mon, key } };
}

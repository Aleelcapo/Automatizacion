// Ring de boxeo en 3D: lona, 3 cuerdas, postes, delantal, reflectores y público como puntos de luz.
import * as THREE from 'three';
import { toonMaterial } from './toon';

export type Theme = {
  canvas: string; apron: string; ropes: [string, string, string]; post: string; pad: string;
  crowd: string[]; spot: string; rim: string; bg: string; fog: string;
};

export const THEMES: Record<string, Theme> = {
  rojo:    { canvas: '#c99a92', apron: '#7a1418', ropes: ['#d0202a', '#f2f2f2', '#2846b8'], post: '#2a2a30', pad: '#c01a22',
             crowd: ['#ff6a5a', '#ffb070', '#ffd9a0', '#ff8aa0', '#ffffff'], spot: '#ffe6d0', rim: '#ff9a7a', bg: '#140708', fog: '#2a0e10' },
  violeta: { canvas: '#a493c2', apron: '#3a1c6a', ropes: ['#d0202a', '#f2f2f2', '#2846b8'], post: '#24202e', pad: '#5a2aa0',
             crowd: ['#b08aff', '#ff8ad8', '#ffffff', '#8ab0ff', '#ffd0ff'], spot: '#efe6ff', rim: '#c08aff', bg: '#0c0718', fog: '#1c1030' },
  dorado:  { canvas: '#d2b48a', apron: '#5a3a14', ropes: ['#d0202a', '#f2f2f2', '#2846b8'], post: '#2e2a24', pad: '#c08a2a',
             crowd: ['#ffd080', '#ffb050', '#fff0c0', '#ff9a50', '#ffffff'], spot: '#fff0d8', rim: '#ffc070', bg: '#120c05', fog: '#2a1a08' },
  azul:    { canvas: '#9aaac4', apron: '#14285a', ropes: ['#d0202a', '#f2f2f2', '#2846b8'], post: '#20242e', pad: '#2846b8',
             crowd: ['#8ab8ff', '#ffffff', '#ffd27a', '#6a9aff', '#c0e0ff'], spot: '#e6f0ff', rim: '#8ab0ff', bg: '#050a16', fog: '#0c1630' },
};

function radialTex(inner: string, outer: string, size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function canvasTex(theme: Theme) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = theme.canvas; g.fillRect(0, 0, S, S);
  // pool de luz del reflector central y bordes más oscuros
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.62);
  gr.addColorStop(0, 'rgba(255,245,235,0.35)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  // logo propio en el centro de la lona
  g.save(); g.translate(S / 2, S / 2); g.globalAlpha = 0.16;
  g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 170, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.font = 'italic 900 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('KO', 0, 0); g.restore();
  // marcas de uso (rozaduras)
  g.globalAlpha = 0.035; g.fillStyle = '#000';
  for (let i = 0; i < 220; i++) { const x = Math.random() * S, y = Math.random() * S; g.beginPath(); g.ellipse(x, y, 6 + Math.random() * 18, 2 + Math.random() * 5, Math.random() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function dotTex() {
  const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s); return new THREE.CanvasTexture(c);
}

export type Ring = { group: THREE.Group; half: number; key: THREE.SpotLight; glows: THREE.Object3D[] };

export function buildRing(scene: THREE.Scene, theme: Theme, seed = 1): Ring {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const group = new THREE.Group(); scene.add(group);
  const half = 3.1, H = 0.0; // lona a y=0
  // lona
  const lona = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 0.5, 0.12, half * 2 + 0.5),
    [toonMaterial({ color: theme.apron, rim: 0 }), toonMaterial({ color: theme.apron, rim: 0 }),
     toonMaterial({ map: canvasTex(theme), rim: 0, shadeTint: 0x504060 }), toonMaterial({ color: theme.apron }),
     toonMaterial({ color: theme.apron, rim: 0 }), toonMaterial({ color: theme.apron, rim: 0 })]);
  lona.position.y = H - 0.06; lona.receiveShadow = true; group.add(lona);
  // delantal hasta el piso de la arena
  const apron = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 0.6, 1.1, half * 2 + 0.6), toonMaterial({ color: theme.apron, rim: 0.1 }));
  apron.position.y = H - 0.67; group.add(apron);
  // piso de la arena
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ color: new THREE.Color(theme.fog).multiplyScalar(0.6) }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.22; group.add(floor);
  // postes y protectores
  const postM = toonMaterial({ color: theme.post, spec: 0.8, rim: 0.2 });
  const padM = toonMaterial({ color: theme.pad, spec: 0.6, rim: 0.3 });
  const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [cx, cz] of corners) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.55, 16), postM);
    p.position.set(cx * half, H + 0.72, cz * half); p.castShadow = true; group.add(p);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.18, 16), padM);
    pad.position.set(cx * (half - 0.06), H + 0.82, cz * (half - 0.06)); pad.castShadow = true; group.add(pad);
  }
  // cuerdas: 3 alturas, colores rojo / blanco / azul
  const heights = [0.5, 0.92, 1.34];
  heights.forEach((h, i) => {
    const m = toonMaterial({ color: theme.ropes[2 - i], spec: 1.2, shininess: 40, rim: 0.25 });
    for (const [a, b] of [[[1, 1], [-1, 1]], [[-1, 1], [-1, -1]], [[-1, -1], [1, -1]], [[1, -1], [1, 1]]] as const) {
      const p0 = new THREE.Vector3(a[0] * (half - 0.08), H + h, a[1] * (half - 0.08));
      const p1 = new THREE.Vector3(b[0] * (half - 0.08), H + h, b[1] * (half - 0.08));
      const mid = p0.clone().lerp(p1, 0.5); mid.y -= 0.025; // leve comba
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const r = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.032, 10), m); r.castShadow = true; group.add(r);
    }
  });
  // público: gradas en anillos, puntos de luz de colores
  const tex = dotTex();
  const pos: number[] = [], col: number[] = [], size: number[] = [];
  for (let row = 0; row < 26; row++) {
    const R = 7.5 + row * 0.9, y = -0.6 + row * 0.55;
    const n = Math.floor(R * 2 * Math.PI * 4.2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.02;
      const rr = R + (rnd() - 0.5) * 0.5;
      pos.push(Math.cos(a) * rr * 1.08, y + rnd() * 0.35, Math.sin(a) * rr);
      const c = new THREE.Color(theme.crowd[Math.floor(rnd() * theme.crowd.length)]);
      const k = 0.25 + rnd() * 0.75 * (1 - row / 34); c.multiplyScalar(k);
      col.push(c.r, c.g, c.b); size.push(0.1 + rnd() * 0.12);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const crowd = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  group.add(crowd);
  // flashes de cámara (puntos grandes y brillantes)
  const fp: number[] = [];
  for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, R = 8 + rnd() * 18; fp.push(Math.cos(a) * R, -0.3 + rnd() * 10, Math.sin(a) * R); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  group.add(new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.7, map: tex, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  // reflectores colgantes (discos emisivos + halo)
  const glows: THREE.Object3D[] = [];
  const halo = new THREE.SpriteMaterial({ map: radialTex('rgba(255,240,220,0.9)', 'rgba(255,240,220,0)'), color: theme.spot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.spot).multiplyScalar(3) });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39, R = 4.6;
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), lampM);
    lamp.position.set(Math.cos(a) * R, 7.2, Math.sin(a) * R); lamp.lookAt(0, 0, 0); group.add(lamp);
    const sp = new THREE.Sprite(halo); sp.scale.setScalar(2.6); sp.position.copy(lamp.position); group.add(sp); glows.push(sp);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.7), new THREE.MeshLambertMaterial({ color: 0x0a0a0c }));
    box.position.copy(lamp.position).multiplyScalar(1.03); box.position.y += 0.22; box.lookAt(0, 0, 0); group.add(box);
  }
  // luces: principal (spot con sombra), relleno, contraluz
  scene.add(new THREE.HemisphereLight(new THREE.Color(theme.spot), new THREE.Color(theme.fog), 0.35));
  const key = new THREE.SpotLight(theme.spot, 70, 30, THREE.MathUtils.degToRad(30), 0.55, 2);
  key.position.set(2.2, 8, 3.2); key.target.position.set(0, 0.8, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
  scene.add(key, key.target);
  scene.background = new THREE.Color(theme.bg);
  scene.fog = new THREE.Fog(theme.bg, 14, 40);
  return { group, half, key, glows };
}

/** Sombra de contacto suave bajo los pies. */
export function contactShadow(scene: THREE.Scene) {
  const m = new THREE.MeshBasicMaterial({ map: radialTex('rgba(0,0,0,0.55)', 'rgba(0,0,0,0)', 256), transparent: true, depthWrite: false });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9), m); p.rotation.x = -Math.PI / 2; p.position.y = 0.004; scene.add(p);
  return p;
}

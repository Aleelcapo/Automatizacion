// Efectos 3D deterministas (función del tiempo): estrella de impacto, chispas, papelitos, sombra de contacto.
import * as THREE from 'three';

function starTex() {
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d')!;
  const spikes = 10;
  const path = (r0: number, r1: number) => { g.beginPath(); for (let i = 0; i < spikes * 2; i++) { const a = i / (spikes * 2) * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? r1 : r0 * (0.85 + 0.15 * Math.sin(i * 7.1)); g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); } g.closePath(); };
  path(120, 46); g.fillStyle = '#ffd23a'; g.fill();
  g.lineWidth = 8; g.strokeStyle = '#fff6d0'; g.stroke();
  path(78, 30); g.fillStyle = '#fffbe8'; g.fill();
  return new THREE.CanvasTexture(c);
}
let _st: THREE.Texture | null = null;

export class Star {
  sprite: THREE.Sprite;
  constructor(scene: THREE.Scene) {
    _st = _st ?? starTex();
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: _st, transparent: true, depthTest: false, depthWrite: false }));
    this.sprite.renderOrder = 10; this.sprite.visible = false; scene.add(this.sprite);
  }
  /** Aparece en t0 en pos y dura ~0.35 s. */
  update(t: number, t0: number, pos: THREE.Vector3, size = 0.9) {
    const d = t - t0;
    if (d < 0 || d > 0.38) { this.sprite.visible = false; return; }
    this.sprite.visible = true; this.sprite.position.copy(pos);
    const k = d < 0.08 ? d / 0.08 : 1 - (d - 0.08) / 0.3;
    this.sprite.scale.setScalar(size * (0.5 + 0.7 * Math.min(1, d / 0.08)) * (0.6 + 0.4 * k));
    (this.sprite.material as THREE.SpriteMaterial).rotation = d * 2;
    (this.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, Math.min(1, k * 1.4));
  }
}

function rand(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/** Chispas radiales en cada impacto. */
export class Sparks {
  pts: THREE.Points; n: number; dir: Float32Array;
  constructor(scene: THREE.Scene, n = 40, color = 0xfff0a0) {
    this.n = n; const r = rand(11);
    this.dir = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.3, r() - 0.5).normalize().multiplyScalar(2 + r() * 4); this.dir.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.pts.visible = false; this.pts.frustumCulled = false; scene.add(this.pts);
  }
  update(t: number, t0: number, pos: THREE.Vector3) {
    const d = t - t0; if (d < 0 || d > 0.5) { this.pts.visible = false; return; }
    this.pts.visible = true; const a = this.pts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < this.n; i++) a.setXYZ(i, pos.x + this.dir[i * 3] * d, pos.y + this.dir[i * 3 + 1] * d - 4 * d * d, pos.z + this.dir[i * 3 + 2] * d);
    a.needsUpdate = true; (this.pts.material as THREE.PointsMaterial).opacity = 1 - d / 0.5;
  }
}

/** Papelitos cayendo (rojo, blanco, dorado). */
export class Confetti {
  mesh: THREE.InstancedMesh; n: number; seeds: Float32Array; _m = new THREE.Matrix4(); _q = new THREE.Quaternion(); _e = new THREE.Euler();
  constructor(scene: THREE.Scene, n = 500, colors = ['#e01e2c', '#ffffff', '#ffc531', '#ffffff', '#e01e2c']) {
    this.n = n;
    const geo = new THREE.PlaneGeometry(0.06, 0.035);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
    const r = rand(5); this.seeds = new Float32Array(n * 6); const c = new THREE.Color();
    for (let i = 0; i < n; i++) { this.seeds.set([r(), r(), r(), r(), r(), r()], i * 6); this.mesh.setColorAt(i, c.set(colors[i % colors.length]).multiplyScalar(1.4)); }
    this.mesh.visible = false; this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  update(t: number, center: THREE.Vector3, radius = 4, height = 6, on = true) {
    this.mesh.visible = on; if (!on) return;
    for (let i = 0; i < this.n; i++) {
      const s = this.seeds.subarray(i * 6, i * 6 + 6);
      const fall = 0.6 + s[3] * 0.6, y = height - ((t * fall + s[1] * height) % height);
      const x = center.x + (s[0] - 0.5) * 2 * radius + Math.sin(t * 2 + s[4] * 9) * 0.3;
      const z = center.z + (s[2] - 0.5) * 2 * radius + Math.cos(t * 1.7 + s[5] * 9) * 0.3;
      this._e.set(t * (3 + s[4] * 5), t * (2 + s[5] * 4), s[0] * 6); this._q.setFromEuler(this._e);
      this._m.compose(new THREE.Vector3(x, center.y + y, z), this._q, new THREE.Vector3(1, 1, 1));
      this.mesh.setMatrixAt(i, this._m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

let _blob: THREE.Texture | null = null;
export function contactBlob(scene: THREE.Scene, w = 1.1, d = 0.8) {
  if (!_blob) {
    const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s); _blob = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: _blob, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; scene.add(m); return m;
}

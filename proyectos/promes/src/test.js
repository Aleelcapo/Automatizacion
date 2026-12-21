import { THREE, skyDome } from './engine.js';
import { Person, POSES } from './person.js';
const W = 1080, H = 1080;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); document.body.appendChild(r.domElement);
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
const sc = new THREE.Scene(); skyDome(0x1a1e2e, 0x3a3040, sc);
sc.add(new THREE.HemisphereLight(0xc8d4ff, 0x4a3a30, 1.1));
const key = new THREE.DirectionalLight(0xfff0dc, 2.6); key.position.set(3, 4, 5); sc.add(key);
const rim = new THREE.DirectionalLight(0xa8c0ff, 2.0); rim.position.set(-4, 3, -4); sc.add(rim);
const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
const people = {};
const mk = (k, o, x) => { const p = new Person({ face: k, ...o }); p.at(x, 0, 0, 0); p.pose(POSES.idle(0)); sc.add(p.root); people[k] = p; return p; };
mk('promes', { shirt: 0xf07a1a, shorts: 0xffffff, socks: 0xf07a1a }, 0);
mk('judge', { shirt: 0x141418, robe: true, jabot: true, longSleeve: true, trousers: true }, 1.2);
mk('coach', { shirt: 0x1d2433, longSleeve: true, trousers: true }, -1.2);
mk('pros', { shirt: 0x141418, robe: true, jabot: true, longSleeve: true, trousers: true }, 2.4);
mk('promesKid', { scale: 0.75, shirt: 0x2a62c9, shorts: 0x111 }, -2.4);
window.shot = (k, expr, mode) => {
  const p = people[k]; for (const q of Object.values(people)) q.setFace('neutral'); p.setFace(expr || 'neutral');
  const hp = p.head.getWorldPosition(new THREE.Vector3());
  if (mode === 'body') { cam.position.set(hp.x + 0.6, 1.1, 4.6); cam.lookAt(hp.x, 0.95, 0); cam.fov = 30; }
  else if (mode === 'side') { cam.position.set(hp.x + 0.6, hp.y + 0.02, 0.45); cam.lookAt(hp.x, hp.y, 0); cam.fov = 30; }
  else { cam.position.set(hp.x + 0.12, hp.y + 0.03, 0.62); cam.lookAt(hp.x, hp.y + 0.01, 0); cam.fov = 30; }
  cam.updateProjectionMatrix(); sc.updateMatrixWorld(true); r.render(sc, cam); return r.domElement.toDataURL('image/jpeg', 0.92);
};
await document.fonts.load('900 40px Poppins');
window.READY = true;

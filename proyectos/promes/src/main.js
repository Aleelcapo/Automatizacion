import { THREE, W, H, FPS, clamp } from './engine.js';
import * as WORLD from './world.js';
import { buildStory, drawOverlay } from './story.js';

const q = new URLSearchParams(location.search);
const scale = parseFloat(q.get('scale') || '1');
const RW = Math.round(W * scale), RH = Math.round(H * scale);
await document.fonts.load('900 80px Inter'); await document.fonts.load('700 20px "JetBrains Mono"');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const out = document.createElement('canvas'); out.width = RW; out.height = RH; document.body.appendChild(out);
const g2 = out.getContext('2d');

const T = await (await fetch('../timing.json')).json();
const E = {};
for (const k of ['stadium', 'cell', 'street', 'training', 'studio', 'port', 'party', 'dataroom', 'court', 'dubai']) E[k] = WORLD[k]();
const scene = new THREE.Scene();
for (const k in E) { scene.add(E[k].g); E[k].g.visible = false; }
const camera = new THREE.PerspectiveCamera(40, RW / RH, 0.01, 2000);
const story = buildStory(T, E);

function frame(f) {
  const t = f / FPS;
  let i = story.SHOTS.findIndex(s => t >= s.a && t < s.b); if (i < 0) i = story.SHOTS.length - 1;
  const sh = story.SHOTS[i], e = E[sh.env];
  for (const k in E) E[k].g.visible = k === sh.env;
  const lt = t - sh.a, u = clamp(lt / (sh.b - sh.a));
  sh.set(e, lt, u, t);
  e.update(t);
  scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]);
  e.g.updateMatrixWorld(true);
  const c = sh.cam(u);
  camera.position.copy(c.pos); camera.lookAt(c.look); camera.fov = c.fov; camera.rotateZ(c.roll || 0);
  // sacudida
  for (const k of story.KICKS) { const d = t - k; if (d >= 0 && d < 7 / FPS) { const a = (1 - d * FPS / 7) * 0.012 * (Math.floor(d * FPS) % 2 ? 1 : -1); camera.rotateZ(a); camera.rotateX(a * 0.6); } }
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  g2.drawImage(renderer.domElement, 0, 0);
  // viñeta
  const vg = g2.createRadialGradient(RW / 2, RH / 2, RH * 0.3, RW / 2, RH / 2, RH * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)'); g2.fillStyle = vg; g2.fillRect(0, 0, RW, RH);
  drawOverlay(g2, RW, RH, t, story);
  // fundido final
  const fo = clamp((t - (story.END - 0.6)) / 0.6); if (fo > 0) { g2.fillStyle = `rgba(0,0,0,${fo})`; g2.fillRect(0, 0, RW, RH); }
  const fi = clamp(1 - t / 0.25); if (fi > 0) { g2.fillStyle = `rgba(0,0,0,${fi})`; g2.fillRect(0, 0, RW, RH); }
}
window.NFRAMES = Math.ceil(story.END * FPS);
window.renderFrame = (f) => { frame(f); return out.toDataURL('image/jpeg', 0.93); };
window.SHOTS = story.SHOTS.map(s => [s.a, s.b, s.env]);
window.EVENTS = { shots: story.SHOTS.map(s => ({ a: s.a, b: s.b, env: s.env })), G: story.G.map(({ k, t0, t1, text, gold }) => ({ k, t0, t1, text, gold })), kicks: story.KICKS, end: story.END };
window.READY = true;

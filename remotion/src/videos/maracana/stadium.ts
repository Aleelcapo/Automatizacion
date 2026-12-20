// The Maracanã of 1950: an elliptical two-tier concrete bowl around the pitch, its stands painted full of people
// (white shirts and hats of 1950), a thin roof ring, the pitch with its lines and goals, and a scoreboard behind the
// east goal. Painted textures, two-tone materials (build.ts lam).
import * as THREE from "three";
import { Batch, lam, boxGeo, V } from "./build";
import { ctex, rep } from "./paint";
import { ST, BOARD } from "./story";

const TAU = Math.PI * 2;
const SKIN = ["#f2c9a2", "#e0ac80", "#c98d62", "#a86f48", "#f5d6b8"];
const SHIRT = ["#f4f2ea", "#f4f2ea", "#f4f2ea", "#ece6d6", "#f6e9b0", "#d8e6f4", "#e9d2a6", "#f4f2ea", "#cfd8c0"];

/** a block of stand: concrete step rows packed with heads and shoulders (1 tile = 8 m along x 8 rows of 0.8 m) */
const crowdTex = () => ctex("crowd1950", 1024, 512, (g, r) => {
  const rows = 8, rh = 512 / rows;
  g.fillStyle = "#a8957a"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < rows; k++) {
    const y0 = k * rh;
    g.fillStyle = "#c4ad8a"; g.fillRect(0, y0 + rh * 0.78, 1024, rh * 0.22);   // step riser
    g.fillStyle = "rgba(40,30,40,0.6)"; g.fillRect(0, y0 + rh * 0.78, 1024, 3);
    let x = r() * 8;
    while (x < 1024 + 20) {
      const w = 22 + r() * 8, sh = SHIRT[Math.floor(r() * SHIRT.length)], sk = SKIN[Math.floor(r() * SKIN.length)];
      const cx = x + w / 2, by = y0 + rh * 0.8;
      for (const ox of [-1024, 0, 1024]) {
        // shoulders + body
        g.fillStyle = sh; g.beginPath(); g.ellipse(cx + ox, by - 8, w * 0.48, 16, 0, Math.PI, 0); g.fill();
        g.strokeStyle = "rgba(36,23,38,0.75)"; g.lineWidth = 2; g.stroke();
        // head
        g.fillStyle = sk; g.beginPath(); g.ellipse(cx + ox, by - 30, 8.5, 9.5, 0, 0, TAU); g.fill(); g.stroke();
        // hat (straw / white / dark) on some
        const hr = r();
        if (hr < 0.35) { g.fillStyle = hr < 0.15 ? "#e8d39a" : hr < 0.27 ? "#f4f2ea" : "#4a4348"; g.fillRect(cx + ox - 11, by - 40, 22, 3); g.fillRect(cx + ox - 7, by - 46, 14, 7); }
        // a raised arm or a white handkerchief now and then
        if (r() < 0.12) { g.strokeStyle = sk; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + ox + 7, by - 14); g.lineTo(cx + ox + 13, by - 44); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(cx + ox + 10, by - 54, 9, 9); }
      }
      x += w + r() * 3;
    }
  }
  // a few green/yellow banners hanging off the rows
  for (let i = 0; i < 3; i++) { const x = r() * 980, y = r() * 400; g.fillStyle = i % 2 ? "#2f8a4f" : "#f2c230"; g.fillRect(x, y, 44, 26); g.strokeStyle = "rgba(36,23,38,0.8)"; g.lineWidth = 2; g.strokeRect(x, y, 44, 26); }
});
/** pitch: mowing stripes + white lines, 1 texture = whole 120 x 84 m surround */
const pitchTex = () => ctex("pitch1950", 2048, 1434, (g) => {
  const W = 2048, H = 1434, s = W / 120, px = (x: number) => (x + 60) * s, pz = (z: number) => (z + 42) * s;
  g.fillStyle = "#5f9e44"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? "rgba(255,255,220,0.07)" : "rgba(0,40,0,0.06)"; g.fillRect(px(-52.5 + i * (105 / 18)), 0, (105 / 18) * s, H); }
  g.strokeStyle = "#f4f6ef"; g.lineWidth = 0.14 * s;
  g.strokeRect(px(-52.5), pz(-34), 105 * s, 68 * s);
  g.beginPath(); g.moveTo(px(0), pz(-34)); g.lineTo(px(0), pz(34)); g.stroke();
  g.beginPath(); g.arc(px(0), pz(0), 9.15 * s, 0, TAU); g.stroke();
  for (const sx of [-1, 1]) {
    const gx = sx * 52.5;
    g.strokeRect(Math.min(px(gx), px(gx - sx * 16.5)), pz(-20.15), 16.5 * s, 40.3 * s);
    g.strokeRect(Math.min(px(gx), px(gx - sx * 5.5)), pz(-9.15), 5.5 * s, 18.3 * s);
    g.beginPath(); g.arc(px(gx - sx * 11), pz(0), 9.15 * s, sx > 0 ? Math.PI - 0.93 : -0.93, sx > 0 ? Math.PI + 0.93 : 0.93); g.stroke();
    g.fillStyle = "#f4f6ef"; g.beginPath(); g.arc(px(gx - sx * 11), pz(0), 0.25 * s, 0, TAU); g.fill();
  }
  g.fillStyle = "#f4f6ef"; g.beginPath(); g.arc(px(0), pz(0), 0.3 * s, 0, TAU); g.fill();
});
const concreteTex = () => ctex("concrete1950", 512, 512, (g, r) => {
  g.fillStyle = "#dcc6a2"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(60,50,45,0.18)"; g.fillRect(0, y, 512, 3); }
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(110,95,80,${(0.03 + r() * 0.06).toFixed(3)})`; g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 30, 0, TAU); g.fill(); }
});

/** stand profile (distance out from the inner ellipse, height): lower tier, walkway, upper tier, rim */
const TIER: [number, number][][] = [[[1.5, 2.2], [30, 15.5]], [[33, 18], [62, 31.5]]];
const at = (th: number, d: number): [number, number] => [(ST.rx + d) * Math.cos(th), (ST.rz + d) * Math.sin(th)];

/** surface swept round the ellipse through profile points (d, y); u wraps nu times, v = 0..1 across */
const sweep = (prof: [number, number][], n: number, nu: number, vrep = 1) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * TAU;
    prof.forEach(([d, y], j) => { const [x, z] = at(th, d); pos.push(x, y, z); uv.push((i / n) * nu, (j / (prof.length - 1)) * vrep); });
  }
  const m = prof.length;
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) {
    const a = i * m + j, b = (i + 1) * m + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

export const buildStadium = (root: THREE.Object3D) => {
  const b = new Batch();
  const crowd = lam("crowdM", () => ({ map: crowdTex(), side: THREE.DoubleSide }));
  const conc = lam("concM", () => ({ map: rep(concreteTex(), 1, 1), side: THREE.DoubleSide }));
  const concW = lam("concW", () => ({ map: rep(concreteTex(), 1, 1), color: "#f6e6c8", side: THREE.DoubleSide }));
  const N = 256, circ = TAU * Math.sqrt((ST.rx ** 2 + ST.rz ** 2) / 2);
  // crowd tiers: texture tile = 8 m along, 8 rows; tier slope length ~ 31 m -> ~ 4 tiles across (32 rows)
  for (const [[d0, y0], [d1, y1]] of TIER) {
    const len = Math.hypot(d1 - d0, y1 - y0), circT = TAU * Math.sqrt(((ST.rx + (d0 + d1) / 2) ** 2 + (ST.rz + (d0 + d1) / 2) ** 2) / 2);
    b.add(sweep([[d0, y0], [d1, y1]], N, Math.round(circT / 8), Math.round(len / 6.4)), crowd);
  }
  // front wall + moat edge, walkway, rim, outer facade
  b.add(sweep([[0, 0], [0, 2.2], [1.5, 2.2]], N, Math.round(circ / 8)), concW);
  b.add(sweep([[30, 15.5], [30, 16.2], [33, 16.2], [33, 18]], N, Math.round(circ / 6)), conc);
  b.add(sweep([[62, 31.5], [62, 33], [65, 33], [65, 0]], N, Math.round(circ / 6), 4), concW);
  // roof ring (marquee) cantilevered over the upper tier
  b.add(sweep([[44, 37], [66, 36.2], [66, 35.6], [44, 36.4], [44, 37]], N, Math.round(circ / 6)), lam("roofM", () => ({ color: "#efdcb8", side: THREE.DoubleSide })));
  for (let i = 0; i < 60; i++) { const th = (i / 60) * TAU, [x, z] = at(th, 64); b.add(new THREE.CylinderGeometry(0.45, 0.55, 36, 8), concW, new THREE.Matrix4().makeTranslation(x, 18, z)); }
  // pitch + running track ring
  const pg = new THREE.PlaneGeometry(120, 84); pg.rotateX(-Math.PI / 2); pg.translate(0, 0.02, 0);
  b.add(pg, lam("pitchM", () => ({ map: pitchTex() })));
  const track = sweep([[-14, 0.01], [0, 0.01]], N, Math.round(circ / 10));
  b.add(track, lam("trackM", () => ({ color: "#b8765a" })));
  // goals (white posts + crossbar, net box) at x = +-52.5
  const post = lam("postM", () => ({ color: "#ffffff" })), net = lam("netM", () => ({ color: "#e9eef0", transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  for (const sx of [-1, 1]) {
    const x = sx * 52.5;
    for (const z of [-3.66, 3.66]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 2.44, 10).translate(x, 1.22, z), post);
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 7.32, 10).rotateX(Math.PI / 2).translate(x, 2.44, 0), post);
    b.add(boxGeo(V(sx > 0 ? x : x - 2, 0, -3.66), V(sx > 0 ? x + 2 : x, 2.44, 3.66)), net);
  }
  // scoreboard behind the east goal, on two legs over the stand
  const bd = lam("boardM", () => ({ color: "#2f3a33" }));
  b.add(boxGeo(V(BOARD[0] + 0.2, BOARD[1] - 4.2, BOARD[2] - 9), V(BOARD[0] + 1.4, BOARD[1] + 4.2, BOARD[2] + 9)), bd);
  for (const z of [-6, 6]) b.add(boxGeo(V(BOARD[0] + 0.5, 0, BOARD[2] + z - 0.4), V(BOARD[0] + 1.2, BOARD[1] - 4, BOARD[2] + z + 0.4)), concW);
  b.build(root);
};

// "El Maracanazo" — first 20 s (synthetic voice, cortos/maracanazo/voice/voice_20s.wav): shots timed to the word frames
// below, camera grammar of the bridge/Pisa shorts (smootherstep glides, creeping push-ins, cuts on big reframes).
export const FPS = 30;
export const TOTAL = 618;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

/** spoken words (frame of onset) for the captions: text as written in the script, kw = highlighted keyword */
export const WORDS: { f: number; w: string; kw?: boolean }[] = [
  { f: 0, w: "¿Cómo" }, { f: 6, w: "se" }, { f: 11, w: "calla" }, { f: 21, w: "a" }, { f: 24, w: "casi" }, { f: 32, w: "200", kw: true }, { f: 49, w: "mil", kw: true },
  { f: 58, w: "brasileños?" },
  { f: 85, w: "Río" }, { f: 92, w: "de" }, { f: 97, w: "Janeiro," }, { f: 111, w: "1950.", kw: true },
  { f: 161, w: "Final" }, { f: 169, w: "del" }, { f: 176, w: "Mundial", kw: true }, { f: 190, w: "en" }, { f: 199, w: "el" }, { f: 203, w: "Maracaná,", kw: true },
  { f: 232, w: "el" }, { f: 234, w: "estadio" }, { f: 250, w: "más" }, { f: 254, w: "grande", kw: true }, { f: 268, w: "del" }, { f: 275, w: "mundo." },
  { f: 298, w: "A" }, { f: 302, w: "Brasil" }, { f: 313, w: "le" }, { f: 320, w: "alcanza" }, { f: 336, w: "con" }, { f: 342, w: "empatar.", kw: true },
  { f: 365, w: "Viene" }, { f: 371, w: "de" }, { f: 376, w: "golear" }, { f: 384, w: "7-1", kw: true }, { f: 402, w: "a Suecia" },
  { f: 417, w: "y" }, { f: 423, w: "6-1", kw: true }, { f: 438, w: "a España." },
  { f: 467, w: "Los" }, { f: 471, w: "diarios" }, { f: 482, w: "ya" }, { f: 488, w: "lo" }, { f: 492, w: "imprimieron" }, { f: 509, w: "campeón,", kw: true },
  { f: 529, w: "y" }, { f: 536, w: "hasta" }, { f: 543, w: "tienen" }, { f: 553, w: "lista" }, { f: 564, w: "la" }, { f: 569, w: "canción", kw: true },
  { f: 581, w: "para" }, { f: 590, w: "festejar." },
];

// ---------------- places ----------------
/** stadium: pitch along x (105 x 68), stands from an inner ellipse rx 60 / rz 44 outward */
export const ST = { rx: 60, rz: 44 };
export const BOARD: V3 = [76, 15, 0];       // scoreboard behind the east goal, facing -x
export const PLAYERS: V3 = [0, 0, 0];
export const BAND: V3 = [-18, 0, -37];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "fans" | "none" | "players" | "board" | "paper" | "band";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 85, light: "day", crowd: "fans" },       // the roaring crowd
  { id: 2, a: 85, b: 298, light: "day", crowd: "none" },     // Rio from the air -> into the bowl
  { id: 3, a: 298, b: 365, light: "day", crowd: "players" }, // a draw is enough
  { id: 4, a: 365, b: 467, light: "day", crowd: "board" },   // 7-1, 6-1 on the scoreboard
  { id: 5, a: 467, b: 529, light: "day", crowd: "paper" },   // the papers already printed it
  { id: 6, a: 529, b: TOTAL, light: "day", crowd: "band" },  // the band rehearses the victory song
];
export const XFADE: Record<number, number> = { 5: 6 };
export const FLASH_AT = 85;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

export const CAMS: Record<number, Key[]> = {
  1: [ // front row of the stand roaring, then up and wide over the full bowl on "200 mil"
    { f: 0, s: (f) => dolly([2, 2.2, -36.5], [0, 4.6, -47], pushK(f, 0, 0.003), { fov: 44, roll: 0.035 }) },
    { f: 30, dur: 34, s: (f) => dolly([14, 9, -8], [-6, 14, -52], pushK(f, 30, 0.002, 0.005, 30), { fov: 54, roll: -0.03 }) },
  ],
  2: [ // Rio from the air (Sugarloaf and the sea beyond), closer on "Maracaná", into the bowl on "el estadio"
    { f: 85, s: (f) => dolly([-330, 150, -390], [40, 0, 60], pushK(f, 85, 0.0012), { fov: 42 }) },
    { f: 196, dur: 36, s: (f) => dolly([-190, 95, -215], [0, 0, 0], pushK(f, 196, 0.0012), { fov: 42 }) },
    { f: 232, cut: true, s: (f) => dolly([10, 34, -104], [0, 2, 10], pushK(f, 232, 0.002, 0.006, 30), { fov: 58 }) },
  ],
  3: [{ f: 298, s: (f) => dolly([1.3, 1.6, -10.5], [1.2, 1.35, 0.4], pushK(f, 298, 0.0025, 0.006, 30), { fov: 44 }) }],
  4: [ // the scoreboard
    { f: 365, s: (f) => dolly([27, 8, 3], [BOARD[0], BOARD[1] - 1, BOARD[2]], pushK(f, 365, 0.002), { fov: 40 }) },
    { f: 420, dur: 22, s: (f) => dolly([30, 9, -3], [BOARD[0], BOARD[1] - 1, BOARD[2]], pushK(f, 420, 0.002), { fov: 40, roll: 0.03 }) },
  ],
  5: [{ f: 464, s: (f) => dolly([6, 14, -70], [0, 9, -10], pushK(f, 464, 0.0018), { fov: 50 }) }],
  6: [{ f: 529, s: (f) => dolly([BAND[0] + 1.2, 1.8, BAND[2] + 11.5], [BAND[0], 1.5, BAND[2]], pushK(f, 529, 0.0025), { fov: 46 }) }],
};
const KICKS: [number, number][] = [[509 / FPS, 0.6], [384 / FPS, 0.5], [423 / FPS, 0.5]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) { const n = Math.floor((t - t0) * FPS + 1e-6); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: 298, cInf: 12, focus: () => [1.2, 1.55, 0] },   // players MS
  { f: 365, cInf: 0 },
  { f: 529, cInf: 10, focus: () => [BAND[0], 1.5, BAND[2]] }, // the band
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];

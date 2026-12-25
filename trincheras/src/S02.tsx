import React from 'react';
import {H, Label, blinkAt, ease, fade, P, PAL, Rain, Shape, Svg, Vignette, W, lerp, range, rnd, sp} from './kit';
import {Soldier} from './Soldier';

const VY = 700;
// pared en perspectiva: x de lejos a cerca, con altura superior e inferior interpoladas
type Wall = {x0: number; x1: number; t0: number; t1: number; b0: number; b1: number};
const L: Wall = {x0: 292, x1: -20, t0: 566, t1: 300, b0: 1262, b1: 2080}, R: Wall = {x0: 452, x1: 1100, t0: 566, t1: 150, b0: 1262, b1: 2620};
const at = (w: Wall, u: number, k: number): P => [lerp(w.x0, w.x1, u), lerp(lerp(w.t0, w.t1, u), lerp(w.b0, w.b1, u), k)];
const WallView: React.FC<{w: Wall; id: string; dark: number}> = ({w, id, dark}) => {
  const near = (w.b1 - w.t1) / (w.b0 - w.t0), persp = (v: number) => v / (near - (near - 1) * v); // reparto en profundidad
  const q = (a: number, b: number, c: number, d: number) => `M${at(w, a, c)}L${at(w, b, c)}L${at(w, b, d)}L${at(w, a, d)}Z`;
  const cols = ['#5e4a33', '#68533a', '#55432e', '#6f593e', '#5a4731'];
  return <g>
    <path d={q(0, 1, 0, 1)} fill="#4a3a28" />
    {range(17).map(i => <g key={i}><path d={q(0, 1, .07 + i * .055, .07 + i * .055 + .05)} fill={cols[Math.floor(rnd(id + i, 0, 5))]} stroke="#2a1f13" strokeWidth={3.5} />
      <path d={`M${at(w, 0, .078 + i * .055)}L${at(w, 1, .078 + i * .055)}`} stroke="#937852" strokeWidth={2.4} opacity={.45} />
      {range(4).map(j => { const a = rnd(id + i + 'g' + j, 0, .8); return <path key={j} d={`M${at(w, a, .095 + i * .055)}L${at(w, a + .18, .097 + i * .055)}`} stroke="#33271a" strokeWidth={2.4} opacity={.6} />; })}</g>)}
    {range(6).map(i => { const a = persp((i + .3) / 6), b = a + .035 + a * .05; return <g key={i}><path d={q(a, b, .01, 1)} fill={i % 2 ? '#7a6243' : '#705a3d'} stroke="#271c10" strokeWidth={4} /><path d={`M${at(w, a + .008, .02)}L${at(w, a + .008, 1)}`} stroke="#a88a60" strokeWidth={3} opacity={.7} /></g>; })}
    {/* barro que chorrea */}
    {range(9).map(i => { const a = rnd(id + 'mu' + i, .03, .9), A = at(w, a, 0), B = at(w, a, rnd(id + 'mv' + i, .1, .32)), s = 8 + a * 26; return <path key={i} d={`M${A[0] - s} ${A[1]}C${A[0] - s * .4} ${B[1] - 60} ${B[0] - s * .4} ${B[1]} ${B[0]} ${B[1]}C${B[0] + s * .5} ${B[1]} ${A[0] + s * .4} ${B[1] - 70} ${A[0] + s} ${A[1]}Z`} fill="#3f3020" opacity={.85} />; })}
    <path d={q(0, 1, .72, 1)} fill="#2c2418" opacity={.45} /><path d={q(0, 1, 0, 1)} fill="#1a1a12" opacity={dark} />
    {/* sacos de arena */}
    {[1, 0].map(row => range(8).map(i => { const a = persp((i + (row ? .5 : 0)) / 7.2), [x, y] = at(w, a, 0), s = lerp(.24, 1, a) * (w === R ? 1.15 : .85), yy = y - (row ? 58 : 6) * s;
      return <g key={row + '-' + i} transform={`translate(${x} ${yy}) scale(${s}) rotate(${(w === R ? -14 : 16) + rnd(id + 'b' + row + i, -5, 5)})`}>
        <Shape d="M-108 6C-116 -28 -92 -48 -40 -48C0 -54 60 -52 92 -44C116 -32 116 24 94 40C50 52 -50 52 -92 42C-104 34 -106 20 -108 6Z" p={PAL.bag} dx={14} dy={18} sw={5}>
          {range(9).map(k => <path key={k} d={`M${-100 + k * 25} -50q8 50 -2 100`} stroke="#6f6649" strokeWidth={2.4} fill="none" opacity={.6} />)}<path d="M86 -46C78 -14 78 20 88 42" stroke="#4a4329" strokeWidth={5} fill="none" /></Shape></g>; }))}
  </g>;
};

const Wire: React.FC<{y: number; s: number}> = ({y, s}) => <g stroke="#3b3d33" fill="none" opacity={.85} transform={`translate(0 ${y})`}>
  {range(5).map(i => { const x = 210 + i * 74; return <g key={i}><path d={`M${x} 60L${x + rnd('wp' + i, -10, 10)} ${-34 * s}`} strokeWidth={6 * s} /></g>; })}
  {[0, 1, 2].map(k => <path key={k} d={sp(range(18).map(i => [190 + i * 22, -20 * s + k * 18 + rnd('w' + k + i, -9, 9)] as P))} strokeWidth={2.4} />)}
  {range(22).map(i => { const x = 195 + i * 17, yy = -20 * s + (i % 3) * 18; return <path key={i} d={`M${x - 5} ${yy - 6}l10 12m0 -12l-10 12`} strokeWidth={2} />; })}</g>;

/** Columna de humo: tres tonos planos superpuestos, cada uno opaco dentro de su grupo. */
const Plume: React.FC<{x: number; y: number; s: number; t: number; seed: string}> = ({x, y, s, t, seed}) => {
  const puffs = range(16).map(i => { const u = i / 15, r = (20 + u * 74) * s * rnd(seed + i, .8, 1.15); return {r, X: x + u * u * 170 * s + (Math.sin(t * .6 + i * 1.9) * 10 + rnd(seed + 'x' + i, -26, 26) * u) * s, Y: y - u * 390 * s}; });
  return <g opacity={.62}>{([['#5b605b', 0, 1], ['#6f746d', .2, .78], ['#878c83', .42, .46]] as [string, number, number][]).map(([c, o, k]) => <g key={c} fill={c}>{puffs.map((p, i) => <circle key={i} cx={p.X - p.r * o} cy={p.Y - p.r * o * .8} r={p.r * k} />)}</g>)}</g>;
};

export const S02: React.FC<{t: number; empty?: boolean}> = ({t, empty}) => {
  const up = ease((t + .45) / 2.75), z = lerp(1.1, 1, up) + Math.max(0, t - 2.4) * .022, cam = lerp(640, 0, up);
  const water = 1310;
  return <Svg>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d756f" /><stop offset=".6" stopColor="#9da096" /><stop offset="1" stopColor="#bdb8a4" /></linearGradient>
      <linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8c846b" /><stop offset=".25" stopColor="#6a5f47" /><stop offset="1" stopColor="#3a3222" /></linearGradient>
      <radialGradient id="breath"><stop offset="0" stopColor="#eef1ea" stopOpacity=".55" /><stop offset="1" stopColor="#eef1ea" stopOpacity="0" /></radialGradient>
    </defs>
    <g transform={`translate(540 760) scale(${z}) translate(-540 ${-760 - cam})`}>
      <rect x={-40} width={W + 80} height={760} y={-40} fill="url(#sky)" />
      {range(7).map(i => { const y = 40 + i * 82, x = ((rnd('cl' + i, -200, 1000) + t * (8 + i * 2)) % 1400) - 200; return <g key={i} opacity={.55}><path d={`M${x - 330} ${y + 40}C${x - 260} ${y - 20} ${x - 160} ${y - 6} ${x - 110} ${y - 34}C${x - 20} ${y - 74} ${x + 90} ${y - 40} ${x + 130} ${y - 14}C${x + 230} ${y - 24} ${x + 330} ${y + 2} ${x + 390} ${y + 34}C${x + 260} ${y + 62} ${x + 120} ${y + 44} ${x} ${y + 60}C${x - 120} ${y + 74} ${x - 240} ${y + 50} ${x - 330} ${y + 40}Z`} fill={i % 2 ? '#7f8781' : '#aaada2'} /></g>; })}
      <Plume x={330} y={560} s={1} t={t} seed="a" /><Plume x={130} y={440} s={.75} t={t + 3} seed="b" />
      <Wire y={545} s={1} />
      {/* fondo: recodo de la trinchera */}
      <path d="M280 566H464V1290H280Z" fill="#3e3223" />{range(12).map(i => <path key={i} d={`M284 ${600 + i * 56}H460`} stroke="#261d12" strokeWidth={4} />)}{[318, 372, 428].map(x => <path key={x} d={`M${x} 570V1290`} stroke="#5a4831" strokeWidth={9} />)}
      {range(4).map(i => <g key={i} transform={`translate(${300 + i * 48} 560) scale(.26)`}><Shape d="M-108 6C-116 -28 -92 -48 -40 -48C0 -54 60 -52 92 -44C116 -32 116 24 94 40C50 52 -50 52 -92 42C-104 34 -106 20 -108 6Z" p={PAL.bag} sw={8} /></g>)}
      <rect x={280} y={540} width={190} height={760} fill="#a3a393" opacity={.2} />
      <WallView w={R} id="R" dark={.3} /><WallView w={L} id="L" dark={.08} />
      {/* agua */}
      <path d={`M-40 1905L120 1545L292 ${water - 48}H452L560 1500L1160 2900H-40Z`} fill="url(#wat)" />
      <path d={`M292 ${water - 48}H452L470 1300H276Z`} fill="#a9a48d" opacity={.6} />
      {!empty && <g transform="translate(372 716) scale(.2)"><Soldier t={t + 2} moustache={null} look={[8, 3]} tilt={4} seed="k2" /></g>}<path d="M282 700h180v600h-180z" fill="#a3a393" opacity={.14} />
      {!empty && <g transform="translate(172 742) scale(.325)"><Soldier t={t + 1} hair="#6b4324" moustache={null} blink={blinkAt(t, [1.6, 3.9], .25)} look={[4, 8]} tilt={6 + Math.sin(t * .7) * 2} seed="k1" /></g>}
      {/* agua por delante de las piernas */}
      <path d={sp([[-40, 1530], [40, 1520], [110, 1532], [200, 1518], [290, 1528], [360, 1520], [470, 1524], [620, 1530]]) + 'L1160 2900H-40Z'} fill="url(#wat)" />
      <path d={`M300 ${water - 6}C330 ${water - 12} 420 ${water - 12} 450 ${water - 6}L560 1530H190Z`} fill="#756a51" opacity={.9} />
      {range(56).map(i => { const y = 1310 + Math.pow(rnd('wy' + i, 0, 1), 1.2) * 1300, k = (y - 1250) / 600, x = 372 + (rnd('wx' + i, -1, 1)) * (60 + k * 420), w = 18 + k * 90; return <path key={i} d={`M${x - w + Math.sin(t * 1.5 + i) * 8} ${y}q${w / 2} ${-7 * k - 2} ${w} 0t${w} 0`} stroke={i % 3 ? '#a59b7e' : '#2f281a'} strokeWidth={2 + k * 2.4} fill="none" opacity={.6} strokeLinecap="round" />; })}
      {range(34).map(i => { const c = (t * 1.1 + rnd('sp' + i, 0, 1)) % 1, y = rnd('sy' + i, 1350, 2560), k = (y - 1250) / 600, x = 372 + rnd('sx' + i, -1, 1) * (60 + k * 380); return <ellipse key={i} cx={x} cy={y} rx={(8 + c * 46) * (k + .3)} ry={(3 + c * 13) * (k + .3)} fill="none" stroke="#c9c2a6" strokeWidth={2.6} opacity={(1 - c) * .8} />; })}
      <Rain t={t} n={60} seed="back" o={.32} len={60} />
      {/* primer plano */}
      {!empty && <g transform="translate(672 742) scale(.93)"><Soldier t={t} blink={blinkAt(t, [2.5, 4.6], .2)} look={[lerp(-9, -1, ease((t - 3) / .5)), lerp(4, 1, ease((t - 3) / .5))]} tilt={-3 + Math.sin(t * .8) * 1.6} seed="main" /></g>}
      {/* vapor del aliento */}
      {!empty && range(7).map(i => { const c = (t * .42 + i / 7) % 1; return <circle key={i} cx={640 - c * 150 + Math.sin(i * 4) * 14} cy={892 + c * -24 + Math.cos(i * 3) * 16} r={26 + c * 84} fill="url(#breath)" opacity={Math.sin(c * 3.14) * .5} />; })}
    </g>
    <Rain t={t} n={46} seed="front" o={.5} len={150} />
    {/* "pasan días parados": la luz cae y vuelve dos veces */}
    <rect width={W} height={1920} fill="#0a1430" opacity={!empty && t > 2.6 && t < 5.1 ? .66 * Math.sin((t - 2.6) / 2.5 * Math.PI * 2) ** 2 : 0} />
    <Vignette o={.72} />
    <Label x={262} y={196} t="1914" o={empty ? 0 : fade(t, .7, 5.2, .25)} c="#f1ead2" size={78} />
  </Svg>;
};

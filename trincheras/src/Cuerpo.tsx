import React from 'react';
import {P, PAL, Pal, Shape, clamp, mixc, range, rnd, sp, useUid} from './kit';
import {Fist} from './Soldier';

/** Piel según estado: 0 a 1 en cada canal, se aplican en orden. */
export const skinOf = ({pale = 0, blue = 0, gray = 0, red = 0}: {pale?: number; blue?: number; gray?: number; red?: number}): Pal => {
  const ch: [number, Pal][] = [[pale, {fill: '#d9c8bb', shade: '#ad9a92', hi: '#f3e8df', line: '#5b4a46'}], [blue, {fill: '#8c8fb5', shade: '#646a94', hi: '#b9bedb', line: '#363a5c'}], [gray, {fill: '#6a6770', shade: '#4a4852', hi: '#8f8c96', line: '#26242c'}], [red, {fill: '#d4654f', shade: '#a84238', hi: '#f3a08a', line: '#5e1f1c'}]];
  return ch.reduce((p, [k, q]) => ({fill: mixc(p.fill, q.fill, k), shade: mixc(p.shade, q.shade, k), hi: mixc(p.hi, q.hi, k), line: mixc(p.line, q.line, k)}), PAL.skin as Pal);
};

/** Tubo con volumen (dedos, vasos): contorno, sombra, base y brillo por trazos. */
export const Tube: React.FC<{pts: P[]; w: number; p: Pal; off?: P; lw?: number}> = ({pts, w, p, off = [-.12, -.1], lw = 9}) => { const d = sp(pts); return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d={d} stroke={p.line} strokeWidth={w + lw} /><path d={d} stroke={p.shade} strokeWidth={w} /><path d={d} stroke={p.fill} strokeWidth={w * .74} transform={`translate(${off[0] * w} ${off[1] * w})`} /><path d={d} stroke={p.hi} strokeWidth={Math.max(2.5, w * .06)} opacity={.7} transform={`translate(${off[0] * w * 2.4} ${off[1] * w * 2.4})`} /></g>; };

/** Pie de perfil (dedo gordo a la derecha), misma escala que el corte. */
const SIDE: P[] = [[250, -700], [246, 200], [244, 640], [268, 860], [282, 1000], [262, 1090], [226, 1180], [226, 1268], [276, 1322], [380, 1330], [500, 1300], [640, 1304], [740, 1332], [808, 1330], [846, 1316], [894, 1334], [946, 1320], [962, 1282], [944, 1244], [892, 1226], [840, 1214], [780, 1180], [700, 1134], [610, 1068], [548, 990], [518, 900], [520, 640], [540, 200], [548, -700]];
export const FootSide: React.FC<{p: Pal; toe?: number; swell?: number; seed?: string; children?: React.ReactNode}> = ({p, toe = 0, swell = 0, seed = 'fs', children}) => {
  const pts = SIDE.map(([x, y], i): P => { const c = i > 12 && i < 21; const q: P = [x + (y > 860 ? (x - 520) * .05 * swell : 0), y + (y > 860 ? (y - 1200) * .16 * swell : 0)]; return c ? [q[0] - toe * 26, q[1] - toe * (x - 800) * .42] : q; });
  return <g><Shape d={sp(pts, true)} p={p} dx={14} dy={44} hx={13} hy={12} hw={5} sw={7}>
    <ellipse cx={420} cy={1050} rx={62} ry={54} fill={p.hi} opacity={.5} /><path d="M366 1076C384 1112 448 1118 476 1074" stroke={p.line} strokeWidth={5} fill="none" opacity={.6} />
    <path d="M300 900C318 980 316 1040 296 1100M560 1010C640 1100 740 1170 838 1226M560 1290C600 1240 690 1230 750 1280" stroke={p.line} strokeWidth={5} fill="none" opacity={.42} />
    <path d="M842 1222C822 1252 824 1290 848 1316" stroke={p.line} strokeWidth={5.5} fill="none" opacity={.75} /><path d="M862 1236C856 1250 856 1262 860 1272" stroke={p.line} strokeWidth={4} fill="none" opacity={.5} />
    {range(26).map(i => <circle key={i} cx={rnd(seed + i, 260, 780)} cy={rnd(seed + 'y' + i, 300, 1290)} r={2.6} fill={p.line} opacity={.3} />)}
    {children}
  </Shape><path d="M898 1230C926 1232 948 1246 954 1264C934 1262 908 1254 896 1246Z" fill={mixc(p.hi, '#f7e6d8', .4)} stroke={p.line} strokeWidth={4} transform={`translate(${-toe * 26} ${-toe * 46})`} /></g>;
};

/** Pie visto de arriba, dedos hacia arriba. Centro en (0,0), ~800 de alto. */
const TOP: P[] = [[-58, 400], [-108, 340], [-112, 240], [-96, 120], [-108, -10], [-136, -120], [-138, -200], [-60, -236], [40, -222], [118, -178], [146, -90], [136, 20], [112, 140], [106, 250], [100, 340], [52, 398]];
export const TOP_D = sp(TOP, true);
export const FootTop: React.FC<{p: Pal; toes?: Pal; mixTo?: number; swell?: number; children?: React.ReactNode}> = ({p, toes = p, mixTo = 0, swell = 0, children}) => {
  const id = useUid(), T: [P, P, number][] = [[[-92, -190], [-100, -330], 82], [[-22, -210], [-18, -346], 54], [[36, -200], [48, -318], 50], [[84, -172], [102, -276], 47], [[120, -132], [140, -218], 44]];
  return <g transform={`scale(${1 + swell * .08} 1)`}>{T.map(([a, b, w], i) => <g key={i}><Tube pts={[a, [(a[0] + b[0]) / 2 - 2, (a[1] + b[1]) / 2], b]} w={w * (1 + swell * .12)} p={toes} off={[-.12, -.04]} />
      <path d={`M${b[0] - w * .28} ${b[1] + w * .1}q${w * .28} ${w * .22} ${w * .56} 0v${-w * .36}q${-w * .28} ${-w * .26} ${-w * .56} 0Z`} fill={mixc(toes.hi, '#f4e4d8', .35)} stroke={toes.line} strokeWidth={3.5} /><path d={`M${b[0] - w * .3} ${b[1] + w * .86}q${w * .3} ${-w * .16} ${w * .6} 0`} stroke={toes.line} strokeWidth={3.5} fill="none" opacity={.6} /></g>)}
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={toes.fill} stopOpacity={mixTo} /><stop offset=".5" stopColor={toes.fill} stopOpacity={0} /></linearGradient></defs>
    <Shape d={TOP_D} p={p} dx={34} dy={4} hx={12} hy={10} hw={5} sw={7}>
      <rect x={-200} y={-260} width={400} height={700} fill={`url(#${id})`} />
      <path d="M-84 -170C-70 -40 -44 80 -30 200M-20 -190C-14 -60 -10 60 0 190M34 -180C36 -60 26 70 20 190M82 -150C76 -40 56 70 36 190" stroke={p.line} strokeWidth={5} fill="none" opacity={.28} /><path d="M-70 -90C-20 -60 20 -30 70 -60M-50 10C-10 40 40 20 74 40M-20 40C-24 100 -10 160 4 220" stroke={mixc(p.shade, '#5a6c9c', .5)} strokeWidth={7} fill="none" opacity={.5} strokeLinecap="round" />
      <ellipse cx={-84} cy={290} rx={22} ry={34} fill={p.hi} opacity={.4} /><ellipse cx={82} cy={300} rx={18} ry={30} fill={p.hi} opacity={.3} />{children}</Shape></g>;
};

/** Mano abierta, dedos hacia +x; muñeca y manga hacia -x. curl dobla los dedos hacia abajo. */
export const Hand: React.FC<{curl?: number; p?: Pal; thumb?: 1 | -1}> = ({curl = .3, p = PAL.skin, thumb = 1}) => { const F: [number, number, number][] = [[-66, 176, 46], [-20, 200, 49], [27, 190, 48], [70, 150, 42]]; return <g>
  <Shape d="M-1200 -150L-196 -98C-180 -30 -180 40 -196 108L-1200 210Z" p={PAL.coat} dx={0} dy={50} sw={7}><path d="M-420 -110C-400 -20 -410 80 -430 140M-300 -100C-330 -40 -320 60 -290 120M-620 -120C-580 0 -600 80 -640 170" stroke={PAL.coat.line} strokeWidth={6} fill="none" opacity={.6} /></Shape>
  <Shape d="M-260 -112L-182 -108C-166 -30 -166 50 -182 118L-262 122C-246 40 -246 -30 -260 -112Z" p={PAL.coat} dx={0} dy={40} sw={6} />
  <Tube pts={[[-60, thumb * 50], [14, thumb * 112], [80 - curl * 20, thumb * 132]]} w={52} p={p} /><path d={`M70 ${thumb * 132 - 14}q22 -6 34 8q-4 18 -24 18Z`} fill="#e9c6ab" stroke={p.line} strokeWidth={3} />
  {F.map(([y, l, w], i) => { const b: P = [40, y], m: P = [40 + l * .5, y + curl * 14 - 4], e: P = [40 + l * (1 - curl * .22), y + curl * 74]; const a = Math.atan2(e[1] - m[1], e[0] - m[0]) * 57.3; return <g key={i}><Tube pts={[b, m, e]} w={w} p={p} /><g transform={`translate(${e[0]} ${e[1]}) rotate(${a})`}><path d={`M-4 ${-w * .27}H${w * .2}q${w * .16} ${w * .27} 0 ${w * .54}H-4q-7 ${-w * .27} 0 ${-w * .54}Z`} fill="#ecccb3" stroke={p.line} strokeWidth={3} /></g>
    <path d={`M${m[0] - 5} ${m[1] - w * .3}q8 ${w * .3} 0 ${w * .6}M${m[0] + 5} ${m[1] - w * .3}q8 ${w * .3} 0 ${w * .6}`} stroke={p.line} strokeWidth={3} fill="none" opacity={.6} /></g>; })}
  <Shape d={sp([[-190, -84], [-90, -96], [20, -96], [66, -70], [74, 0], [66, 76], [20, 98], [-80, 90], [-190, 88]], true)} p={p} dx={6} dy={30} sw={6} hx={6} hy={10}><path d="M-120 -40C-60 -50 0 -50 40 -64M-120 0C-60 -8 0 -12 48 -18M-120 30C-60 34 0 30 46 28" stroke={p.line} strokeWidth={4.5} fill="none" opacity={.3} />{F.map(([y], i) => <path key={i} d={`M36 ${y - 16}q20 16 0 32`} stroke={p.line} strokeWidth={4} fill="none" opacity={.55} />)}<ellipse cx={30} cy={0} rx={34} ry={90} fill="#c0594a" opacity={.2} /></Shape>
  <path d="M74 -44C66 -44 60 -42 56 -40M76 4C66 4 60 4 56 4M74 50C66 50 60 48 56 48" stroke={p.line} strokeWidth={5} strokeLinecap="round" opacity={.8} />
</g>; };

/** Puño que baja desde arriba con manga. El objeto agarrado va debajo, en (0,0). */
export const FistDown: React.FC<{s?: number; coat?: Pal}> = ({s = 2, coat = PAL.coat}) => <g transform={`scale(${s})`}>
  <Shape d="M-96 -900L-74 -96C-30 -74 40 -74 84 -96L130 -900Z" p={coat} dx={30} sw={4.5}><path d="M-80 -260C-40 -230 20 -230 60 -270M-84 -420C-30 -380 40 -400 90 -440" stroke={coat.line} strokeWidth={4} fill="none" opacity={.6} /></Shape><Shape d="M-84 -150L-78 -84C-30 -62 44 -62 88 -84L92 -150C40 -128 -40 -128 -84 -150Z" p={coat} dx={24} sw={4} />
  <g transform="scale(1 -1) translate(268 -536)"><Fist /></g></g>;

/** Media de lana tejida; puño arriba en (0,0), punta hacia la derecha. */
export const SOCK_D = 'M-78 0H78C74 150 70 280 84 380C120 440 240 470 300 520C340 566 316 640 246 650C140 660 20 640 -40 590C-96 540 -92 460 -84 380C-74 250 -80 130 -78 0Z';
export const Sock: React.FC<{p?: Pal; wet?: number}> = ({p = PAL.wool, wet = 0}) => { const q = {fill: mixc(p.fill, '#4a4a42', wet), shade: mixc(p.shade, '#33332d', wet), hi: p.hi, line: p.line}; return <Shape d={SOCK_D} p={q} dx={26} dy={6} hx={10} hy={8} hw={4} sw={7}>
  {range(40).map(i => <path key={i} d={`M-120 ${110 + i * 15}${range(24).map(() => 'l10 8l10 -8').join('')}`} stroke={q.shade} strokeWidth={3} fill="none" opacity={.75} />)}
  <rect x={-100} y={0} width={200} height={104} fill={q.fill} />{range(16).map(i => <path key={i} d={`M${-76 + i * 10.4} 0V104`} stroke={q.shade} strokeWidth={4} />)}<path d="M-90 106H90" stroke={q.line} strokeWidth={4} opacity={.6} />
  <path d="M-90 470C-40 440 20 460 40 520C50 570 20 610 -20 620" fill="none" stroke={q.line} strokeWidth={4} opacity={.5} /><path d="M236 484C206 540 206 600 226 660" fill="none" stroke={q.line} strokeWidth={4} opacity={.5} /></Shape>; };

/** Vasos de la piel. open: 0 cerrados, 1 normales, >1 dilatados. */
const LOOPS: P[][] = range(4).map(i => { const x = 150 + i * 262; return [[x - 58, 2000], [x - 50, 1620], [x - 66, 1240], [x - 44, 940], [x - 30, 760], [x + 4, 690], [x + 40, 764], [x + 52, 950], [x + 70, 1240], [x + 58, 1620], [x + 66, 2000]]; });
export const Vessels: React.FC<{t: number; open: number; flow: number; pale: number; red: number; pulse?: number}> = ({t, open, flow, pale, red, pulse = 0}) => {
  const p = skinOf({pale, red: red * .8}), w = Math.max(13, 58 * open), wob = (x: number, a: number) => Math.sin(x * .013 + a + t * .4) * 9;
  const ridge = (y: number, a: number): P[] => range(28).map(i => { const x = -80 + i * 46; return [x, y + Math.cos((x - 150) / 262 * 6.283) * a + wob(x, y)]; });
  const lay = (y: number, a: number, c: string, o = 1) => <path d={`${sp(ridge(y, a))}V2100H-80Z`} fill={c} opacity={o} />;
  const along = (q: P[], u: number): P => { const s = clamp(u, 0, .9999) * (q.length - 1), i = Math.floor(s), f = s - i, g = (k: number) => q[clamp(k, 0, q.length - 1)], c = (a: number, b: number, d: number, e: number) => .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); return [0, 1].map(k => c(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k])) as P; };
  return <g>
    {lay(400, 0, p.hi)}{lay(436, 0, mixc(p.fill, p.hi, .4))}{range(5).map(i => <path key={i} d={sp(ridge(416 + i * 20, i * 3))} stroke={p.shade} strokeWidth={3} fill="none" opacity={.5} />)}
    {lay(560, 46, mixc(p.fill, p.shade, .35))}{range(84).map(i => { const x = -20 + (i % 21) * 54 + (Math.floor(i / 21) % 2) * 27, y = 500 + Math.floor(i / 21) * 34 + wob(x, 0); return <g key={i}><ellipse cx={x} cy={y} rx={25} ry={14} fill="none" stroke={p.shade} strokeWidth={2.6} opacity={.55} /><circle cx={x} cy={y} r={5} fill={p.shade} opacity={.7} /></g>; })}
    {lay(668, 74, mixc(p.shade, '#2a1520', .55))}<path d={sp(ridge(668, 74))} stroke={p.hi} strokeWidth={5} fill="none" opacity={.55} />
    {range(46).map(i => { const x = rnd('fi' + i, -60, 1000), y = rnd('fj' + i, 830, 1900); return <path key={i} d={`M${x} ${y}q50 ${rnd('fk' + i, -34, 34)} 120 ${rnd('fl' + i, -20, 20)}`} stroke={p.shade} strokeWidth={5} fill="none" opacity={.3} />; })}
    {red > 0 && LOOPS.map((q, i) => <path key={i} d={sp(q)} stroke="#ff4038" strokeWidth={w + 110} fill="none" opacity={.13 * red * (.7 + .3 * Math.sin(t * 9))} strokeLinejoin="round" />)}
    {LOOPS.map((q, i) => <g key={i} fill="none" strokeLinejoin="round"><path d={sp(q)} stroke="#4a1a26" strokeWidth={w + 40} /><path d={sp(q)} stroke={mixc('#a34d58', '#8d8296', pale)} strokeWidth={w + 32} /><path d={sp(q)} stroke={mixc('#d98a8c', '#c3bccb', pale)} strokeWidth={w + 32} strokeDasharray="4 22" opacity={.7} /><path d={sp(q)} stroke="#4a1420" strokeWidth={w + 5} /><path d={sp(q)} stroke={mixc('#c22a38', '#5c3a50', pale)} strokeWidth={w} /><path d={sp(q)} stroke="#ff9a90" strokeWidth={3} opacity={.35 * open} transform={`translate(${-w * .26} 0)`} /></g>)}
    {LOOPS.flatMap((q, j) => range(38).map(i => { const u = (((i + rnd('u' + i + j, 0, .8)) / 38 + flow * .1) % 1 + 1) % 1, [x, y] = along(q, u), r = Math.min(15, w * .4), o = (rnd('v' + i + j, -1, 1)) * Math.max(0, w / 2 - r); return rnd('n' + i + j, 0, 1) < .35 + open * .7 ? <g key={j + '-' + i} transform={`translate(${x + o} ${y})`}><ellipse rx={r} ry={r * .82} fill="#f0545a" stroke="#6e1020" strokeWidth={3} /><ellipse rx={r * .42} ry={r * .3} fill="#b92a38" /></g> : null; }))}
    {pulse > 0 && range(3).map(i => { const d = sp([[-40, 1180 + i * 260], [260, 1120 + i * 250], [540, 1210 + i * 240], [820, 1130 + i * 250], [1140, 1190 + i * 240]]); return <g key={i} fill="none" opacity={pulse}><path d={d} stroke="#ffc04d" strokeWidth={20} opacity={.2} /><path d={d} stroke="#ffc04d" strokeWidth={7} /><path d={d} stroke="#fff3cf" strokeWidth={15} pathLength={1} strokeDasharray=".05 .16" strokeDashoffset={-t * (1.3 + i * .3)} strokeLinecap="round" /></g>; })}
  </g>;
};

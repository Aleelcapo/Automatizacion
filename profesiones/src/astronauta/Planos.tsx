import React from 'react';
import {C, Cam, Glow, H, Layer, P, PAL, Pal, Shape, Svg, Tactical, Vignette, W, clamp, ease, lerp, range, rnd, sp, useUid} from '../kit';
import {AGUA, ASTRO, Astronauta, AstroProps, Casco, COLEGA} from './Traje';

const NAVE: Pal = {fill: '#7f6872', shade: '#463440', hi: '#e0c8c6', line: '#1d1118'};
/** La Tierra al amanecer, estrellas y parte de la estación. sol: 0 noche, 1 sol a la vista. */
export const Espacio: React.FC<{t: number; cam: Cam; sol?: number; nave?: boolean; children?: React.ReactNode}> = ({t, cam, sol = 1, nave = true, children}) => { const id = useUid(), cy = 4040; return <Svg>
  <defs><radialGradient id={id + 'b'} cx=".5" cy="1" r="1"><stop offset="0" stopColor="#5a2a30" /><stop offset=".4" stopColor="#2A1620" /><stop offset="1" stopColor="#0e070c" /></radialGradient>
    <radialGradient id={id + 'e'} cx=".5" cy=".5" r=".5"><stop offset=".8" stopColor="#0c1a1f" /><stop offset=".95" stopColor="#1d3f47" /><stop offset=".985" stopColor="#7d5a52" /><stop offset="1" stopColor="#ffb183" /></radialGradient>
    <radialGradient id={id + 'h'} cx=".5" cy=".5" r=".5"><stop offset=".93" stopColor="#ff8a5c" stopOpacity={.75} /><stop offset=".965" stopColor="#d8604f" stopOpacity=".28" /><stop offset="1" stopColor="#d8604f" stopOpacity="0" /></radialGradient>
    <radialGradient id={id + 's'}><stop offset="0" stopColor="#fff" /><stop offset=".12" stopColor="#fff0cf" /><stop offset=".3" stopColor="#ffb183" stopOpacity=".5" /><stop offset="1" stopColor="#ff8a5c" stopOpacity="0" /></radialGradient></defs>
  <rect width={W} height={H} fill={`url(#${id}b)`} />
  <Layer cam={cam} d={9}>{range(130).map(i => <circle key={i} cx={rnd('ex' + i, -300, 1380)} cy={rnd('ey' + i, -400, 1500)} r={rnd('er' + i, 1.2, 3.8)} fill={i % 5 ? '#fff' : '#ffd0b0'} opacity={rnd('eo' + i, .25, .9) * (.75 + .25 * Math.sin(t * 2 + i))} />)}</Layer>
  <Layer cam={cam} d={5}><circle cx={540} cy={cy} r={2790} fill={`url(#${id}h)`} /><g transform={`rotate(${t * .35} 540 ${cy})`}><circle cx={540} cy={cy} r={2560} fill={`url(#${id}e)`} />
      {range(46).map(i => { const a = rnd('na' + i, -2.02, -1.12), r = rnd('nr' + i, 2110, 2535), l = rnd('nl' + i, 60, 230), n = rnd('nn' + i, 5, 20) * (1 - (r - 2110) / 640); return <ellipse key={i} transform={`translate(${540 + Math.cos(a) * r} ${cy + Math.sin(a) * r}) rotate(${a * 57.3 + 90})`} rx={l} ry={n} fill={r > 2440 ? '#ffc4a0' : '#b9a4a8'} opacity={rnd('np' + i, .16, .5)} />; })}</g>
    {sol > 0 && <g opacity={sol}><circle cx={880} cy={1470} r={440} fill={`url(#${id}s)`} /><path d="M480 1470H1280" stroke="#fff" strokeWidth={4} opacity={.45} /></g>}</Layer>
  {nave && <Layer cam={cam} d={2.6}><g transform="rotate(-9 540 300)">
    {[-1, 1].map(s => <g key={s}><Shape d={`M${540 + s * 330} -140H${540 + s * 700}V560H${540 + s * 330}Z`} p={{fill: '#6b3f3c', shade: '#3b2229', hi: '#ffb183', line: '#1d1118'}} dx={26} sw={6}>{range(9).map(i => <path key={i} d={`M${540 + s * 330} ${-60 + i * 72}H${540 + s * 700}`} stroke="#1d1118" strokeWidth={5} />)}{range(5).map(i => <path key={i} d={`M${540 + s * (400 + i * 74)} -140V560`} stroke="#1d1118" strokeWidth={i === 2 ? 14 : 4} />)}</Shape></g>)}
    <Shape d="M-300 170H1400V270H-300Z" p={NAVE} dx={0} dy={18} sw={6}>{range(24).map(i => <path key={i} d={`M${-300 + i * 74} 170l74 100M${-226 + i * 74} 170l-74 100`} stroke={NAVE.line} strokeWidth={5} opacity={.7} />)}</Shape>
    <Shape d="M390 60C390 20 690 20 690 60V420C690 460 390 460 390 420Z" p={NAVE} dx={60} sw={7}>{range(5).map(i => <path key={i} d={`M380 ${100 + i * 76}C460 ${124 + i * 76} 620 ${124 + i * 76} 700 ${100 + i * 76}`} stroke={NAVE.line} strokeWidth={5} fill="none" opacity={.7} />)}</Shape>
    <ellipse cx={540} cy={424} rx={118} ry={44} fill="#1a0f15" stroke={NAVE.hi} strokeWidth={8} /><ellipse cx={540} cy={430} rx={92} ry={30} fill="#ffdf9e" opacity={.85} /></g></Layer>}
  {children}<Vignette /></Svg>; };

/** Astronauta flotando frente a la estación. e = tamaño. */
export const Afuera: React.FC<{t: number; cam: Cam; a?: Partial<AstroProps>; colega?: Partial<AstroProps> | null; x?: number; y?: number; e?: number; giro?: number; sol?: number; children?: React.ReactNode}> = ({t, cam, a = {}, colega = null, x = 540, y = 900, e = .56, giro = -7, sol, children}) => <Espacio t={t} cam={cam} sol={sol}>
  {colega && <Layer cam={cam} d={1.9}><g transform={`translate(${905 + Math.sin(t * .5) * 10} ${560 + Math.sin(t * .7) * 14}) rotate(14) scale(.22)`}><Astronauta look={COLEGA} t={t + 3} banda="teal" piernas={.7} {...colega} /></g></Layer>}
  <Layer cam={cam} d={1.25}><path d={`M540 430C${420 + Math.sin(t) * 20} 560 ${250 + Math.sin(t * .8) * 26} 760 ${x - 130} ${y + 560 * e * 1.6}`} stroke="#1d1118" strokeWidth={13} fill="none" /><path d={`M540 430C${420 + Math.sin(t) * 20} 560 ${250 + Math.sin(t * .8) * 26} 760 ${x - 130} ${y + 560 * e * 1.6}`} stroke="#ffb183" strokeWidth={6} fill="none" />
    <g transform={`translate(${x + Math.sin(t * .6) * 8} ${y + Math.sin(t * .9) * 12}) rotate(${giro + Math.sin(t * .5) * 1.6}) scale(${e})`}><Astronauta look={ASTRO} t={t} {...a} /></g></Layer>{children}</Espacio>;

/** Primer plano del casco. */
export const Rostro: React.FC<{t: number; cam: Cam; a?: Partial<AstroProps>; quien?: 'astro' | 'colega'; sol?: number; children?: React.ReactNode}> = ({t, cam, a = {}, quien = 'astro', sol = .6, children}) => <Espacio t={t} cam={cam} sol={sol} nave={quien === 'colega'}>
  <Layer cam={cam} d={1.2}><g transform={`translate(${540 + Math.sin(t * .6) * 6} ${890 + Math.sin(t * .9) * 8}) rotate(${-2 + Math.sin(t * .5)}) scale(1.16)`}><Astronauta look={quien === 'astro' ? ASTRO : COLEGA} banda={quien === 'astro' ? 'coral' : 'teal'} t={t} {...a} /></g></Layer>{children}</Espacio>;

// ---- corte del casco, de perfil ----
const NUCA: P[] = [[404, 1236], [372, 1130], [326, 1000], [306, 860], [344, 720], [440, 628], [566, 594], [684, 626], [752, 712], [770, 796], [768, 852], [790, 896], [832, 944], [812, 980], [806, 1020], [796, 1050]];
const CARA: P[] = [[410, 1330], [404, 1220], [372, 1120], [328, 1000], [308, 860], [346, 722], [440, 632], [566, 598], [684, 630], [750, 714], [764, 790], [752, 836], [782, 886], [826, 944], [808, 966], [784, 976], [802, 1000], [778, 1016], [794, 1042], [772, 1064], [786, 1108], [752, 1154], [664, 1172], [630, 1210], [634, 1330]];
/** a: 0 nada · .3 nuca · .55 orejas · .8 ojos · 1 nariz y boca. */
export const Corte: React.FC<{t: number; cam: Cam; a: number; aire?: number; traga?: number; bolsa?: number; sacude?: number; children?: React.ReactNode}> = ({t, cam, a, aire = 1, traga = 0, bolsa = 0, sacude = 0, children}) => {
  const id = useUid(), w = (i: number, k = 8) => Math.sin(t * 2.3 + i * 1.4) * k * (1 + sacude * 3), L = clamp(a) * (NUCA.length - 1), n = Math.floor(L), f = L - n, pt = NUCA.slice(0, n + 1); if (f > .02 && n < NUCA.length - 1) pt.push([lerp(NUCA[n][0], NUCA[n + 1][0], f), lerp(NUCA[n][1], NUCA[n + 1][1], f)]);
  const c: P = [560, 900], m = pt.length, fuera = pt.map(([x, y], i) => { const dx = x - c[0], dy = y - c[1], l = Math.hypot(dx, dy), g = (Math.sin(Math.PI * clamp((i + .5) / m, .06, .94)) * 40 + 8) + w(i, 5); return [x + dx / l * g, y + dy / l * g] as P; });
  const fin = pt[m - 1], ojo = clamp((a - .5) / .5), dentro: P[] = [[lerp(fin[0], fin[0] - 60, .6) + w(2, 5), fin[1] + 34], [lerp(400, 700, ojo) + w(3), lerp(1010, 940, ojo)], [lerp(400, 600, ojo) + w(5), lerp(1080, 1080, ojo)], [430 + w(6), 1190]];
  const agua = sp([...fuera, ...dentro], true), casco = sp([[520, 440], [300, 520], [180, 720], [170, 940], [250, 1160], [400, 1270], [680, 1270], [840, 1180], [936, 1000], [944, 800], [870, 600], [720, 470]], true);
  const nariz = 'M812 950C760 936 700 930 660 952C628 976 624 1030 626 1090C630 1180 556 1200 548 1330', bocaV = 'M772 1014C720 1008 672 1020 640 1050';
  return <Svg><Tactical t={t} seed="as" />
    <Layer cam={cam} d={1.4}><Glow d="M150 1300C240 1330 760 1330 930 1290M60 1700C70 1500 90 1400 180 1330M1020 1700C1010 1500 990 1400 900 1320" c="#8fb8b0" w={4} o={.55} /><path d="M180 1330C90 1400 70 1500 60 1980H1020C1010 1500 990 1400 900 1320C700 1350 400 1350 180 1330Z" fill="#12312c" opacity={.6} />
      <Shape d="M196 1262C400 1310 700 1310 896 1246L912 1316C700 1380 380 1380 184 1332Z" p={{fill: '#2f6a62', shade: '#17403a', hi: '#a5f0e4', line: '#07120F'}} dx={0} dy={14} sw={4} />
      {/* mochila y tubo de aire: por ahí entra el agua */}
      <Glow d="M120 1500C40 1440 40 1000 110 900C140 860 190 880 210 930" c={a > .02 ? AGUA.base : C.teal} w={9} o={.8} />{a > .02 && a < 1.01 && range(7).map(i => { const u = ((t * .5 + i / 7) % 1); return <circle key={i} cx={lerp(74, 60, Math.sin(u * 3)) + (u > .8 ? (u - .8) * 600 : 0)} cy={lerp(1460, 900, u)} r={10 + (i % 3) * 3} fill={AGUA.base} opacity={.9} />; })}</Layer>
    <Layer cam={cam} d={1.1}><path d={casco} fill="#5fe3d3" opacity={.06} /><Glow d={casco} c={C.teal} w={6} /><path d="M230 720C260 590 370 500 500 474" stroke="#eafffb" strokeWidth={10} strokeLinecap="round" fill="none" opacity={.4} />
      {bolsa > 0 && <g opacity={bolsa}><Shape d="M640 1330C640 1300 800 1290 860 1310L876 1560C800 1590 700 1590 652 1560Z" p={{fill: '#3a8a9c', shade: '#1d4a57', hi: '#c8f6ff', line: '#07120F'}} dx={14} sw={5} /><path d="M740 1310C750 1230 800 1150 838 1090" stroke={AGUA.borde} strokeWidth={9} fill="none" /></g>}
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9a6a58" /><stop offset="1" stopColor="#c28b6d" /></linearGradient><linearGradient id={id + 'w'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d6fbff" stopOpacity=".85" /><stop offset=".5" stopColor={AGUA.base} stopOpacity=".6" /><stop offset="1" stopColor="#2f93b4" stopOpacity=".8" /></linearGradient><clipPath id={id + 'c'}><path d={sp(CARA) + 'Z'} /></clipPath></defs>
      <path d={sp(CARA) + 'Z'} fill={`url(#${id})`} opacity={.5} /><g clipPath={`url(#${id}c)`}><path d="M300 560H620C560 700 520 760 470 1330H300Z" fill="#3c1f1e" opacity={.45} />
        <path d={sp([[420, 860], [400, 760], [470, 676], [580, 648], [680, 690], [712, 780], [660, 840], [560, 860], [500, 906]], true)} fill="#d98c7a" opacity={.3} stroke="#ffb3a4" strokeWidth={4} />{range(6).map(i => <path key={i} d={`M${450 + i * 44} ${700 + (i % 2) * 20}q30 40 -4 84q26 26 20 50`} stroke="#ffb3a4" strokeWidth={3.5} fill="none" opacity={.45} />)}</g>
      <Glow d={sp(CARA)} c="#f0c6a6" w={5} />
      {/* vías de aire */}
      <path d={nariz} stroke="#04100d" strokeWidth={42} fill="none" strokeLinecap="round" opacity={.7} /><path d={bocaV} stroke="#04100d" strokeWidth={30} fill="none" strokeLinecap="round" opacity={.7} /><Glow d={nariz} c={traga > .3 ? C.coral : C.teal} w={5} o={.9} /><Glow d={bocaV} c={traga > .3 ? C.coral : C.teal} w={4} o={.7} />
      {aire > 0 && range(9).map(i => { const u = (t * .45 + i / 9) % 1, y = u < .4 ? 0 : (u - .4) / .6; return <circle key={i} cx={u < .4 ? lerp(850, 660, u / .4) : lerp(652, 552, ease(y))} cy={u < .4 ? lerp(956, 948, u / .4) : lerp(960, 1300, y)} r={7} fill="#eafffb" opacity={aire * Math.sin(u * Math.PI) * .9} />; })}
      {traga > 0 && <path d={nariz} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - traga} stroke={AGUA.base} strokeWidth={26} fill="none" strokeLinecap="round" opacity={.85} />}
      {/* ojo y oreja */}
      <path d="M690 828C712 802 744 806 756 822C744 846 712 850 690 828Z" fill="#eadfd8" stroke="#3f1a16" strokeWidth={4} /><circle cx={738} cy={826} r={11} fill="#120b0d" /><path d="M680 776C706 752 744 754 762 772" stroke="#33211f" strokeWidth={11} strokeLinecap="round" fill="none" />
      <path d="M520 846C560 816 600 850 590 900C584 940 556 980 532 972C516 950 508 880 520 846Z" fill="#a9704e" stroke="#f0c6a6" strokeWidth={5} /><path d="M536 868C566 850 580 880 566 912C558 934 546 944 540 950" stroke="#4d2a22" strokeWidth={5} fill="none" />
      {a > .02 && <g><path d={agua} fill={AGUA.base} opacity={.26} /><path d={sp([...fuera, ...[...pt].reverse().map(([x, y]) => [x + (c[0] - x) * .05, y + (c[1] - y) * .05] as P)], true)} fill={`url(#${id}w)`} /><Glow d={agua} c={AGUA.borde} w={5} /><path d={sp(fuera.slice(1, Math.max(3, m - 1)).map(([x, y]) => [x + (c[0] - x) * .06, y + (c[1] - y) * .06] as P))} stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={.75} />
        {range(10).map(i => <circle key={i} cx={lerp(340, lerp(420, 660, ojo), rnd('cb' + i, 0, 1)) + w(i, 5)} cy={rnd('cc' + i, 760, 1120) + w(i + 2, 7)} r={rnd('cd' + i, 5, 14)} fill="none" stroke="#fff" strokeWidth={3} opacity={.7} />)}</g>}
      {sacude > 0 && range(10).map(i => <circle key={i} cx={300 + rnd('sx' + i, -90, 560) + w(i, 14)} cy={rnd('sy' + i, 520, 1180) + w(i + 4, 14)} r={rnd('sr' + i, 6, 22)} fill={AGUA.base} fillOpacity={.6} stroke="#fff" strokeWidth={3} opacity={sacude} />)}
    </Layer>{children}</Svg>; };

import React from 'react';
import {C, P, PAL, Pal, Shape, clamp, range, rnd, sp} from '../kit';
import {Cabeza, Look, PersonaProps} from '../Persona';

export const BUZO: Look = {skin: PAL.skinA, hair: '#2b1c1c', hairHi: '#8a6458', iris: '#4a5f6b', pelo: 'corto', barba: 1.5, seed: 'buz'};
export const COMPA: Look = {skin: PAL.skinB, hair: '#3a1d1a', hairHi: '#a05c48', iris: '#5b4a2c', pelo: 'rodete', fem: true, seed: 'com'};
export const TRAJE: Pal = {fill: '#3b2834', shade: '#22151d', hi: '#86687a', line: '#12080d'};
const FRANJA: Pal = {fill: '#c9574c', shade: '#873530', hi: '#ffb3a4', line: '#3a1512'}, GOMA: Pal = {fill: '#2a1d25', shade: '#170e14', hi: '#6d5563', line: '#0b0508'}, TANQUE: Pal = {fill: '#b8923f', shade: '#7b5b26', hi: '#f3dba0', line: '#3b2810'};

/** Miembro con grosor variable a lo largo de una lista de puntos. */
export const tubo = (p: P[], w: number[]) => {
  const n = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  return sp([...p.map((q, i) => [q[0] + n[i][0] * w[i], q[1] + n[i][1] * w[i]] as P), ...p.map((q, i) => [q[0] - n[i][0] * w[i], q[1] - n[i][1] * w[i]] as P).reverse()], true);
};
const medio = (a: P, b: P, k = .5): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

const Guante: React.FC<{en: P; de: P; s: 1 | -1}> = ({en, de, s}) => { const r = Math.atan2(en[1] - de[1], en[0] - de[0]) * 57.3 - 90; return <g transform={`translate(${en}) rotate(${r}) scale(${s} 1)`}>
  {([[-52, 120, -16, 96], [-20, 142, -5, 116], [14, 140, 5, 112], [46, 118, 14, 88]] as number[][]).map(([x, y, a, l], i) => <Shape key={i} d={`M${x - 17} ${y - l + 30}C${x - 19} ${y - 20} ${x - 15 + a * .5} ${y + 16} ${x + a * .5} ${y + 18}C${x + 17 + a * .5} ${y + 16} ${x + 19} ${y - 20} ${x + 17} ${y - l + 30}Z`} p={GOMA} dx={8} sw={4} />)}
  <Shape d="M-70 -30C-82 20 -76 70 -58 88C-20 104 30 104 60 84C74 50 72 0 62 -30Z" p={GOMA} dx={18} sw={5}><path d="M-60 60C-20 76 24 76 56 58" stroke="#6d5563" strokeWidth={3} fill="none" opacity={.7} /></Shape>
  <Shape d="M54 -8C84 6 108 40 104 66C94 82 76 76 66 58L46 40Z" p={GOMA} dx={8} sw={4} /><Shape d="M-72 -56H66V-22H-72Z" p={FRANJA} dx={14} sw={4} /></g>; };
const Aleta: React.FC<{en: P; r: number}> = ({en, r}) => <g transform={`translate(${en}) rotate(${r})`}>
  <Shape d="M-84 120C-150 420 -190 640 -176 800C-90 850 90 850 176 800C190 640 150 420 84 120Z" p={FRANJA} dx={50} dy={0} sw={6}>{[-100, -50, 0, 50, 100].map(x => <path key={x} d={`M${x * .5} 180L${x * 1.3} 810`} stroke="#6d2a27" strokeWidth={11} />)}</Shape>
  <Shape d="M-80 -20C-96 60 -100 150 -84 200C-30 226 30 226 84 200C100 150 96 60 80 -20Z" p={GOMA} dx={24} sw={5} /></g>;

/** Máscara completa: se ve la cara entera a través del visor. */
export const Mascara: React.FC<{tilt?: number; t: number; luz?: number}> = ({tilt = 0, t, luz = 1}) => { const v = 'M-118 -112C-60 -138 60 -138 118 -112C150 -60 146 60 124 136C96 214 52 246 0 248C-52 246 -96 214 -124 136C-146 60 -150 -60 -118 -112Z', m = 'M-150 -156C-80 -190 80 -190 150 -156C200 -80 194 80 164 170C130 262 66 300 0 302C-66 300 -130 262 -164 170C-194 80 -200 -80 -150 -156Z'; return <g transform={`rotate(${tilt} 0 220)`}>
  <path d={v} fill={C.teal} opacity={.1} /><path d="M-96 -96C-60 -112 -30 -116 -10 -116L-84 120C-116 60 -124 -40 -96 -96ZM28 -118C44 -117 56 -115 68 -112L-10 150C-22 146 -32 140 -40 132Z" fill="#dffbf6" opacity={.13} />
  <path d={m + v} fillRule="evenodd" fill={GOMA.fill} /><path d={m} fill="none" stroke={GOMA.line} strokeWidth={7} /><path d={v} fill="none" stroke={GOMA.line} strokeWidth={7} /><path d={v} fill="none" stroke="#8d7080" strokeWidth={3} transform="scale(1.05)" /><path d="M-172 -60C-184 40 -164 130 -130 200" stroke="#a78796" strokeWidth={5} fill="none" strokeLinecap="round" />
  {[-1, 1].map(s => <g key={s}><Shape d={`M${s * 150} -110L${s * 214} -128V-92L${s * 166} -70Z`} p={PAL.metal} dx={6} sw={4} /><Shape d={`M${s * 158} 120L${s * 214} 142V176L${s * 150} 160Z`} p={PAL.metal} dx={6} sw={4} /></g>)}
  <Shape d="M-70 256C-40 238 40 238 70 256C84 296 78 346 52 372C20 388 -20 388 -52 372C-78 346 -84 296 -70 256Z" p={PAL.metal} dx={22} sw={5}><circle cy={314} r={34} fill="#2a1d25" stroke="#12080d" strokeWidth={5} />{[-16, 0, 16].map(y => <path key={y} d={`M-22 ${314 + y}h44`} stroke="#8f8890" strokeWidth={5} />)}</Shape>
  <Shape d="M-46 -214H46L56 -160H-56Z" p={PAL.dark} dx={12} sw={4.5} /><circle cy={-188} r={24} fill="#fff6e0" opacity={luz} stroke="#12080d" strokeWidth={5} /><circle cy={-188} r={90 + Math.sin(t * 3) * 4} fill="url(#faro)" opacity={luz} /></g>; };

/** Mascarilla de oxígeno, sobre la cara. */
const Oxigeno: React.FC<{o: number; t: number; tilt: number}> = ({o, t, tilt}) => { const v = .5 + .5 * Math.sin(t * 2.4); return <g opacity={clamp(o * 3)} transform={`rotate(${tilt} 0 220) translate(0 ${(1 - o) * 240})`}>
  <path d="M-66 92C-110 74 -140 50 -160 20M66 92C110 74 140 50 160 20" stroke="#d9f5ef" strokeWidth={9} fill="none" opacity={.85} /><path d="M0 206C10 330 -60 420 -190 470C-300 520 -380 700 -420 1000" stroke="#0c3a35" strokeWidth={34} fill="none" /><path d="M0 206C10 330 -60 420 -190 470C-300 520 -380 700 -420 1000" stroke="#7fd8cb" strokeWidth={22} fill="none" />
  <path d="M0 34C34 34 46 60 62 92C80 130 74 176 40 196C16 208 -16 208 -40 196C-74 176 -80 130 -62 92C-46 60 -34 34 0 34Z" fill="#9fe9dd" fillOpacity={.42} stroke="#d9f5ef" strokeWidth={7} /><path d="M-40 88C-54 116 -54 146 -42 166" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={.8} /><ellipse cx={4} cy={134} rx={36} ry={30} fill="#fff" opacity={.34 * v} /><Shape d="M-24 186H24V226H-24Z" p={PAL.metal} dx={8} sw={4} /></g>; };

export type Pose = {codoI: P; manoI: P; codoD: P; manoD: P; rodI: P; pieI: P; rodD: P; pieD: P; aleI?: number; aleD?: number};
export const SUBE: Pose = {codoI: [-610, 660], manoI: [-740, 250], codoD: [600, 840], manoD: [400, 780], rodI: [-250, 2130], pieI: [-190, 2760], rodD: [230, 2050], pieD: [330, 2660], aleI: 8, aleD: -14};
/** Buzo de cuerpo entero, de frente. Ojos en y=0; mide unas 3600 unidades con aletas. inf: chaleco inflado 0..1. */
export const Buzo: React.FC<PersonaProps & {pose?: Pose; inf?: number; equipo?: boolean; oxi?: number; seco?: boolean}> = ({pose: q = SUBE, inf = .6, equipo = true, oxi = 0, seco, ...pr}) => {
  const {t = 0, tilt = 0, look: k} = pr, g = inf * 52, piso = (d: string) => <path d={d} stroke="#6d5563" strokeWidth={4} fill="none" opacity={.6} strokeLinecap="round" />;
  const brazo = (h: P, c: P, m: P, s: 1 | -1) => <g><Shape d={tubo([h, medio(h, c), c, medio(c, m), medio(c, m, .86)], [118, 104, 88, 80, 62])} p={TRAJE} dx={s * 30} sw={6}><path d={`M${medio(h, c, .2)}L${c}L${medio(c, m, .8)}`} stroke={FRANJA.fill} strokeWidth={26} fill="none" /></Shape><Guante en={m} de={c} s={s} /></g>;
  const pierna = (h: P, r: P, p: P, s: number, al: number) => <g><Aleta en={p} r={al} /><Shape d={tubo([h, medio(h, r), r, medio(r, p, .4), p], [172, 156, 112, 116, 66])} p={TRAJE} dx={36} sw={6}><path d={`M${h[0] + s * 104} ${h[1]}L${r[0] + s * 70} ${r[1]}L${p[0] + s * 36} ${p[1]}`} stroke={FRANJA.fill} strokeWidth={24} fill="none" /><path d={`M${r[0] - 90} ${r[1] - 60}q90 60 180 0M${r[0] - 90} ${r[1] + 50}q90 -50 180 0`} stroke="#120a0f" strokeWidth={6} fill="none" /></Shape></g>;
  return <g>
    <defs><radialGradient id="faro"><stop offset="0" stopColor="#fff3d8" stopOpacity=".85" /><stop offset="1" stopColor="#fff3d8" stopOpacity="0" /></radialGradient></defs>
    {equipo && <><Shape d="M-150 40C-150 -60 150 -60 150 40V1400H-150Z" p={TANQUE} dx={60} sw={6} /><Shape d="M-50 -90H50V-20H-50Z" p={PAL.metal} dx={14} sw={5} /></>}
    {pierna([-150, 1420], q.rodI, q.pieI, -1, q.aleI ?? 0)}{pierna([150, 1420], q.rodD, q.pieD, 1, q.aleD ?? 0)}
    {brazo([-330, 480], q.codoI, q.manoI, -1)}
    <Shape d="M-120 300C-240 330 -370 360 -410 460C-400 700 -320 900 -300 1080C-310 1240 -330 1380 -320 1480C-200 1560 200 1560 320 1480C330 1380 310 1240 300 1080C320 900 400 700 410 460C370 360 240 330 120 300Z" p={TRAJE} dx={70} dy={0} hx={12} sw={6}>{piso('M-60 1100C-20 1130 20 1130 60 1100')}<path d="M0 360V1500" stroke="#12080d" strokeWidth={8} /></Shape>
    <Shape d="M-160 180C-190 260 -200 330 -186 390C-80 440 80 440 186 390C200 330 190 260 160 180Z" p={TRAJE} dx={40} sw={6} />
    {equipo && <g>
      {/* chaleco: se hincha con inf */}
      {[-1, 1].map(s => <g key={s}><Shape d={sp([[s * 150, 372], [s * (300 + g * .5), 380 - g * .3], [s * (372 + g), 560], [s * (352 + g * 1.5), 840], [s * (326 + g * 1.3), 1110], [s * 200, 1170 + g * .3], [s * 74, 1120], [s * (92 - g * .4), 860], [s * (150 - g * .5), 600]], true)} p={{fill: '#594152', shade: '#35242f', hi: '#a98a9a', line: '#12080d'}} dx={34} hx={12} sw={6}><path d={`M${s * 170} 560C${s * 230} 540 ${s * 300} 540 ${s * 360} 560M${s * 120} 830C${s * 200} 806 ${s * 290} 806 ${s * 400} 830`} stroke="#22151d" strokeWidth={8} fill="none" />{inf > .5 && <path d={`M${s * 240} 600C${s * 262} 660 ${s * 262} 730 ${s * 246} 790`} stroke="#dcbfcd" strokeWidth={9} fill="none" strokeLinecap="round" opacity={(inf - .5) * 1.4} />}</Shape>
        <Shape d={`M${s * 170} 880H${s * 330}V1050H${s * 170}Z`} p={{fill: '#4a3543', shade: '#2c1e27', hi: '#8d7080', line: '#12080d'}} dx={10} sw={5}><path d={`M${s * 170} 920H${s * 330}`} stroke="#12080d" strokeWidth={6} /></Shape><path d={`M${s * 214} 420L${s * 236} 560`} stroke={FRANJA.fill} strokeWidth={30} /></g>)}
      <Shape d="M-330 1180C-160 1220 160 1220 330 1180V1262C160 1300 -160 1300 -330 1262Z" p={GOMA} dx={0} dy={18} sw={5} /><Shape d="M-66 1184H66V1284H-66Z" p={PAL.metal} dx={14} sw={5} />
      <Shape d="M-118 640H118V700H-118Z" p={GOMA} dx={0} dy={14} sw={5} /><Shape d="M-32 632H32V708H-32Z" p={FRANJA} dx={10} sw={4} />
      {/* mangueras y medidor */}
      <path d="M120 60C330 100 400 240 360 420C330 560 300 700 316 820" stroke="#0b0508" strokeWidth={34} fill="none" /><path d="M120 60C330 100 400 240 360 420C330 560 300 700 316 820" stroke="#4a3543" strokeWidth={22} fill="none" /><Shape d="M270 800H362V900H270Z" p={PAL.metal} dx={14} sw={5} /><circle cx={316} cy={850} r={18} fill={C.coral} stroke="#12080d" strokeWidth={4} />
      <path d="M-130 80C-330 130 -300 330 -72 336" stroke="#0b0508" strokeWidth={34} fill="none" /><path d="M-130 80C-330 130 -300 330 -72 336" stroke="#4a3543" strokeWidth={22} fill="none" /></g>}
    {brazo([330, 480], q.codoD, q.manoD, 1)}
    {/* capucha y cara */}
    {equipo ? <><g transform={`rotate(${tilt} 0 220)`}><Shape d="M-160 -120C-140 -250 140 -250 160 -120C206 20 200 200 150 300C60 340 -60 340 -150 300C-200 200 -206 20 -160 -120Z" p={TRAJE} dx={40} sw={6} /></g><Cabeza {...pr} /><Mascara tilt={tilt} t={t} /></>
      : <><Shape d="M-84 150H84V330C40 380 -40 380 -84 330Z" p={k.skin} dx={30}><path d="M-90 170C-40 262 50 262 90 170V250C40 300 -40 300 -90 250Z" fill={k.skin.shade} opacity={.85} /></Shape><Shape d="M-176 268C-120 340 120 340 176 268C214 320 204 400 160 440C60 480 -60 480 -160 440C-204 400 -214 320 -176 268Z" p={TRAJE} dx={34} sw={6}><path d="M-170 380C-60 440 60 440 170 380" stroke={FRANJA.fill} strokeWidth={16} fill="none" /></Shape><Cabeza {...pr} />
        {oxi > 0 && <Oxigeno o={oxi} t={t} tilt={tilt} />}{oxi === 0 && !seco && range(12).map(i => { const c = (t * .5 + rnd('go' + i, 0, 1)) % 1, x = (i % 2 ? 1 : -1) * rnd('gx' + i, 92, 128); return <path key={i} d={`M${x} ${-120 + c * 300}c-9 14 -9 26 0 28c9 -2 9 -14 0 -28Z`} fill="#dffbf6" opacity={.65 * Math.sin(c * 3.14)} />; })}</>}
  </g>;
};

/** Burbujas que suben. */
export const Burbujas: React.FC<{t: number; x: number; y: number; n?: number; alto?: number; ancho?: number; r?: number; v?: number; seed?: string; c?: string}> = ({t, x, y, n = 22, alto = 900, ancho = 90, r = 22, v = .4, seed = 'b', c = '#ffd9cc'}) => <g>{range(n).map(i => { const u = (t * v * rnd(seed + 'v' + i, .7, 1.3) + rnd(seed + 'u' + i, 0, 1)) % 1, R = r * rnd(seed + 'r' + i, .25, 1) * (.6 + u * .8), X = x + rnd(seed + 'x' + i, -1, 1) * ancho * (.3 + u) + Math.sin(t * 4 + i * 2 + u * 9) * 12, Y = y - u * alto; return <g key={i} opacity={clamp(u * 8) * clamp((1 - u) * 4) * .85}><ellipse cx={X} cy={Y} rx={R * 1.08} ry={R * .92} fill={c} fillOpacity={.14} stroke={c} strokeWidth={Math.max(2, R * .13)} /><path d={`M${X - R * .55} ${Y - R * .1}A${R * .6} ${R * .55} 0 0 1 ${X - R * .05} ${Y - R * .55}`} stroke="#fff6f0" strokeWidth={Math.max(2, R * .16)} fill="none" strokeLinecap="round" /></g>; })}</g>;

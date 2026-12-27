import React from 'react';
import {P, PAL, Pal, Shape, clamp, range, rnd, sp, useUid} from './kit';

/** Personaje reutilizable de la serie. boca: 0 cerrada, 1 abierta. ceja: 0 neutra, 1 preocupada. */
export type Look = {skin: Pal; hair: string; hairHi: string; iris: string; pelo: 'corto' | 'rodete' | 'largo'; edad?: number; barba?: number; fem?: boolean; seed: string};
export type PersonaProps = {look: Look; boca?: number; blink?: number; mira?: P; tilt?: number; ceja?: number; feliz?: number; t?: number; tiras?: number; giro?: number; cabeceo?: number};

const Ojo: React.FC<{x: number; s: 1 | -1; blink: number; mira: P; k: Look}> = ({x, s, blink, mira, k}) => {
  const id = useUid(), o = (k.fem ? 20 : 17) * (1 - blink), m = (v: number) => x + s * v, l = k.skin.line;
  const top = `M${m(-33)} 14C${m(-20)} ${10 - o} ${m(10)} ${6 - o} ${m(34)} 10`, eye = `${top}C${m(20)} ${15 + 11 * (1 - blink * .8)} ${m(-14)} ${18 + 10 * (1 - blink * .8)} ${m(-33)} 14Z`;
  return <g>
    <path d={`M${m(-44)} -8C${m(-20)} -30 ${m(26)} -30 ${m(48)} 6C${m(40)} 40 ${m(-10)} 48 ${m(-42)} 26Z`} fill={k.skin.shade} opacity={.42} />
    <clipPath id={id}><path d={eye} /></clipPath><path d={eye} fill="#e2d8d2" />
    <g clipPath={`url(#${id})`}><circle cx={x + mira[0]} cy={11 + mira[1]} r={16.5} fill={k.iris} stroke="#1d1416" strokeWidth={3} />
      {range(12).map(i => <path key={i} d={`M${x + mira[0]} ${11 + mira[1]}l${Math.cos(i * .524) * 14} ${Math.sin(i * .524) * 14}`} stroke="#d8b999" strokeWidth={1.3} opacity={.4} />)}
      <circle cx={x + mira[0]} cy={11 + mira[1]} r={7.5} fill="#120b0d" /><circle cx={x + mira[0] - 6} cy={4 + mira[1]} r={4} fill="#f6f4f0" /><circle cx={x + mira[0] + 6} cy={18 + mira[1]} r={2.6} fill="#8ff0e4" />
      <path d={top} stroke={l} strokeWidth={13} fill="none" opacity={.38} /></g>
    <path d={top} stroke="#27130f" strokeWidth={k.fem ? 7.5 : 5.5} fill="none" strokeLinecap="round" />{k.fem && <path d={`M${m(30)} 9l${s * 13} -9`} stroke="#27130f" strokeWidth={5} strokeLinecap="round" />}
    <path d={`M${m(-30)} ${2 - o * .8}C${m(-12)} ${-8 - o * .8} ${m(18)} ${-10 - o * .8} ${m(39)} ${4 - o * .3}`} stroke={l} strokeWidth={2.8} fill="none" opacity={.8} />
    <path d={`M${m(-28)} 21C${m(-10)} 31 ${m(18)} 29 ${m(33)} 13`} stroke={l} strokeWidth={2.4} fill="none" opacity={.8} />
    {!!k.edad && <g stroke={l} fill="none" opacity={.6}><path d={`M${m(-34)} 31C${m(-16)} 47 ${m(14)} 47 ${m(34)} 34`} strokeWidth={3} /><path d={`M${m(42)} 12l${s * 16} -6M${m(42)} 18l${s * 16} 3M${m(40)} 25l${s * 13} 10`} strokeWidth={2.4} /></g>}
  </g>;
};

const Ceja: React.FC<{x: number; s: 1 | -1; k: Look; w: number}> = ({x, s, k, w}) => <g stroke={k.hair} strokeLinecap="round" fill="none" transform={`rotate(${s * w * 9} ${x} -20) translate(0 ${-w * 5})`}>
  <path d={`M${x - s * 40} -19C${x - s * 10} -38 ${x + s * 22} -37 ${x + s * 48} -15`} strokeWidth={k.fem ? 7 : 11} opacity={.8} />
  {range(k.fem ? 14 : 24).map((i, _, a) => { const u = i / (a.length - 1), X = x + s * (-42 + u * 88), Y = -18 - Math.sin(u * 2.75) * 17; return <path key={i} d={`M${X - s * 5} ${Y + 4 + (i % 3) * 2}q${s * 9} ${-5 + u * 3} ${s * 17} ${-5 + u * 10}`} strokeWidth={2.4} />; })}</g>;

const Boca: React.FC<{k: Look; a: number; f: number}> = ({k, a, f}) => {
  const id = useUid(), w = 47 - a * 9, h = a * 44, lip = k.fem ? '#9c4b48' : '#95594c', low = k.fem ? '#b4605a' : '#ad7262';
  const inn = `M${-w} 150C${-w * .5} ${146 - h * .1} ${w * .5} ${146 - h * .1} ${w} 150C${w * .6} ${154 + h * 1.25} ${-w * .6} ${154 + h * 1.25} ${-w} 150Z`;
  return <g>
    <path d={`M${-w - 2} 150C-24 137 -9 134 0 139C9 134 24 137 ${w + 2} 150C24 153 -24 153 ${-w - 2} 150Z`} fill={lip} />
    <path d={`M${-w + 6} ${151 + h * .5}C-18 ${153 + h * .9} 18 ${153 + h * .9} ${w - 6} ${151 + h * .5}C24 ${171 + h} -24 ${171 + h} ${-w + 6} ${151 + h * .5}Z`} fill={low} /><path d={`M-16 ${163 + h}q16 5 32 0`} stroke={k.skin.hi} strokeWidth={3} opacity={.5} fill="none" />
    {a > .04 && <><clipPath id={id}><path d={inn} /></clipPath><path d={inn} fill="#35100f" /><g clipPath={`url(#${id})`}><path d={`M-34 140H34V${152 + h * .22}Q0 ${157 + h * .25} -34 ${152 + h * .22}Z`} fill="#e9ded6" /><ellipse cx={0} cy={168 + h} rx={27} ry={16} fill="#a5524c" /></g></>}
    <path d={a > .04 ? inn : `M${-w - 2} 150C-24 154 24 154 ${w + 2} 150`} stroke="#3f1a16" strokeWidth={4} fill="none" strokeLinecap="round" />
    {f > 0 && <path d={`M${-w - 2} 150q-9 -4 -13 ${-13 * f}M${w + 2} 150q9 -4 13 ${-13 * f}M${-w - 22} 128q-10 16 -4 34M${w + 22} 128q10 16 4 34`} stroke={k.skin.line} strokeWidth={4} fill="none" strokeLinecap="round" opacity={f * .8} />}
    <path d={`M-24 ${184 + h * .9}C-10 ${190 + h * .9} 10 ${190 + h * .9} 24 ${184 + h * .9}`} stroke={k.skin.line} strokeWidth={3} fill="none" opacity={.6} />
  </g>;
};

/** Cabeza de frente; origen en la línea de los ojos, mentón en y=221. */
export const Cabeza: React.FC<PersonaProps> = ({look: k, boca = 0, blink = 0, mira = [0, 0], tilt = 0, ceja = 0, feliz = 0, giro = 0, cabeceo = 0}) => {
  const u = useUid(), j = clamp(boca) * 14, n = k.fem ? .92 : 1, l = k.skin.line;
  const cara: P[] = [[-104, -196], [-136, -120], [-146, -30], [-142, 45], [-126 * n, 118], [-86 * n, 184 + j], [-36 * n, 217 + j], [0, 221 + j], [36 * n, 217 + j], [86 * n, 184 + j], [126 * n, 118], [142, 45], [146, -30], [136, -120], [104, -196]];
  const pelo = k.pelo === 'corto'
    ? 'M-149 22C-172 -30 -176 -120 -142 -178C-104 -238 -30 -252 30 -246C104 -242 158 -196 166 -120C170 -66 162 -14 149 22L139 -4C142 -44 138 -74 122 -104C96 -128 60 -130 20 -122C-30 -112 -76 -116 -112 -136C-130 -100 -142 -50 -139 -4Z'
    : 'M-150 46C-178 -20 -182 -124 -140 -184C-104 -236 -40 -250 4 -248C66 -250 128 -226 156 -170C178 -112 172 -20 150 46L141 10C144 -40 130 -92 92 -128C52 -158 6 -170 -26 -174C-54 -140 -112 -108 -134 -52C-140 -30 -142 -10 -141 10Z';
  return <g transform={`rotate(${tilt} 0 220)`}>
    {k.pelo === 'rodete' && <Shape d="M-70 -222C-86 -290 -40 -322 6 -320C58 -320 92 -284 74 -222C40 -200 -40 -200 -70 -222Z" p={{fill: k.hair, shade: '#170d0e', hi: k.hairHi, line: '#120a0b'}} dx={16}>{range(7).map(i => <path key={i} d={`M${-60 + i * 20} -214C${-70 + i * 22} -270 ${-20 + i * 8} -300 ${10 + i * 6} -312`} stroke={k.hairHi} strokeWidth={2.5} opacity={.4} fill="none" />)}</Shape>}
    {[-1, 1].map(s => <g key={s} transform={`translate(${-giro * 16} ${-cabeceo * 8}) scale(${s} 1)`}><Shape d="M136 -18C158 -42 182 -30 178 6C175 40 164 72 146 78C134 74 134 10 136 -18Z" p={k.skin} sw={4.5} dx={s * 10} /><path d="M150 -10C166 -22 172 -4 166 18C162 36 158 48 150 54M152 14C160 12 160 24 153 32" stroke={l} strokeWidth={3.2} fill="none" /></g>)}
    <Shape d={sp(cara) + 'Z'} p={k.skin} dx={46} dy={2} hx={11} hy={2} sw={4.5}>
      <radialGradient id={u}><stop offset="0" stopColor="#b9523e" stopOpacity=".34" /><stop offset="1" stopColor="#b9523e" stopOpacity="0" /></radialGradient>
      <ellipse cx={-84} cy={82} rx={66} ry={44} fill={`url(#${u})`} /><ellipse cx={82} cy={82} rx={62} ry={42} fill={`url(#${u})`} />
      <path d="M-160 -210H160V-84C80 -56 -70 -66 -160 -30Z" fill={k.skin.shade} opacity={.5} />
      {/* luz turquesa del tablero, desde abajo */}
      <path d={`M-126 118C-96 190 -40 ${222 + j} 0 ${222 + j}C40 ${222 + j} 96 190 126 118C98 168 50 ${200 + j} 0 ${201 + j}C-50 ${200 + j} -98 168 -126 118Z`} fill="#5fe3d3" opacity={.2} />
      {!!k.barba && <><path d="M-126 92C-108 150 -58 200 0 204C58 200 108 150 126 92C134 170 80 240 0 246C-80 240 -134 170 -126 92Z" fill="#4a3434" opacity={.26 * k.barba} />{range(130).map(i => { const a = rnd(k.seed + 'a' + i, .12, 3.02), r = rnd(k.seed + 'r' + i, .76, 1); return <circle key={i} cx={Math.cos(a) * 126 * r} cy={98 + Math.sin(a) * 118 * r} r={1.7} fill="#33201d" opacity={.42 * k.barba!} />; })}</>}
      {!!k.edad && <g stroke={l} fill="none" strokeLinecap="round" opacity={.55}><path d="M-46 104C-70 122 -76 142 -74 160M47 104C70 122 76 142 74 160" strokeWidth={4} /><path d="M-70 -76C-30 -84 30 -84 70 -76M-54 -56C-20 -62 24 -62 56 -56" strokeWidth={3} opacity={.7} /><path d="M-9 -30C-13 -20 -12 -12 -9 -6M10 -30C14 -20 13 -12 10 -6" strokeWidth={3} /></g>}
    </Shape>
    <g transform={`translate(${giro * 34} ${cabeceo * 18}) scale(${1 - Math.abs(giro) * .1} 1)`}><Ojo x={-63} s={-1} blink={blink} mira={mira} k={k} /><Ojo x={63} s={1} blink={blink} mira={mira} k={k} /><Ceja x={-62} s={-1} k={k} w={ceja} /><Ceja x={62} s={1} k={k} w={ceja} />
    <g transform={`translate(${giro * 13} ${cabeceo * 6 + (k.fem ? 6 : 0)}) scale(${k.fem ? '.84 .94' : 1})`}><path d="M17 -14C20 28 30 60 38 84C42 100 28 106 12 104C20 70 14 26 17 -14Z" fill={k.skin.shade} opacity={.72} />
      <path d="M-30 98C-44 92 -40 72 -29 74M31 98C46 92 41 72 30 74M-30 98C-20 94 -15 101 -7 105C-2 108 4 108 9 105C16 101 22 94 31 98" stroke={l} strokeWidth={4.2} fill="none" strokeLinecap="round" /><path d="M-26 96C-20 90 -12 94 -9 101ZM27 96C21 90 13 94 10 101Z" fill="#35150f" />
      <path d="M-6 6C-8 34 -9 52 -10 68" stroke={k.skin.hi} strokeWidth={5} strokeLinecap="round" opacity={.7} fill="none" /></g>
    <Boca k={k} a={clamp(boca)} f={feliz} /></g>
    <Shape d={pelo} p={{fill: k.hair, shade: '#170d0e', hi: k.hairHi, line: '#120a0b'}} dx={30} dy={4} hx={8} hy={10}>
      {k.pelo === 'corto' ? <>{range(46).map(i => { const a = -2.95 + i / 45 * 2.8, r = rnd(k.seed + 'p' + i, .72, 1.02); return <path key={i} d={`M${Math.cos(a) * 128 * r} ${-84 + Math.sin(a) * 108 * r}q${22 + Math.cos(a) * 18} ${-26 + Math.sin(a) * 10} ${46 + Math.cos(a) * 22} ${-10 + Math.sin(a) * 12}`} stroke={i % 3 ? k.hairHi : '#120a0b'} strokeWidth={2.8} opacity={.5} fill="none" />; })}
        {!!k.edad && [-1, 1].map(s => range(18).map(i => <path key={s + '.' + i} d={`M${s * rnd(k.seed + 'c' + i, 138, 166)} ${-110 + i * 7}q${s * -3} 14 ${s * -8} 26`} stroke="#b9aeb0" strokeWidth={3} opacity={.62} fill="none" />))}</>
        : range(26).map(i => { const v = i / 25; return <path key={i} d={v < .42 ? `M${-28 - v * 20} ${-176 + v * 20}C${-70 - v * 120} ${-190 + v * 130} ${-130 - v * 40} ${-110 + v * 90} ${-146 - v * 14} ${20 - v * 50}` : `M${-24 + v * 14} ${-178 - v * 34}C${40 + v * 50} ${-160 - v * 60} ${100 + v * 50} ${-120 - v * 40} ${142 + v * 18} ${40 - v * 70}`} stroke={i % 3 ? k.hairHi : '#120a0b'} strokeWidth={2.6} opacity={.42} fill="none" />; })}
    </Shape>
  </g>;
};

/** Auricular con micrófono. Va dentro del mismo giro que la cabeza. */
export const Auricular: React.FC<{tilt: number}> = ({tilt}) => <g transform={`rotate(${tilt} 0 220)`}>
  <path d="M-166 -20C-196 -170 -110 -272 0 -274C110 -272 196 -170 166 -20" stroke="#140b10" strokeWidth={26} fill="none" /><path d="M-166 -20C-196 -170 -110 -272 0 -274C110 -272 196 -170 166 -20" stroke="#4d3a45" strokeWidth={17} fill="none" /><path d="M-172 -60C-184 -176 -104 -266 0 -270" stroke="#93788a" strokeWidth={3} fill="none" />
  {[-1, 1].map(s => <Shape key={s} d={`M${s * 140} -40C${s * 150} -62 ${s * 196} -62 ${s * 204} -30C${s * 212} 10 ${s * 208} 50 ${s * 196} 74C${s * 180} 92 ${s * 148} 88 ${s * 142} 66C${s * 134} 30 ${s * 134} -10 ${s * 140} -40Z`} p={PAL.dark} dx={12} sw={4.5}><path d={`M${s * 186} -40C${s * 194} 0 ${s * 194} 40 ${s * 184} 74`} stroke="#6d5563" strokeWidth={3} fill="none" /></Shape>)}
  <path d="M-184 62C-176 150 -130 186 -74 182" stroke="#140b10" strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M-184 62C-176 150 -130 186 -74 182" stroke="#6d5563" strokeWidth={4} fill="none" strokeLinecap="round" /><Shape d="M-92 164C-66 158 -48 168 -48 182C-48 196 -68 204 -92 198C-104 188 -104 174 -92 164Z" p={PAL.dark} sw={4} dx={6} />
</g>;

/** Piloto de frente, sentado, hasta la cintura (ojos en y=0). */
export const Piloto: React.FC<PersonaProps> = pr => {
  const {look: k, t = 0, tilt = 0, tiras = 4} = pr, br = Math.sin(t * 1.9) * 4, n = k.fem ? .88 : 1;
  const pl = (d: string) => <path d={d} stroke="#5b4a55" strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={.75} />;
  return <g>
    <Shape d="M-250 1300C-300 800 -292 260 -232 40C-206 -40 206 -40 232 40C292 260 300 800 250 1300Z" p={PAL.panel} dx={50} sw={6}><path d="M-190 60C-216 300 -220 800 -190 1300M190 60C216 300 220 800 190 1300" stroke="#1a0f15" strokeWidth={5} fill="none" /></Shape>
    <g transform={`translate(0 ${br})`}><g transform={`scale(${n} 1)`}>
      <Shape d="M-84 150H84V330C40 380 -40 380 -84 330Z" p={k.skin} dx={30}><path d="M-90 170C-40 262 50 262 90 170V250C40 300 -40 300 -90 250Z" fill={k.skin.shade} opacity={.85} /></Shape>
      <Shape d="M-96 286C-190 326 -300 340 -356 402C-420 500 -440 800 -452 1300H452C440 800 420 500 356 402C300 340 190 326 96 286L0 380Z" p={PAL.shirt} dx={64} dy={0} hx={12}>
        <path d="M-270 560C-256 760 -262 1000 -250 1300M270 560C256 760 262 1000 250 1300" stroke="#4a3843" strokeWidth={6} fill="none" />
        {pl('M-300 470C-262 520 -250 580 -262 640')}{pl('M300 470C262 520 250 580 262 640')}{pl('M-400 700C-360 730 -320 730 -284 700')}{pl('M400 760C350 790 320 780 284 750')}{pl('M-190 420C-160 470 -150 520 -160 580')}{pl('M170 430C150 480 150 540 160 600')}
        {[-1, 1].map(s => <g key={s}><path d={`M${s * 96} 600H${s * 226}V760H${s * 96}Z`} fill="#a89ba2" stroke="#5b4a55" strokeWidth={4} /><path d={`M${s * 90} 598H${s * 232}V640L${s * 161} 660L${s * 90} 640Z`} fill="#b9aeb3" stroke="#5b4a55" strokeWidth={4} /></g>)}
        <path d="M-460 1000C-200 900 200 900 460 1000V1300H-460Z" fill="#5fe3d3" opacity={.12} />
      </Shape>
      {/* corbata y cuello */}
      <Shape d="M-30 372H30L48 440L70 1300H-70L-48 440Z" p={PAL.dark} dx={16} sw={4.5} /><Shape d="M-40 352H40L28 424H-28Z" p={PAL.dark} dx={12} sw={4.5} />
      <Shape d="M-92 262C-120 300 -128 330 -122 362L-58 442L0 366C-44 340 -76 306 -92 262Z" p={PAL.shirt} dx={10} sw={4.5} /><Shape d="M92 262C120 300 128 330 122 362L58 442L0 366C44 340 76 306 92 262Z" p={PAL.shirt} dx={26} sw={4.5} />
      {/* charreteras */}
      {[-1, 1].map(s => <g key={s} transform={`translate(${s * 262} 366) rotate(${s * 17})`}><Shape d="M-84 -26H76C90 -20 90 20 76 26H-84Z" p={PAL.dark} dx={4} dy={8} sw={4} />{range(tiras).map(i => <path key={i} d={`M${s * 62 - s * i * 27} -24V24`} stroke="#d9ae5b" strokeWidth={11} />)}</g>)}
      {/* arnés */}
      {[-1, 1].map(s => <Shape key={s} d={`M${s * 150} 318L${s * 206} 334C${s * 214} 600 ${s * 150} 900 ${s * 70} 1100L${s * 24} 1064C${s * 100} 860 ${s * 160} 600 ${s * 150} 318Z`} p={PAL.panel} dx={10} sw={4.5}><path d={`M${s * 162} 330C${s * 172} 600 ${s * 112} 870 ${s * 38} 1070`} stroke="#7c6370" strokeWidth={2.5} strokeDasharray="10 8" fill="none" /></Shape>)}
    </g></g>
    <g transform={`translate(0 ${br * .6}) scale(${k.fem ? .95 : 1})`}><Cabeza {...pr} /><Auricular tilt={tilt} /></g>
  </g>;
};

export const CAPITAN: Look = {skin: PAL.skinA, hair: '#3a2a2a', hairHi: '#8d7674', iris: '#5b6f6c', pelo: 'corto', edad: 1, barba: .7, seed: 'cap'};
export const COPILOTO: Look = {skin: PAL.skinB, hair: '#2a1a1b', hairHi: '#7d5148', iris: '#6a4128', pelo: 'rodete', fem: true, seed: 'cop'};

const PeloLargo: React.FC<{k: Look}> = ({k}) => <Shape d="M-150 -120C-192 20 -214 200 -232 420C-190 470 -120 480 -70 440H70C120 480 190 470 232 420C214 200 192 20 150 -120Z" p={{fill: k.hair, shade: '#170d0e', hi: k.hairHi, line: '#120a0b'}} dx={30}>{range(16).map(i => <path key={i} d={`M${-150 + i * 20} -100C${-190 + i * 25} 100 ${-186 + i * 25} 260 ${-176 + i * 23} 430`} stroke={k.hairHi} strokeWidth={2.6} opacity={.35} fill="none" />)}</Shape>;
/** Pasajero sentado, de frente. */
export const Pasajero: React.FC<PersonaProps & {ropa: Pal}> = ({ropa, ...pr}) => { const k = pr.look, br = Math.sin((pr.t ?? 0) * 1.8) * 4; return <g>
  <Shape d="M-250 1300C-296 700 -290 200 -226 -60C-200 -170 200 -170 226 -60C290 200 296 700 250 1300Z" p={PAL.panel} dx={50} sw={6}><path d="M-170 -130H170V40H-170Z" fill="#6b5561" opacity={.7} /></Shape>
  {k.pelo === 'largo' && <g transform={`rotate(${(pr.tilt ?? 0) * .6} 0 220)`}><PeloLargo k={k} /></g>}
  <g transform={`translate(0 ${br})`}><Shape d="M-84 150H84V340C40 390 -40 390 -84 340Z" p={k.skin} dx={30}><path d="M-90 170C-40 262 50 262 90 170V250C40 300 -40 300 -90 250Z" fill={k.skin.shade} opacity={.85} /></Shape>
    <Shape d="M-104 300C-190 330 -290 350 -334 420C-396 540 -400 900 -410 1300H410C400 900 396 540 334 420C290 350 190 330 104 300C60 380 -60 380 -104 300Z" p={ropa} dx={60} dy={0} hx={12}><path d="M-250 560C-236 760 -242 1000 -230 1300M250 560C236 760 242 1000 230 1300M-180 430C-150 480 -140 540 -150 600M160 440C140 490 140 550 150 610" stroke={ropa.line} strokeWidth={5} fill="none" opacity={.6} /></Shape>
    <path d="M-110 306C-60 392 60 392 110 306" stroke={ropa.line} strokeWidth={14} fill="none" /><path d="M-110 302C-60 386 60 386 110 302" stroke={ropa.fill} strokeWidth={8} fill="none" /></g>
  {k.pelo === 'largo' && [-1, 1].map(l => <Shape key={l} d={`M${l * 142} -40C${l * 172} 60 ${l * 150} 160 ${l * 168} 260C${l * 178} 340 ${l * 160} 430 ${l * 120} 500C${l * 206} 480 ${l * 236} 380 ${l * 216} 260C${l * 196} 140 ${l * 190} 40 ${l * 160} -70Z`} p={{fill: k.hair, shade: '#170d0e', hi: k.hairHi, line: '#120a0b'}} dx={10} sw={4} />)}
  <Cabeza {...pr} /></g>; };
export const PASAJERA: Look = {skin: PAL.skinA, hair: '#4a2a22', hairHi: '#a8705a', iris: '#4f6b52', pelo: 'largo', fem: true, seed: 'pas'};

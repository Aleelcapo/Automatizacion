import React from 'react';
import {C, Cam, Glow, H, Layer, P, PAL, Pal, Shape, Svg, Tactical, Vignette, W, clamp, ease, lerp, range, rnd, sp} from '../kit';
import {CAPITAN, COPILOTO, Look, PASAJERA, Pasajero} from '../Persona';
import {Jet} from './Avion';
import {Planta} from './Helice';

type S = {t: number; children?: React.ReactNode};
const G = {fill: '#2c4f4a', shade: '#16302c', hi: '#7fd8cc', line: '#071613'};

/** Motor visto de frente. giro en grados, vel 0..1 (desenfoque), fuego 0..1. */
export const Motor: React.FC<S & {giro: number; vel: number; fuego: number; cam: Cam}> = ({t, giro, vel, fuego, cam, children}) => {
  const pala = 'M-16 -112C-34 -210 -62 -300 -84 -392C-50 -412 -6 -418 30 -410C36 -310 30 -210 20 -110Z';
  return <Svg>
    <defs><linearGradient id="mn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140a14" /><stop offset=".6" stopColor={C.out} /><stop offset="1" stopColor="#6d3442" /></linearGradient>
      <radialGradient id="mf"><stop offset="0" stopColor="#ffd9a8" /><stop offset=".45" stopColor={C.coral} stopOpacity=".85" /><stop offset="1" stopColor={C.coral} stopOpacity="0" /></radialGradient>
      <radialGradient id="mh"><stop offset=".55" stopColor="#0b0709" stopOpacity="0" /><stop offset="1" stopColor="#0b0709" stopOpacity=".85" /></radialGradient></defs>
    <Layer cam={cam} d={8}><rect x={-600} y={-600} width={2300} height={3200} fill="url(#mn)" />{range(80).map(i => <circle key={i} cx={rnd('ms' + i, -200, 1280)} cy={rnd('mt' + i, -200, 1500)} r={rnd('mr' + i, 1.2, 3.4)} fill={C.warm} opacity={rnd('mo' + i, .2, .8)} />)}
      {range(7).map(i => <g key={i} fill={i % 2 ? '#4e2a38' : '#5f3441'}>{range(7).map(j => <circle key={j} cx={i * 210 - 160 + j * 46} cy={1700 + (i % 3) * 40} r={(1 - Math.abs(j - 3) / 4.4) * 84} />)}</g>)}</Layer>
    <Layer cam={cam} d={1.1}>
      <Shape d="M-900 210C-300 250 200 300 540 330C880 300 1400 210 2000 90V250C1400 370 900 440 540 450C200 440 -300 420 -900 380Z" p={PAL.metal} dx={0} dy={34} hx={0} hy={8} sw={5}><path d="M-900 300C-300 330 200 370 540 385C880 370 1400 300 2000 170" stroke="#22181f" strokeWidth={4} fill="none" /></Shape>
      <Shape d="M430 380H650L620 560H460Z" p={PAL.panel} dx={30} sw={5} /></Layer>
    <Layer cam={cam} d={1}><g transform="translate(540 960)">
      <Shape d={sp(range(24).map(i => { const a = i / 24 * 6.2832; return [Math.cos(a) * 505, Math.sin(a) * 500] as P; }), true)} p={PAL.metal} dx={34} dy={26} hx={14} hy={12} hw={6} sw={7}>{range(40).map(i => <circle key={i} cx={Math.cos(i * .157) * 482} cy={Math.sin(i * .157) * 477} r={3} fill="#33252e" />)}</Shape>
      <circle r={446} fill="#d9d2d4" /><circle r={440} fill="#1a1015" /><circle r={424} fill="#0d070a" />
      <circle r={410} fill="url(#mf)" opacity={fuego} />
      <g transform={`rotate(${giro})`}>{range(22).map(i => <g key={i} transform={`rotate(${i * 360 / 22})`} opacity={1 - vel * .55}><path d={pala} fill="#4b414b" stroke="#120a0f" strokeWidth={4} /><path d="M4 -112C14 -210 16 -310 14 -408L30 -410C36 -310 30 -210 20 -110Z" fill="#8f8890" /><path d="M-78 -388C-56 -300 -30 -210 -12 -114" stroke="#cbbfc6" strokeWidth={3} fill="none" opacity={.7} /></g>)}</g>
      {vel > .02 && <g opacity={vel}>{range(9).map(i => <circle key={i} r={140 + i * 32} fill="none" stroke={i % 2 ? '#b8aab4' : '#5d5059'} strokeWidth={15} strokeDasharray={`${300 + i * 60} ${90 + i * 14}`} opacity={.32} transform={`rotate(${giro * .37 + i * 47})`} />)}</g>}
      <circle r={400} fill="url(#mf)" opacity={fuego * .6} /><circle r={424} fill="url(#mh)" />
      <g transform={`rotate(${giro})`}><circle r={116} fill="#574e58" stroke="#120a0f" strokeWidth={6} /><circle r={104} cx={-8} cy={-8} fill="#8f8890" /><path d="M0 0C30 -40 70 -10 56 34C36 88 -50 84 -74 24C-90 -36 -40 -92 20 -92" stroke="#f3ece8" strokeWidth={15} fill="none" strokeLinecap="round" /></g>
      <path d="M-300 -330A446 446 0 0 1 120 -432" stroke="#fff6f0" strokeWidth={9} fill="none" strokeLinecap="round" opacity={.7} />
      {range(26).map(i => { const c = (t * .9 + rnd('hu' + i, 0, 1)) % 1; return <circle key={i} cx={rnd('hx' + i, -240, 240) * (1 + c)} cy={rnd('hy' + i, -200, 200) - c * 330} r={20 + c * 90} fill="#6b5560" opacity={(1 - c) * .13 * (1 - vel)} />; })}
    </g></Layer>
    <Vignette o={.65} />{children}
  </Svg>;
};

const ROPA: Pal[] = [{fill: '#6b4a5c', shade: '#442d3a', hi: '#b08aa0', line: '#22141c'}, {fill: '#4f6a6b', shade: '#314546', hi: '#98c4c2', line: '#152324'}, {fill: '#8a5a4a', shade: '#5b382d', hi: '#d09a86', line: '#2c1712'}, {fill: '#59506e', shade: '#383148', hi: '#9d92ba', line: '#1a1524'}];
const LK: Look[] = [{...CAPITAN, seed: 'p1', hair: '#1f1516', edad: 0, barba: 0}, {...COPILOTO, seed: 'p2', pelo: 'largo', hair: '#5a3524', hairHi: '#b98262'}, {...CAPITAN, seed: 'p3', skin: PAL.skinB, hair: '#6e6264', hairHi: '#c9bfc1', barba: 0}, {...COPILOTO, seed: 'p4', skin: PAL.skinA, hair: '#33201d'}];
/** Cabina de pasajeros a oscuras, vista desde adelante. */
export const Pasajeros: React.FC<S & {cam: Cam; boca: number}> = ({t, cam, boca, children}) => <Svg>
  <defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b0d14" /><stop offset=".45" stopColor="#4a2937" /><stop offset="1" stopColor="#170b11" /></linearGradient></defs>
  <rect width={W} height={H} fill={C.out} />
  <Layer cam={cam} d={7}><rect x={-600} y={-600} width={2300} height={3200} fill="url(#pa)" /><Shape d="M470 610H610V900H470Z" p={PAL.panel} dx={12} /><rect x={505} y={628} width={70} height={20} rx={4} fill={C.teal} opacity={.8} /></Layer>
  {[6, 4.6, 3.5, 2.6, 1.9].map((d, n) => { const s = 1.55 / d, y = 960 + 60 / d; return <Layer key={d} cam={cam} d={d}>
    {[-1, 1].map(l => <g key={l} transform={`translate(540 ${y}) scale(${l * s} ${s})`}>
      <path d="M690 -900L1100 -1000V1500H690Z" fill={n % 2 ? '#3d2330' : '#452837'} stroke="#1f1118" strokeWidth={5} /><rect x={760} y={-330} width={150} height={220} rx={66} fill="#1b0f16" stroke="#7c5a69" strokeWidth={8} /><rect x={780} y={-308} width={110} height={176} rx={50} fill="#33203f" /><circle cx={840} cy={-260} r={5} fill={C.warm} />
      <path d="M250 -900H1100V-560L640 -520C420 -520 300 -640 250 -900Z" fill="#553342" stroke="#1f1118" strokeWidth={6} /><path d="M262 -850C310 -640 430 -546 640 -546" stroke="#a87f90" strokeWidth={5} fill="none" /></g>)}
    {[-1, 1].map(l => [0, 1].map(j => { const q = (n * 2 + j + (l > 0 ? 1 : 0)) % 4; return <g key={l + '.' + j} transform={`translate(${540 + l * (330 + j * 330) * s} ${y + 30 * s}) scale(${s * .62})`}><Pasajero look={LK[q]} ropa={ROPA[(q + n) % 4]} t={t + n + j} ceja={.9} mira={[l * -5 + Math.sin(t * 1.4 + n + j) * 7, -5]} tilt={Math.sin(t * .8 + n * 2 + j) * 5} blink={Math.max(0, 1 - Math.abs((t * .5 + rnd('b' + n + l + j, 0, 1)) % 1 - .5) * 18)} /></g>; }))}
    <path d={`M${540 - 150 * s} ${y + 900 * s}H${540 + 150 * s}`} stroke={C.teal} strokeWidth={14 * s} opacity={.8} />
    <rect x={-900} y={-900} width={2900} height={3700} fill="#1b0d14" opacity={.17} /></Layer>; })}
  <Layer cam={cam} d={1}><g transform="translate(700 960) scale(1.02)"><Pasajero look={PASAJERA} ropa={ROPA[1]} t={t} boca={boca} ceja={1} mira={[Math.sin(t * 1.7) * 9, -3]} tilt={-4 + Math.sin(t * .9) * 2} blink={Math.max(0, 1 - Math.abs(t - 1.5) / .11)} /></g></Layer>
  <rect width={W} height={H} fill="#0d060b" opacity={.2 + .1 * Math.sin(t * 9) * (Math.sin(t * 2.3) > .6 ? 1 : 0)} /><Vignette o={.8} />{children}
</Svg>;

/** Planeo: la piedra cae, el avión baja en diagonal. piedra y av van de 0 a 1. */
export const Planeo: React.FC<S & {cam: Cam; piedra: number; av: number; reloj: number}> = ({t, cam, piedra, av, reloj, children}) => {
  const q = (u: number): P => [330 + u * 1400, 560 + Math.pow(u, 1.25) * 860], [x, y] = q(av), py = 470 + piedra * piedra * 1130;
  return <Svg><Tactical t={t} seed="pl" />
    <Layer cam={cam} d={1}><path d={sp(range(30).map(i => [-900 + i * 130, 1610 + Math.sin(i * 1.4 + t * 1.6) * 9] as P)) + 'V3400H-900Z'} fill="#0c2a2a" />{[0, 1, 2, 3].map(j => <Glow key={j} d={sp(range(30).map(i => [-900 + i * 130, 1610 + j * 56 + Math.sin(i * 1.4 + j + t * 1.6) * 9] as P))} c="#3f9d93" w={3} o={1 - j * .23} />)}</Layer>
    <Layer cam={cam} d={1}>
      <path d={'M' + range(40).map(i => q(i / 32).join(' ')).join('L')} stroke={C.teal} strokeWidth={4} strokeDasharray="6 20" strokeLinecap="round" opacity={.5} fill="none" />
      {av > .001 && <Glow d={'M' + range(30).map(i => q(i / 29 * av).join(' ')).join('L')} c={C.teal} w={6} />}
      {piedra > 0 && piedra < 1.12 && <g><Glow d={`M-90 470V${Math.min(py, 1600)}`} c={C.coral} w={5} o={.8} />{py < 1640 && <g transform={`translate(-90 ${py}) rotate(${piedra * 200})`}><Shape d="M-52 -14C-44 -50 0 -58 34 -44C62 -22 56 24 32 44C-4 60 -46 46 -56 20Z" p={{fill: '#8b7a78', shade: '#54464a', hi: '#e8d6cc', line: '#1c1114'}} dx={16} dy={10} sw={5} /></g>}
        {py >= 1600 && range(9).map(i => { const e = (piedra - 1) * 9; return <circle key={i} cx={-90 + (i - 4) * 26 * (1 + e)} cy={1600 - Math.sin(Math.min(3.1, e * 3)) * (120 - Math.abs(i - 4) * 22)} r={9} fill={C.coral} opacity={Math.max(0, 1 - e)} />; })}</g>}
      <g transform={`translate(${x} ${y - 30}) rotate(${lerp(3, 9, av)}) scale(-.58 .58)`}><Jet t={t} dentro /></g>
      {range(3).map(i => <path key={i} d={`M${x + 70 + i * 60} ${y + 150 + i * 16 + (t * 60) % 36}l16 26l16 -26`} stroke={C.coral} strokeWidth={6} fill="none" strokeLinecap="round" opacity={av > .1 ? .75 - i * .2 : 0} />)}
    </Layer>
    {reloj > 0 && <g transform="translate(540 1330)" opacity={clamp(reloj * 4)}><circle r={176} fill="#07120F" stroke="#1d4a44" strokeWidth={16} /><circle r={176} fill="none" stroke={C.coral} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={lerp(0, .07, reloj)} transform="rotate(-90)" />{range(20).map(i => <path key={i} d="M0 -150V-132" transform={`rotate(${i * 18})`} stroke={C.teal} strokeWidth={5} />)}</g>}
    <Vignette o={.5} />{children}</Svg>;
};

const arco = (r: number, a: number, b: number) => { const p = (g: number) => `${Math.cos((g - 90) * .01745) * r} ${Math.sin((g - 90) * .01745) * r}`; return `M${p(a)}A${r} ${r} 0 0 1 ${p(b)}`; };
export const Velocimetro: React.FC<{v: number; x: number; y: number; s?: number}> = ({v, x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d={arco(250, -90, 90) + 'Z'} fill="#07120F" opacity={.8} /><Glow d={arco(230, -88, -18)} c={C.coral} w={14} /><Glow d={arco(230, -13, 13)} c={C.teal} w={22} /><Glow d={arco(230, 18, 88)} c={C.coral} w={14} />
  {range(19).map(i => <path key={i} d="M0 -200V-180" transform={`rotate(${-90 + i * 10})`} stroke="#8fd8ce" strokeWidth={4} opacity={.7} />)}
  <g transform={`rotate(${v})`}><path d="M-9 0L0 -190L9 0Z" fill="#e4fffb" stroke="#071613" strokeWidth={3} /></g><circle r={20} fill="#e4fffb" stroke="#071613" strokeWidth={5} /></g>;

/** Avión de perfil sobre fondo de análisis, con viento y velocímetro. alfa: grados de nariz arriba. */
export const Perfil: React.FC<S & {cam: Cam; alfa: number; v: number; lejos?: number; mal?: number}> = ({t, cam, alfa, v, lejos = 0, mal = 0, children}) => <Svg><Tactical t={t} seed="pf" />
  <Layer cam={cam} d={1.6}>{range(30).map(i => { const y = 380 + i * 34, L = rnd('fl' + i, 120, 340), x = ((rnd('fx' + i, 0, 1900) + t * lerp(1300, 600, mal)) % 1900) - 500; return <path key={i} d={`M${x} ${y}h${L}`} stroke={C.teal} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" opacity={.32} />; })}</Layer>
  <Layer cam={cam} d={1}>
    <path d="M-400 820H1500" stroke="#8fd8ce" strokeWidth={3} strokeDasharray="14 14" opacity={.5} />
    {lejos > 0 && <Glow d={`M60 850L${lerp(60, -700, lejos)} ${lerp(850, 990, lejos)}`} c={C.teal} w={7} />}
    <g transform={`translate(560 820) rotate(${alfa}) scale(.98)`}><Jet t={t} dentro />
      {mal > 0 && <g opacity={mal}><path d="M-420 -110C-440 -190 -400 -260 -340 -300" stroke={C.coral} strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M-376 -326L-312 -314L-336 -254Z" fill={C.coral} /></g>}</g>
  </Layer>
  <Velocimetro x={540} y={1560} v={v} /><Vignette o={.5} />{children}</Svg>;

/** Corte del ala: alfa = inclinación; sep 0..1 = el aire se despega. */
export const Ala: React.FC<S & {cam: Cam; alfa: number; sep: number; v: number}> = ({t, cam, alfa, sep, v, children}) => {
  const ala = 'M-400 10C-396 -70 -260 -128 -90 -126C120 -120 300 -50 430 34C300 40 60 56 -140 62C-300 64 -396 54 -400 10Z', a = alfa * .01745;
  const linea = (j: number, arriba: boolean) => sp(range(38).map(i => { const X = -760 + i * 42, lejos = Math.exp(-j * .28);
    let Y = arriba ? -34 - j * 40 - Math.exp(-Math.pow((X + 60) / 300, 2)) * 104 * lejos : 60 + j * 44 + Math.exp(-Math.pow(X / 320, 2)) * 16 * lejos;
    const xs = lerp(420, -250, sep), k = clamp((X - xs) / 260); // despegue de la capa de aire
    if (arriba) Y -= k * sep * (X - xs) * .2 * lejos; if (arriba && k > 0) Y += k * sep * 46 * lejos * (Math.sin(X * .031 - t * 13 + j * 2.1) + .6 * Math.sin(X * .057 - t * 19 + j));
    const u = clamp((-X - 380) / 380); return [X * Math.cos(a) - Y * Math.sin(a), lerp(X * Math.sin(a) + Y * Math.cos(a), (arriba ? -34 - j * 40 : 60 + j * 44), u)] as P; }));
  return <Svg><Tactical t={t} seed="al" /><Layer cam={cam} d={1}><g transform="translate(560 860)">
    {range(8).map(j => <g key={'a' + j}><Glow d={linea(j, true)} c={sep > .15 && j < 5 ? C.coral : C.teal} w={4} o={.35} /><path d={linea(j, true)} stroke={sep > .15 && j < 5 ? '#ffc3b8' : '#dffbf6'} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="70 190" strokeDashoffset={-t * 620 + j * 77} /></g>)}
    {range(6).map(j => <g key={'b' + j}><Glow d={linea(j, false)} c={C.teal} w={4} o={.35} /><path d={linea(j, false)} stroke="#dffbf6" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="70 190" strokeDashoffset={-t * 620 + j * 91} /></g>)}
    {sep > .3 && range(7).map(i => { const c = (t * .9 + i / 7) % 1; return <path key={i} d="M0 0C22 -20 44 8 24 26C-6 44 -44 12 -24 -26C0 -62 66 -44 70 4" transform={`translate(${lerp(-90, 640, c)} ${lerp(-190, -120, c) + Math.sin(i * 3) * 60 + lerp(-90, 640, c) * Math.sin(a)}) rotate(${-t * 400 + i * 50}) scale(${.6 + c * .9})`} stroke={C.coral} strokeWidth={7} fill="none" strokeLinecap="round" opacity={Math.sin(c * 3.14) * sep} />; })}
    <g transform={`rotate(${alfa})`}><Shape d={ala} p={G} dx={0} dy={26} hx={0} hy={10} sw={5}>{[-250, -110, 40, 190].map(x => <path key={x} d={`M${x} -140V80`} stroke="#0d2420" strokeWidth={12} />)}{[-180, -36, 114].map(x => <circle key={x} cx={x} cy={-24} r={30} fill="#07120F" stroke="#3f7a72" strokeWidth={4} />)}</Shape><Glow d={ala} c={sep > .5 ? C.coral : C.teal} w={6} /></g>
    {[0, 1, 2].map(i => { const L = lerp(150, sep * 30, sep) ; return sep < .8 ? <path key={i} d={`M${-150 + i * 150} ${-240 + i * 24}v${-L}m-24 30l24 -30l24 30`} stroke="#e4fffb" strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - sep} /> : null; })}
  </g></Layer><Velocimetro x={540} y={1610} v={v} s={.86} /><Vignette o={.5} />{children}</Svg>;
};

/** Pista a lo lejos, vista desde la cabina. u: 0 lejos, 1 cerca. */
export const Pista: React.FC<S & {cam: Cam; u: number}> = ({t, cam, u, children}) => {
  const HZ = 800, z = lerp(.42, 1.5, u), pt = (l: number, k: number): P => [540 + l * (14 + k * 250) * z, HZ + 60 + (k * 620 + 10) * z * .62];
  return <Svg><defs><linearGradient id="pc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120914" /><stop offset=".7" stopColor={C.out} /><stop offset="1" stopColor="#8a4550" /></linearGradient><linearGradient id="pm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b2f3c" /><stop offset=".3" stopColor="#2b1822" /><stop offset="1" stopColor="#0c070b" /></linearGradient><radialGradient id="pl"><stop offset="0" stopColor="#fff1dc" /><stop offset="1" stopColor="#ffcf9e" stopOpacity="0" /></radialGradient></defs>
    <Layer cam={cam} d={7}><rect x={-600} y={-600} width={2300} height={HZ + 600} fill="url(#pc)" />{range(90).map(i => <circle key={i} cx={rnd('px' + i, -200, 1280)} cy={rnd('py' + i, -200, 680)} r={rnd('pr' + i, 1.2, 3.2)} fill={C.warm} opacity={rnd('po' + i, .2, .9)} />)}
      <rect x={-600} y={HZ} width={2300} height={2000} fill="url(#pm)" />{range(60).map(i => { const k = Math.pow(rnd('pk' + i, 0, 1), 1.5), y = HZ + 10 + k * 800, w = 16 + k * 100, x = rnd('pw' + i, -200, 1280); return <path key={i} d={`M${x - w} ${y}q${w / 2} ${-3 - k * 8} ${w} 0t${w} 0`} stroke="#80505d" strokeWidth={1.5 + k * 3} fill="none" opacity={.5} />; })}
      <g transform={`translate(540 ${HZ}) scale(${z}) translate(-540 ${-HZ})`}>
        <path d={`M40 ${HZ + 26}C130 ${HZ - 20} 210 ${HZ - 96} 300 ${HZ - 104}C380 ${HZ - 96} 420 ${HZ - 34} 520 ${HZ - 28}C640 ${HZ - 30} 700 ${HZ - 70} 790 ${HZ - 62}C890 ${HZ - 40} 960 ${HZ + 6} 1050 ${HZ + 26}C1190 ${HZ + 90} 1230 ${HZ + 190} 1120 ${HZ + 300}C1040 ${HZ + 390} 930 ${HZ + 400} 860 ${HZ + 470}C740 ${HZ + 540} 380 ${HZ + 540} 260 ${HZ + 480}C160 ${HZ + 410} 30 ${HZ + 400} -50 ${HZ + 300}C-130 ${HZ + 190} -60 ${HZ + 80} 40 ${HZ + 26}Z`} fill="#24151d" stroke="#8d5a64" strokeWidth={3} />
        <path d={`M300 ${HZ - 104}C340 ${HZ - 60} 330 ${HZ - 20} 380 ${HZ + 20}L200 ${HZ + 30}C240 ${HZ - 20} 260 ${HZ - 70} 300 ${HZ - 104}Z`} fill="#160c12" />{range(26).map(i => <circle key={i} cx={rnd('ca' + i, 90, 1000)} cy={HZ + rnd('cb' + i, 14, 60)} r={3} fill="#ffcf9e" opacity={.4 + .5 * Math.sin(t * 3 + i)} />)}</g>
      <path d={`M${pt(-1, 0)}L${pt(1, 0)}L${pt(1, 1)}L${pt(-1, 1)}Z`} fill="#120a0f" stroke="#c9a08f" strokeWidth={3} />{range(9).map(i => { const a = pt(0, i / 9), b = pt(0, i / 9 + .06); return <path key={i} d={`M${a}L${b}`} stroke="#f3e6dc" strokeWidth={2 + i * 1.6 * z} />; })}
      {range(15).map(i => [-1.12, 1.12].map(l => { const k = Math.pow(i / 14, 1.5), [x, y] = pt(l, k), r = (4 + k * 15) * z, on = .55 + .45 * Math.sin(t * 9 - i * .7); return <g key={i + '.' + l}><circle cx={x} cy={y} r={r * 3.4} fill="url(#pl)" opacity={on * .7} /><circle cx={x} cy={y} r={r * .7} fill="#fff6e8" /></g>; }))}
    </Layer>
    <Layer cam={cam} d={1} blur={3}><path d="M-900 -900H2000V2900H-900ZM70 210C300 150 780 150 1010 210L1060 1450C800 1400 280 1400 20 1450Z" fillRule="evenodd" fill="#1a0e15" /><path d="M70 210C300 150 780 150 1010 210L1060 1450C800 1400 280 1400 20 1450Z" stroke="#6d4555" strokeWidth={7} fill="none" /><path d="M-300 1560C0 1500 1080 1500 1380 1560" stroke={C.teal} strokeWidth={6} opacity={.5} fill="none" />{[230, 850].map(x => <rect key={x} x={x - 90} y={1600} width={180} height={120} rx={12} fill="#0c1f1c" stroke="#3f7a72" strokeWidth={5} />)}<path d="M160 1662h140M800 1640l40 40l60 -30" stroke={C.teal} strokeWidth={6} fill="none" /></Layer>
    <Vignette o={.6} />{children}</Svg>;
};

/** Isla y pista desde arriba; el avión da una vuelta para perder altura. u 0..1 */
export const Vuelta: React.FC<S & {cam: Cam; u: number}> = ({t, cam, u, children}) => {
  const q = (k: number): P => { const c: P = [470, 760], r = 300; if (k < .2) return [lerp(1200, 470, k / .2), 460]; if (k < .75) { const a = -1.5708 - (k - .2) / .55 * 6.2832; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; } const e = (k - .75) / .25; return [lerp(470, 180, Math.sin(e * 1.57)), lerp(460, 1010, 1 - Math.cos(e * 1.57))]; };
  const [x, y] = q(u), [x2, y2] = q(Math.min(1, u + .004)), [x0, y0] = q(Math.max(0, u - .004)), rot = Math.atan2(y2 - y0, x2 - x0) * 57.3 + 90;
  return <Svg><Tactical t={t} seed="vu" /><Layer cam={cam} d={2.4}>
    {[0, 1, 2].map(k => <path key={k} d={sp(range(14).map(i => { const a = i / 14 * 6.2832, r = rnd('is' + i, 330, 470) - k * 80; return [440 + Math.cos(a) * r * 1.25, 1430 + Math.sin(a) * r]; }), true)} fill={['#0e2b27', '#123630', '#17443d'][k]} stroke="#4a9c92" strokeWidth={k ? 2 : 5} />)}</Layer>
    <Layer cam={cam} d={2}><g transform="translate(180 1250) rotate(0)"><rect x={-44} y={-210} width={88} height={460} fill="#07120F" stroke={C.teal} strokeWidth={5} />{range(8).map(i => <path key={i} d={`M0 ${-180 + i * 54}v28`} stroke="#e4fffb" strokeWidth={7} />)}{range(9).map(i => [-60, 60].map(l => <circle key={i + '.' + l} cx={l} cy={-210 + i * 57} r={7} fill="#fff1dc" opacity={.5 + .5 * Math.sin(t * 9 - i)} />))}</g></Layer>
    <Layer cam={cam} d={1}><path d={'M' + range(90).map(i => q(i / 89).join(' ')).join('L')} stroke={C.teal} strokeWidth={4} strokeDasharray="6 18" fill="none" opacity={.5} strokeLinecap="round" /><Glow d={'M' + range(90).map(i => q(i / 89 * u).join(' ')).join('L')} c={C.teal} w={8} /><g transform={`translate(${x} ${y}) rotate(${rot}) scale(${lerp(.5, .32, u)})`}><Planta t={t} /></g></Layer>
    <g transform="translate(960 640)"><rect x={-26} width={52} height={760} rx={26} fill="#07120F" stroke="#3f7a72" strokeWidth={5} /><rect x={-16} y={lerp(12, 560, u)} width={32} height={lerp(736, 188, u)} rx={16} fill={C.teal} />{range(9).map(i => <path key={i} d={`M-52 ${40 + i * 85}h18`} stroke="#8fd8ce" strokeWidth={4} />)}<path d={`M-70 ${lerp(12, 560, u)}l-34 -20v40Z`} fill={C.coral} /></g>
    <Vignette o={.5} />{children}</Svg>;
};

// ---- mapa del Atlántico (longitud, latitud aproximadas) ----
const M = (lo: number, la: number): P => [(lo + 45) * 34, -(la - 42) * 45];
const AM: P[] = [[-100, 62], [-78, 62], [-70, 61], [-65, 59.5], [-60, 55.5], [-56, 52.5], [-59, 50.2], [-66, 50], [-65, 48.5], [-64.5, 47], [-61, 45.7], [-63.5, 44.6], [-66, 43.5], [-67, 44.8], [-70.2, 43.6], [-70.8, 42], [-70, 41.7], [-74, 40.5], [-75.5, 38], [-75.6, 35.3], [-79, 33.3], [-81.3, 31], [-80.2, 26], [-82, 28], [-84, 30], [-100, 28]], NF: P[] = [[-59.3, 47.7], [-55.8, 46.9], [-53, 46.7], [-53, 48.3], [-55.5, 50.8], [-57, 51.2]], EU: P[] = [[5, 28], [-10, 29], [-9.8, 31.5], [-6, 34], [-5.6, 36], [-8.9, 37], [-9.4, 38.8], [-8.8, 43.2], [-1.8, 43.4], [-1.3, 46], [-4.7, 48.4], [-1.5, 48.7], [2, 51], [8, 54], [8, 58]], GB: P[] = [[-5.6, 50.1], [1.3, 51.2], [1.6, 52.7], [-1.5, 55], [-2, 57.6], [-5, 58.6], [-5.6, 56], [-3, 54.5], [-5, 52]], IR: P[] = [[-10, 51.7], [-6.2, 52.2], [-6, 54.5], [-8, 55.2], [-10, 54]];
const AZ: [number, number, number][] = [[-27.2, 38.72, .32], [-25.45, 37.8, .5], [-28.3, 38.47, .34], [-28.05, 38.64, .3], [-28.7, 38.58, .2], [-28, 39.05, .14], [-31.2, 39.45, .15], [-25.1, 36.97, .15]];
const RUTA: P[] = ([[-79.6, 43.7], [-66, 45.4], [-52, 45.3], [-40, 43.8], [-31, 41.4], [-27, 40], [-26, 39.35]] as P[]).map(p => M(...p));
/** u: avance sobre la ruta; pl: planeo final; z: acercamiento a las islas. */
export const Mapa: React.FC<S & {u: number; pl: number; z: number}> = ({t, u, pl, z, children}) => {
  const pts = range(121).map(i => { const f = i / 120 * (RUTA.length - 1), k = Math.min(RUTA.length - 2, Math.floor(f)), e = f - k, g = (j: number) => RUTA[clamp(j, 0, RUTA.length - 1)], [a, b, c, d] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return [0, 1].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * e + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * e * e + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * e * e * e)) as P; });
  const fin = M(-27.09, 38.76), ini = RUTA[RUTA.length - 1], n = Math.floor(u * 120), av: P = pl > 0 ? [lerp(ini[0], fin[0], pl), lerp(ini[1], fin[1], pl)] : pts[n], pv = pl > 0 ? ini : pts[Math.max(0, n - 3)], rot = Math.atan2(av[1] - pv[1], av[0] - pv[0]) * 57.3 + 90;
  const s = Math.exp(lerp(Math.log(.95), Math.log(11), z)), foc: P = [lerp(av[0], (ini[0] + fin[0]) / 2, ease(z * 1.4)), lerp(av[1], (ini[1] + fin[1]) / 2, ease(z * 1.4))], k = 1 / s, tierra = (p: P[]) => sp(p.map(q => M(...q)), true, 1 / 9);
  return <Svg><Tactical t={t} seed="ma" /><g transform={`translate(540 960) rotate(${lerp(-5, 0, z)}) scale(${s}) translate(${-foc[0]} ${-foc[1]})`}>
    {[AM, NF, EU, GB, IR].map((p, i) => <g key={i}><path d={tierra(p)} fill="#17332e" stroke={C.teal} strokeWidth={9 * k} opacity={.25} /><path d={tierra(p)} fill="#17332e" stroke="#7fd8cc" strokeWidth={3.5 * k} /></g>)}
    {AZ.map(([lo, la, r], i) => { const [x, y] = M(lo, la); return <path key={i} d={sp(range(9).map(j => { const a = j / 9 * 6.28; return [x + Math.cos(a) * r * 34 * rnd('az' + i + j, .8, 1.15), y + Math.sin(a) * r * 17 * rnd('ay' + i + j, .8, 1.2)] as P; }), true)} fill="#2c5f56" stroke="#7fd8cc" strokeWidth={3 * k} />; })}
    <path d={'M' + pts.map(p => p.join(' ')).join('L')} stroke="#8fd8ce" strokeWidth={3 * k} strokeDasharray={`${5 * k} ${14 * k}`} fill="none" opacity={.5} />
    <path d={'M' + pts.slice(0, n + 1).map(p => p.join(' ')).join('L')} stroke="#f3e6dc" strokeWidth={6 * k} fill="none" strokeLinecap="round" />
    {z > .3 && <g opacity={clamp((z - .3) * 3)}><circle cx={ini[0]} cy={ini[1]} r={16 * k} fill="none" stroke={C.coral} strokeWidth={6 * k} /><path d={`M${ini}L${av}`} stroke={C.coral} strokeWidth={9 * k} strokeLinecap="round" /><path d={`M${ini}L${fin}`} stroke={C.coral} strokeWidth={4 * k} strokeDasharray={`${8 * k} ${16 * k}`} opacity={.6} /><circle cx={fin[0]} cy={fin[1]} r={(26 + Math.sin(t * 6) * 6) * k} fill="none" stroke={C.teal} strokeWidth={6 * k} /></g>}
    <g transform={`translate(${av}) rotate(${rot}) scale(${.26 * k})`}><path d="M0 -330C26 -316 34 -270 34 -220V-92L372 92L376 126L34 58V170L142 296V322L0 306L-142 322V296L-34 170V58L-376 126L-372 92L-34 -92V-220C-34 -270 -26 -316 0 -330Z" fill="#f3e6dc" stroke="#071613" strokeWidth={16} /></g>
  </g><Vignette o={.55} />{children}</Svg>;
};

/** Amanecer: el avión toca la pista. y: altura sobre el suelo; vx: recorrido del suelo; humo: segundos desde el toque. */
export const Aterriza: React.FC<S & {cam: Cam; alto: number; rot: number; vx: number; humo: number; autos?: number}> = ({t, cam, alto, rot, vx, humo, autos = 0, children}) => { const S0 = 1240; return <Svg>
  <defs><linearGradient id="ac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1630" /><stop offset=".5" stopColor="#7d3f52" /><stop offset=".8" stopColor="#e08a6c" /><stop offset="1" stopColor="#f6c795" /></linearGradient><radialGradient id="as"><stop offset="0" stopColor="#fff0d2" /><stop offset=".25" stopColor="#ffd9a0" stopOpacity=".8" /><stop offset="1" stopColor="#ffb98a" stopOpacity="0" /></radialGradient><linearGradient id="ap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a303a" /><stop offset="1" stopColor="#1c1017" /></linearGradient></defs>
  <Layer cam={cam} d={14}><rect x={-1200} y={-1400} width={3500} height={2560} fill="url(#ac)" /><circle cx={300} cy={1110} r={420} fill="url(#as)" />{range(8).map(i => <path key={i} d={`M${rnd('nu' + i, -700, 1200)} ${240 + i * 96}q160 ${-30 - i * 2} 380 0t360 -8`} stroke={i % 2 ? '#f2a585' : '#a75a63'} strokeWidth={13 - i} fill="none" strokeLinecap="round" opacity={.5} />)}<rect x={-1200} y={1120} width={3500} height={1700} fill="#6d3a49" />{range(40).map(i => { const y = 1126 + Math.pow(i / 40, 1.5) * 200; return <path key={i} d={`M${300 + rnd('so' + i, -1, 1) * (30 + i * 5) - 40} ${y}h${rnd('sw' + i, 40, 120)}`} stroke="#ffd9a8" strokeWidth={3} opacity={.6} strokeLinecap="round" />; })}</Layer>
  <Layer cam={cam} d={6}><path d="M-1500 1176C-1100 1100 -900 1010 -640 1000C-300 1010 -260 1130 60 1140C340 1140 480 1040 720 990C980 960 1200 1090 1500 1120C1900 1130 2300 1080 2700 1176V1400H-1500Z" fill="#4c2835" stroke="#c57a70" strokeWidth={4} /><path d="M720 990C760 1050 740 1110 860 1176H480C560 1120 640 1050 720 990Z" fill="#341a25" opacity={.7} /></Layer>
  <Layer cam={cam} d={1}>
    <rect x={-5200} y={S0 - 46} width={11600} height={60} fill="#5a3a38" /><rect x={-5200} y={S0} width={11600} height={4600} fill="url(#ap)" /><path d={`M-5200 ${S0}H6400`} stroke="#f2b08c" strokeWidth={5} opacity={.7} />
    {range(50).map(i => { const x = ((i * 230 + vx) % 11500) - 5100; return <g key={i}><path d={`M${x} ${S0 + 250}h130l-26 34h-130Z`} fill="#f3e6dc" opacity={.85} /><circle cx={x} cy={S0 - 4} r={22} fill="#fff1dc" opacity={.3} /><circle cx={x} cy={S0 - 4} r={8} fill="#fff6e8" /></g>; })}
    <path d={`M-5200 ${S0 + 620}H6400`} stroke="#f3e6dc" strokeWidth={14} opacity={.7} /><path d={`M-5200 ${S0 + 720}C-3000 ${S0 + 690} 2000 ${S0 + 740} 6400 ${S0 + 710}V${S0 + 4600}H-5200Z`} fill="#3d2a30" /><path d={`M-5200 ${S0 + 720}C-3000 ${S0 + 690} 2000 ${S0 + 740} 6400 ${S0 + 710}`} stroke="#7d5650" strokeWidth={10} fill="none" />
    {range(120).map(i => <path key={i} d={`M${rnd('ga' + i, -2600, 3700)} ${S0 + 760 + rnd('gb' + i, 0, 520)}q14 -46 30 -54m-30 54q-10 -40 -26 -44`} stroke={i % 2 ? '#6d4a48' : '#2a1a21'} strokeWidth={9} fill="none" strokeLinecap="round" />)}
    {(() => { const o = (k: number) => sp(range(24).map(i => [-5200 + i * 500, S0 + 1480 + k + rnd('co' + i, -120, 120) + Math.sin(t * 1.5 + i) * 14] as P)); return <><path d={o(0) + `V${S0 + 5000}H-5200Z`} fill="#6b4640" /><path d={o(110) + `V${S0 + 5000}H-5200Z`} fill="#4a2838" /><path d={o(110)} stroke="#f6d9c4" strokeWidth={26} fill="none" opacity={.85} /><path d={o(230)} stroke="#c57a70" strokeWidth={14} fill="none" opacity={.6} /></>; })()}
    {range(90).map(i => { const y = S0 + 1900 + rnd('oa' + i, 0, 2400), x = rnd('ob' + i, -2800, 3900) + Math.sin(t + i) * 30, w = rnd('oc' + i, 80, 260); return <path key={i} d={`M${x} ${y}q${w / 2} -34 ${w} 0t${w} 0`} stroke={i % 3 ? '#8d5564' : '#f0b08c'} strokeWidth={15} fill="none" opacity={.6} strokeLinecap="round" />; })}
    {autos > 0 && [[1300, 0], [1720, 1], [2140, 2]].map(([x, k]) => <g key={k} transform={`translate(${x + (1 - ease(autos)) * 2600} ${S0 + 20})`}><Shape d="M-130 -20V-104C-126 -132 -96 -140 -66 -140H-30V-120H130V-20Z" p={{fill: '#a63e40', shade: '#6b252b', hi: '#ffb39c', line: '#22121a'}} dx={0} dy={18} sw={5}><path d="M-112 -112H-60V-74H-120Z" fill="#2a1620" /><path d="M-130 -54H130" stroke="#f3e6dc" strokeWidth={9} /></Shape>{[-80, 84].map(w => <circle key={w} cx={w} cy={-16} r={22} fill="#1a1116" stroke="#8f8890" strokeWidth={6} />)}<circle cx={-48} cy={-152} r={64} fill={C.coral} opacity={.35 * (.5 + .5 * Math.sin(t * 14 + k * 2))} /><circle cx={-48} cy={-150} r={13} fill="#ffd0c4" /></g>)}
    {humo > 0 && range(34).map(i => { const c = humo * .8 - i * .03, x = 640 + c * 620 + rnd('gx' + i, -90, 150); return c > 0 && c < 1.4 ? <circle key={i} cx={x} cy={S0 - 6 - c * 90 - rnd('gy' + i, 0, 40)} r={26 + c * 120} fill={i % 3 ? '#d9b3a6' : '#a98389'} opacity={Math.max(0, .42 * (1 - c / 1.4))} /> : null; })}
    <ellipse cx={560} cy={S0 + 26} rx={lerp(480, 300, clamp(alto / 500))} ry={20} fill="#12080d" opacity={lerp(.6, .1, clamp(alto / 500))} />
    <g transform={`translate(560 ${S0 - 190 - alto}) rotate(${rot})`}><Jet t={t} tren={1} luz={.8} /></g>
  </Layer><Vignette o={.5} />{children}</Svg>; };

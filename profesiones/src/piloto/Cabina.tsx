import React from 'react';
import {C, Cam, P, Layer, PAL, Shape, Svg, Vignette, blinkAt, ease, lerp, range, rnd} from '../kit';
import {CAPITAN, COPILOTO, Piloto} from '../Persona';

const Perilla: React.FC<{x: number; y: number; on?: string}> = ({x, y, on}) => <g><rect x={x - 20} y={y - 20} width={40} height={40} rx={6} fill="#1c1117" stroke="#0f070b" strokeWidth={3} /><path d={`M${x} ${y + 6}v-20`} stroke="#a9969f" strokeWidth={8} strokeLinecap="round" />{on && <><circle cx={x} cy={y + 32} r={16} fill={on} opacity={.25} /><rect x={x - 12} y={y + 28} width={24} height={7} rx={2} fill={on} /></>}</g>;

/** Plano de cabina: la cámara está sobre el tablero y mira a los dos pilotos. */
export const Cabina: React.FC<{t: number; cam?: Cam; bocaCap?: number; bocaCop?: number; luz?: number; alba?: number; cejas?: [number, number]; ojos?: [P, P]; label?: React.ReactNode; feliz?: number; alarma?: number}> =
  ({t, cam, bocaCap = 0, bocaCop = 0, luz = 1, alba = 0, cejas = [.25, 1], ojos = [[-4, 6], [11, 1]], label, feliz = 0, alarma = 1}) => {
  const c = cam ?? {z: lerp(0, .14, ease(t / 5)), x: Math.sin(t * .5) * 14, y: Math.cos(t * .6) * 8, r: Math.sin(t * .7) * .8}, al = (.55 + .45 * Math.sin(t * 7)) * alarma;
  return <Svg>
    <defs>
      <linearGradient id="noche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d1230" /><stop offset="1" stopColor="#5b2c42" /></linearGradient>
      <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b0d14" /><stop offset=".5" stopColor="#4a2937" /><stop offset="1" stopColor={C.out} /></linearGradient>
      <radialGradient id="tab" cx=".5" cy="1" r=".9"><stop offset="0" stopColor={C.teal} stopOpacity=".5" /><stop offset="1" stopColor={C.teal} stopOpacity="0" /></radialGradient>
      <radialGradient id="ala"><stop offset="0" stopColor={C.coral} stopOpacity=".6" /><stop offset="1" stopColor={C.coral} stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill={C.out} />
    {/* fondo: mamparo, puerta y ventanillas */}
    <Layer cam={c} d={2.6}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#pared)" />
      <Shape d="M392 470C392 440 410 430 440 430H640C670 430 688 440 688 470V1700H392Z" p={PAL.panel} dx={22}><path d="M424 470H656V900H424ZM424 940H656V1500H424Z" fill="none" stroke="#1a0f15" strokeWidth={5} /><circle cx={540} cy={600} r={16} fill="#170d13" stroke="#7c6370" strokeWidth={4} /></Shape>
      {[-1, 1].map(s => <g key={s} transform={`translate(540 0) scale(${s} 1)`}>
        <path d="M330 470L700 380V960L352 900Z" fill="#1b0f16" /><path d="M356 502L700 424V914L374 872Z" fill="url(#noche)" />
        <path d="M356 502L700 424V914L374 872Z" fill="#e58a6a" opacity={alba * .8} />
        {range(16).map(i => <circle key={i} cx={rnd('es' + s + i, 370, 640)} cy={rnd('ey' + s + i, 510, 800)} r={rnd('er' + i, 1.5, 3.6)} fill="#f3e6dc" opacity={.5 + .4 * Math.sin(t * 2 + i)} />)}
        <path d="M356 502L700 424M374 872L700 914M356 502L374 872" stroke="#8a6b79" strokeWidth={4} fill="none" /></g>)}
      {range(5).map(i => <g key={i}><path d={`M392 ${980 + i * 130}H-200M688 ${980 + i * 130}H1280`} stroke="#26131c" strokeWidth={5} /><path d={`M392 ${986 + i * 130}H-200M688 ${986 + i * 130}H1280`} stroke="#6b4354" strokeWidth={2} opacity={.6} /></g>)}
    </Layer>
    <Layer cam={c} d={1.35}><g transform="translate(262 842) scale(.84)"><Piloto look={COPILOTO} t={t + .8} boca={bocaCop} ceja={cejas[1]} feliz={feliz} tilt={5 + Math.sin(t * .9) * 1.4} mira={ojos[1]} blink={blinkAt(t, [2.1, 4.4])} tiras={3} /></g></Layer>
    <Layer cam={c} d={1}><g transform="translate(716 868) scale(1.12)"><Piloto look={CAPITAN} t={t} boca={bocaCap} ceja={cejas[0]} feliz={feliz} tilt={-3 + Math.sin(t * .8) * 1.2} mira={ojos[0]} blink={blinkAt(t, [1.4, 3.7])} /></g></Layer>
    {/* panel del techo */}
    <Layer cam={c} d={.8}>
      <Shape d="M150 -200H930L850 350C700 392 380 392 230 350Z" p={PAL.panel} dx={20} dy={12} sw={6}>
        {[0, 1, 2, 3].map(r => range(9).map(i => { const w = 62 - (3 - r) * -4, x = 540 + (i - 4) * (w + 8), y = 44 + r * 84; return (i === 4) ? null : <Perilla key={r + '.' + i} x={x} y={y} on={r === 3 && (i === 3 || i === 5) ? (alarma ? C.coral : undefined) : rnd('p' + r + i, 0, 1) > .55 && rnd('q' + r + i, .05, .95) < luz ? C.teal : undefined} />; }))}
        <path d="M540 -100V380" stroke="#170d13" strokeWidth={8} /></Shape>
      <g opacity={al}><ellipse cx={540} cy={330} rx={260} ry={110} fill="url(#ala)" /></g>
    </Layer>
    <rect y={900} width={1080} height={1020} fill="url(#tab)" opacity={luz} />
    <rect width={1080} height={1920} fill="#0d060b" opacity={(1 - luz) * .58} /><rect width={1080} height={1920} fill="#e58a6a" opacity={alba * .1} />
    {/* visera del tablero, bien cerca de cámara */}
    <Layer cam={c} d={.7} blur={2}>
      <path d="M-300 1690C0 1560 300 1536 540 1536C780 1536 1080 1560 1380 1690V2400H-300Z" fill="#140a0f" /><path d="M-300 1690C0 1560 300 1536 540 1536C780 1536 1080 1560 1380 1690" stroke={C.teal} strokeWidth={5} opacity={.15 + .65 * luz} fill="none" />
      <path d="M-300 1712C0 1582 300 1558 540 1558C780 1558 1080 1582 1380 1712" stroke="#5a3b49" strokeWidth={10} opacity={.6} fill="none" />
      {[250, 830].map(x => <g key={x} opacity={.35 + .65 * al}><circle cx={x} cy={1650} r={130} fill="url(#ala)" /><rect x={x - 54} y={1622} width={108} height={52} rx={10} fill={C.coral} stroke="#3a0f0e" strokeWidth={5} /></g>)}
    </Layer>
    <Vignette o={.7} />
    {label}
  </Svg>;
};

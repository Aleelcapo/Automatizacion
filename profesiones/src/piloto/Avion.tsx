import React from 'react';
import {C, Cam, Glow, Layer, PAL, Shape, Svg, Vignette, ease, lerp, range, rnd, sp, P} from '../kit';

export const FUS = 'M-470 26C-462 -14 -420 -44 -360 -58C-250 -70 200 -70 330 -58C400 -52 470 -30 520 -16C526 -8 520 4 506 8C420 30 330 52 240 60C40 72 -300 74 -380 66C-430 60 -466 48 -470 26Z';
/** Avión de pasajeros de costado, volando hacia la izquierda. Origen en el centro del fuselaje. */
export const Jet: React.FC<{t: number; luz?: number; dentro?: boolean; tren?: number}> = ({t, luz = .25, dentro, tren = 0}) => {
  const p = dentro ? {fill: '#2f5750', shade: '#16302c', hi: '#a5efe4', line: '#071613'} : {fill: '#a898a2', shade: '#5a4654', hi: '#ffe9dc', line: '#22121a'}, w = dentro ? {fill: '#274a44', shade: '#122823', hi: '#7fd8cc', line: '#071613'} : {fill: '#8b7a87', shade: '#4a3745', hi: '#f0d9d2', line: '#22121a'};
  const motor = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Shape d="M-96 -34C-60 -44 30 -42 74 -22L104 -6V12L70 26C20 42 -60 44 -96 34C-106 14 -106 -14 -96 -34Z" p={w} dx={0} dy={18} sw={4}><path d="M-78 -44V44M34 -44V44" stroke="#33222c" strokeWidth={3} /></Shape>
    <ellipse cx={-97} cy={0} rx={11} ry={35} fill="#12090e" stroke="#c9b6bd" strokeWidth={4} /></g>;
  return <g>
    {dentro && <><Glow d={FUS} c={C.teal} w={5} /><Glow d="M388 -46L468 -250C474 -262 520 -264 534 -254L520 -18" c={C.teal} w={5} /></>}
    {tren > 0 && <g transform={`translate(0 ${lerp(-70, 0, tren)})`}>{[[-352, 40], [60, 60], [96, 60]].map(([x, y], i) => <g key={i}><path d={`M${x} ${y}V${i ? 176 : 170}`} stroke="#22121a" strokeWidth={15} /><path d={`M${x} ${y}V${i ? 176 : 170}`} stroke="#8f8890" strokeWidth={7} /><circle cx={x} cy={184} r={i ? 27 : 21} fill="#1a1116" stroke="#0b0709" strokeWidth={4} /><circle cx={x} cy={184} r={9} fill="#8f8890" /></g>)}</g>}
    {/* ala y motor del lado lejano */}
    <Shape d="M-60 -40L120 -196L168 -200L112 -36Z" p={{...w, fill: dentro ? '#1b3833' : '#5e4b58'}} sw={3.5} />
    <Shape d="M388 -46L468 -250C474 -262 520 -264 534 -254L520 -18Z" p={dentro ? w : {fill: '#7d2f3d', shade: '#4d1c28', hi: '#ffb9a6', line: '#22121a'}} dx={-18} dy={0} sw={4}><path d="M380 -120L560 -150M380 -90L560 -116" stroke={dentro ? '#5faea3' : '#d9a49a'} strokeWidth={7} opacity={.7} /></Shape>
    <Shape d={FUS} p={p} dx={0} dy={34} hx={0} hy={9} sw={4}>
      <path d="M-480 40C-300 58 200 58 520 0V90H-480Z" fill={dentro ? '#0d2420' : '#5a2a3a'} opacity={.55} /><path d="M-470 14C-200 22 250 22 520 -10" stroke={dentro ? C.teal : '#7d2f3d'} strokeWidth={dentro ? 4 : 8} fill="none" />
      {range(46).map(i => { const x = -322 + i * 15.2; return x > 380 ? null : <rect key={i} x={x} y={-22} width={7.5} height={12} rx={3.5} fill={rnd('v' + i, 0, 1) < luz ? '#e9b98a' : '#1b0f16'} />; })}
      {[-352, -120, 200].map(x => <rect key={x} x={x} y={-32} width={20} height={48} rx={6} fill="none" stroke="#33222c" strokeWidth={2.5} />)}
      {[-250, 20, 260].map(x => <path key={x} d={`M${x} -80V80`} stroke="#4a3745" strokeWidth={1.8} opacity={.7} />)}
      <path d="M-440 -14L-412 -36L-378 -40L-384 -16Z" fill="#160c12" stroke="#33222c" strokeWidth={3} /><path d="M-432 -14L-408 -32" stroke={C.teal} strokeWidth={3} opacity={.8} />
    </Shape>
    <Shape d="M392 -14L520 34L566 36L512 -10Z" p={w} dx={0} dy={8} sw={3.5} />
    {motor(-42, 118, 1)}
    <path d="M-40 84L10 60L60 84L20 92Z" fill="#4a3745" stroke="#22121a" strokeWidth={3} />
    {/* ala cercana, hacia cámara */}
    <Shape d="M-110 34C-60 24 60 24 120 38L352 226C366 238 352 248 330 244L286 236L20 88C-40 70 -90 54 -110 34Z" p={w} dx={0} dy={12} hx={0} hy={6} sw={4}><path d="M10 48L318 238M60 40L336 230" stroke="#33222c" strokeWidth={2.5} /></Shape>
    <path d="M326 244L362 206L356 240Z" fill="#7d2f3d" stroke="#22121a" strokeWidth={3} />
    <g opacity={Math.pow(Math.max(0, Math.sin(t * 5)), 4) * .9 + .1}><circle cx={350} cy={236} r={34} fill={C.coral} opacity={.3} /><circle cx={350} cy={236} r={8} fill="#ffd0c4" /></g>
  </g>;
};

const Nube: React.FC<{x: number; y: number; s: number; id: string; c: [string, string, string]}> = ({x, y, s, id, c}) => {
  const b = range(9).map(i => ({x: (i - 4) * 74, r: (1 - Math.abs(i - 4) / 5.4) * 92 * rnd(id + i, .75, 1.15) + 18}));
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{c.map((f, k) => <g key={k} fill={f}><rect x={-330} y={-34 + k * 0} width={660} height={34} rx={17} opacity={k ? 0 : 1} />{b.map((q, i) => k && (i < 2 || i > 6) ? null : <circle key={i} cx={q.x - k * 9} cy={-q.r * .55 - k * 11} r={q.r * (1 - k * .2)} />)}</g>)}</g>;
};

/** Plano exterior: el avión planea de noche sobre el océano. */
export const Avion: React.FC<{t: number; cam?: Cam; av?: {x?: number; y?: number; rot?: number; esc?: number}; foco?: [number, number, number]; extra?: React.ReactNode; label?: React.ReactNode; silueta?: number}> = ({t, cam, av: {x: ax = 0, y: ay = 0, rot = 0, esc = 1} = {}, foco = [540, 960, 1], extra, label, silueta = 0}) => {
  const c = cam ?? {z: lerp(-.1, .12, ease(t / 6)), x: lerp(-60, 50, t / 6), y: lerp(-40, 30, ease(t / 6)), r: lerp(-2.5, 1, ease(t / 6))}, HZ = 1240;
  const pasa = (v: number, i: number, a: number) => ((rnd('nx' + a + i, 0, 1800) + t * v) % 1900) - 400;
  return <Svg>
    <defs>
      <linearGradient id="cie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140a14" /><stop offset=".55" stopColor={C.out} /><stop offset="1" stopColor="#7a3b48" /></linearGradient>
      <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#64323f" /><stop offset=".22" stopColor="#33202c" /><stop offset="1" stopColor="#0e080d" /></linearGradient>
      <radialGradient id="hal"><stop offset="0" stopColor="#ffdcc4" stopOpacity=".55" /><stop offset="1" stopColor="#ffdcc4" stopOpacity="0" /></radialGradient>
    </defs>
    <g transform={`translate(540 960) scale(${foco[2]}) translate(${-foco[0]} ${-foco[1]})`}>
    <Layer cam={c} d={9}>
      <rect x={-500} y={-500} width={2080} height={HZ + 500} fill="url(#cie)" />
      {range(120).map(i => <circle key={i} cx={rnd('sx' + i, -200, 1280)} cy={rnd('sy' + i, -200, 1000)} r={rnd('sr' + i, 1.2, 3.4)} fill={C.warm} opacity={rnd('so' + i, .25, .9) * (.75 + .25 * Math.sin(t * 2.4 + i))} />)}
      <circle cx={792} cy={420} r={330} fill="url(#hal)" /><circle cx={792} cy={420} r={104} fill="#f0d3bd" />
      <path d="M792 316A104 104 0 0 1 792 524A132 132 0 0 0 792 316Z" fill="#c99f8f" opacity={.7} />{([[-40, -20, 22], [10, 40, 15], [-20, 50, 9], [20, -46, 12]] as number[][]).map(([x, y, r], i) => <circle key={i} cx={792 + x} cy={420 + y} r={r} fill="#d5b09d" />)}
      <rect x={-500} y={HZ} width={2080} height={1200} fill="url(#mar)" />
      {/* reflejo de la luna */}
      {range(70).map(i => { const u = Math.pow(i / 70, 1.4), y = HZ + 6 + u * 640, w = (30 + u * 150) * rnd('rw' + i, .3, 1.1), x = 792 + rnd('rx' + i, -1, 1) * (16 + u * 90) + Math.sin(t * 2 + i) * 7; return <path key={i} d={`M${x - w} ${y}q${w} ${-3 - u * 7} ${w * 2} 0`} stroke="#f0c3aa" strokeWidth={2 + u * 6} strokeLinecap="round" opacity={.65 - u * .4} fill="none" />; })}
      {range(70).map(i => { const u = Math.pow(rnd('ou' + i, 0, 1), 1.5), y = HZ + 8 + u * 640, w = 18 + u * 90, x = rnd('ox' + i, -200, 1280); return <path key={i} d={`M${x - w + Math.sin(t + i) * 5} ${y}q${w / 2} ${-3 - u * 8} ${w} 0t${w} 0`} stroke={i % 3 ? '#80505d' : '#1a0f16'} strokeWidth={1.5 + u * 3} fill="none" opacity={.6} />; })}
    </Layer>
    <Layer cam={c} d={4}>{range(6).map(i => <Nube key={i} id={'f' + i} x={pasa(26, i, 1)} y={HZ - 20 + i * 14} s={rnd('fs' + i, .35, .7)} c={['#4e2a38', '#6d3c49', '#8d5159']} />)}</Layer>
    <Layer cam={c} d={2}>{range(4).map(i => <Nube key={i} id={'m' + i} x={pasa(120, i, 2)} y={1430 + i * 70} s={rnd('ms' + i, .8, 1.15)} c={['#2b1822', '#42242f', '#5d343f']} />)}</Layer>
    <Layer cam={c} d={1}>
      <g transform={`translate(${530 + ax} ${850 + ay + Math.sin(t * .9) * 10}) rotate(${-4 + rot + Math.sin(t * .7) * .8}) scale(${esc})`}>
        {range(9).map(i => { const y = -90 + i * 26, x = 420 + ((t * 700 + rnd('w' + i, 0, 900)) % 900); return <path key={i} d={`M${x - 700} ${y}h${rnd('wl' + i, 60, 200)}`} stroke="#f3e6dc" strokeWidth={2.4} opacity={.16} strokeLinecap="round" />; })}
        {extra}<g style={silueta ? {filter: `brightness(${1 - silueta * .75})`} : undefined}><Jet t={t} /></g></g>
    </Layer>
    <Layer cam={c} d={.55} blur={9}><g opacity={.8}><Nube id="c1" x={pasa(520, 1, 3) - 100} y={1840} s={1.7} c={['#1b0e15', '#2a1620', '#3a202b']} /><Nube id="c2" x={1050} y={1990} s={1.8} c={['#1b0e15', '#2a1620', '#3a202b']} /></g></Layer>
    </g>
    <Vignette o={.6} />{label}
  </Svg>;
};

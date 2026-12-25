import React from 'react';
import {H, P, Rain, Svg, Vignette, W, clamp, ease, lerp, range, rnd, sp} from './kit';
import {Boot} from './Boot';

/** Altura de la bota delantera: tira, se despega, se hunde otra vez. */
const lift = (t: number) => { const strain = ease(t / 1.1) * 26 + Math.sin(t * 40) * 2.2 * clamp(t * 2) * clamp((1.5 - t) * 3), up = ease((t - 1.15) / .55) * 190, down = ease((t - 2.35) / .6); return (strain + up) * (1 - down) - ease((t - 2.5) / .4) * 26 * 0; };
const Ripples: React.FC<{x: number; y: number; t: number; w: number; o?: number}> = ({x, y, t, w, o = 1}) => <g>{range(4).map(i => { const c = (t * .55 + i / 4) % 1; return <ellipse key={i} cx={x} cy={y} rx={w * (.52 + c * .62)} ry={w * (.52 + c * .62) * .17} fill="none" stroke={i % 2 ? '#cbbf9c' : '#33291a'} strokeWidth={lerp(6, 2, c)} opacity={(1 - c) * .65 * o} />; })}</g>;

export const S01: React.FC<{t: number}> = ({t: real}) => {
  const t = real * 1.25; // ajustado a la primera frase
  const h = lift(t), rot = h * .035, z = 1.04 + t * .022, F = {x: 96, y: 262, s: .86}, WL = 1398, BL = 1176; // líneas de agua
  const splash = t - 2.85, pop = t - 1.32;
  const sole = F.y + 1456 * F.s - h;
  return <Svg>
    <defs>
      <linearGradient id="w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7d5f" /><stop offset=".3" stopColor="#6d5f44" /><stop offset="1" stopColor="#352b1b" /></linearGradient>
      <linearGradient id="gw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b170e" stopOpacity="0" /><stop offset="1" stopColor="#1b170e" stopOpacity=".6" /></linearGradient>
      <clipPath id="c1b"><path d={`M-200 -900H1400V${BL}C1000 ${BL + 34} 500 ${BL + 34} -200 ${BL}Z`} /></clipPath>
      <clipPath id="c1f"><path d={`M-200 -900H1400V${WL}C1000 ${WL + 40} 300 ${WL + 40} -200 ${WL}Z`} /></clipPath>
    </defs>
    <g transform={`translate(540 1150) scale(${z}) translate(-540 ${-1150 - t * 5 + ease((t - 3.45) / 1.3) * 760})`}>
      {/* pared de tablas */}
      <rect x={-80} y={-900} width={1240} height={2000} fill="#4a3a28" />
      {range(16).map(i => i - 7).map(i => <g key={i}><path d={`M-80 ${-60 + i * 122}H1160V${54 + i * 122}H-80Z`} fill={['#55432e', '#604b34', '#4e3d2a'][(i + 9) % 3]} stroke="#271c10" strokeWidth={7} /><path d={`M-80 ${-50 + i * 122}H1160`} stroke="#8f7350" strokeWidth={4} opacity={.5} />
        {range(7).map(j => { const x = rnd('w1' + i + j, -60, 1000); return <path key={j} d={`M${x} ${-30 + i * 122 + rnd('v' + i + j, 0, 66)}q70 ${rnd('u' + i + j, -8, 8)} 150 0`} stroke="#33271a" strokeWidth={4} fill="none" opacity={.6} />; })}</g>)}
      {[70, 930].map((x, i) => <g key={x}><path d={`M${x} -900h88V1110h-88Z`} fill={i ? '#5b4831' : '#6d573a'} stroke="#271c10" strokeWidth={7} /><path d={`M${x + 12} -900V1110`} stroke="#a0825a" strokeWidth={5} opacity={.6} /></g>)}
      {range(12).map(i => { const x = rnd('dr' + i, -20, 1080), l = rnd('dl' + i, 120, 620), s = rnd('ds' + i, 14, 40); return <path key={i} d={`M${x - s} -900C${x - s * .5} ${l * .7} ${x - s * .4} ${l} ${x} ${l}C${x + s * .5} ${l} ${x + s * .4} ${l * .6} ${x + s} -900Z`} fill="#3b2d1c" opacity={.8} />; })}
      {/* hilos de agua por la pared */}
      {range(9).map(i => { const x = rnd('tr' + i, 0, 1080), y = ((t * 420 * rnd('ts' + i, .7, 1.2) + rnd('ty' + i, 0, 1300)) % 1300) - 200; return <path key={i} d={`M${x} ${y}q6 60 0 130`} stroke="#c6cbb9" strokeWidth={4} fill="none" strokeLinecap="round" opacity={.4} />; })}
      <path d="M-80 500H1160V1110H-80Z" fill="url(#gw1)" />
      {/* agua */}
      <path d={`${sp(range(12).map(i => [-80 + i * 115, 1062 + Math.sin(t * 2 + i * 1.3) * 5] as P))}V2100H-80Z`} fill="url(#w1)" /><path d={sp(range(12).map(i => [-80 + i * 115, 1066 + Math.sin(t * 2 + i * 1.3) * 5] as P))} stroke="#bdb08c" strokeWidth={5} fill="none" opacity={.8} />
      {/* bota trasera, clavada */}
      <Ripples x={760} y={BL + 8} t={t + .3} w={440} o={.7} />
      <g clipPath="url(#c1b)"><g transform={`translate(${372 + Math.sin(t * 1.4) * 3} 196) scale(.72)`}><Boot seed="bk" dark={.36} /></g></g>
      <path d={`M470 ${BL + 14}C620 ${BL + 40} 920 ${BL + 40} 1086 ${BL + 14}C1040 ${BL + 54} 560 ${BL + 60} 470 ${BL + 14}Z`} fill="#2b2316" opacity={.6} />
      {range(26).map(i => { const y = 1100 + Math.pow(rnd('ay' + i, 0, 1), 1.3) * 880, k = (y - 1000) / 900, x = rnd('ax' + i, -60, 1100), w = 60 + k * 170; return <path key={i} d={`M${x + Math.sin(t * 1.4 + i) * 16} ${y}q${w / 2} ${-6 - 10 * k} ${w} 0t${w} 0`} stroke={i % 3 ? '#a89a77' : '#2a2114'} strokeWidth={3 + k * 4} fill="none" strokeLinecap="round" opacity={.5} />; })}
      {/* bota delantera, que intenta salir */}
      <Ripples x={594} y={WL + 14} t={t} w={560 + h * .3} />
      <path d={`M150 ${WL + 20}C320 ${WL - 22} 860 ${WL - 22} 1000 ${WL + 20}C940 ${WL + 78} 240 ${WL + 78} 150 ${WL + 20}Z`} fill="#241c10" opacity={.5 + clamp(h / 200) * .35} />
      <g clipPath="url(#c1f)"><g transform={`translate(${F.x} ${F.y - h}) rotate(${rot} 850 1400) scale(${F.s})`}><Boot seed="fr" /></g></g>
      {/* hilos de barro que se estiran */}
      {h > 40 && range(8).map(i => { const x = 268 + i * 88, st = clamp((h - 40) / 150), w = lerp(46, 11, st) * rnd('hw' + i, .7, 1.25), y0 = Math.min(sole + (i / 7) * 10 - (1 - i / 7) * rot * 9, WL), brk = clamp((h - rnd('hb' + i, 150, 330)) / 40), ym = (y0 + WL + 20) / 2;
        return y0 < WL - 8 ? <g key={i} opacity={1 - brk}><path d={`M${x - w * 1.6} ${y0 - 14}C${x - w * .4} ${ym - 20} ${x - w * .4} ${ym + 20} ${x - w * 1.9} ${WL + 26}H${x + w * 1.9}C${x + w * .4} ${ym + 20} ${x + w * .4} ${ym - 20} ${x + w * 1.6} ${y0 - 14}Z`} fill="#4d3d27" stroke="#2a2012" strokeWidth={4} /><path d={`M${x - w * .7} ${y0}C${x - w * .1} ${ym} ${x - w * .1} ${ym} ${x - w * .9} ${WL + 10}`} stroke="#94805c" strokeWidth={4} fill="none" /></g> : null; })}
      {/* goteo */}
      {h > 60 && range(14).map(i => { const c = (t * 1.9 + rnd('go' + i, 0, 1)) % 1, y = sole + c * c * (WL - sole + 20); return <path key={i} d={`M${rnd('gx' + i, 250, 930)} ${y}c-8 16 -7 26 0 26c7 0 8 -10 0 -26Z`} fill="#6d5a3c" stroke="#2a2012" strokeWidth={2.5} />; })}
      {/* borde de agua delante de la bota */}
      <path d={`M170 ${WL + 10}C340 ${WL + 48} 830 ${WL + 48} 990 ${WL + 10}C960 ${WL + 84} 230 ${WL + 84} 170 ${WL + 10}Z`} fill="#5a4c33" opacity={.85 * (1 - clamp(h / 90))} /><path d={`M180 ${WL + 18}C340 ${WL + 52} 830 ${WL + 52} 984 ${WL + 18}`} stroke="#c9bc96" strokeWidth={5} fill="none" opacity={.75 * (1 - clamp(h / 90))} />
      {/* salpicaduras: al despegar y al volver a caer */}
      {[pop, splash].map((s, j) => s > 0 && s < 1 ? <g key={j}>{range(j ? 34 : 16).map(i => { const a = rnd('sa' + j + i, -2.8, -.34), v = rnd('sv' + j + i, 280, j ? 950 : 560), x = rnd('sx' + j + i, 230, 960) + Math.cos(a) * v * s * .7, y = WL + 14 + Math.sin(a) * v * s + 1250 * s * s; return y < WL + 60 ? <circle key={i} cx={x} cy={y} r={rnd('sr' + j + i, 5, 17) * (1 - s * .5)} fill={i % 3 ? '#6d5a3c' : '#a3946f'} stroke="#2a2012" strokeWidth={3} /> : null; })}
        {[0, .12].map(d => <path key={d} d={`M${210 - ease(s - d) * 420} ${WL + 20}A${380 + ease(s - d) * 420} ${62 + ease(s - d) * 78} 0 0 0 ${970 + ease(s - d) * 420} ${WL + 20}`} fill="none" stroke="#cbbf9c" strokeWidth={9 * (1 - s)} opacity={1 - s} />)}</g> : null)}
      {range(20).map(i => { const c = (t * 1.4 + rnd('ri' + i, 0, 1)) % 1, y = rnd('ry' + i, 1100, 1900), k = (y - 900) / 900; return <ellipse key={i} cx={rnd('rx' + i, 0, 1080)} cy={y} rx={(6 + c * 60) * k} ry={(2 + c * 12) * k} fill="none" stroke="#d8cfb0" strokeWidth={3} opacity={(1 - c) * .7} />; })}
    </g>
    <Rain t={t} n={70} seed="r1" o={.42} len={150} /><Vignette o={.75} />
  </Svg>;
};

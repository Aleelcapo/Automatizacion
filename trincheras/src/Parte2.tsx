import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT, Glow, H, Label, P, PAL, Rain, Shape, Svg, Tactical, Vignette, W, blinkAt, clamp, ease, fade, lerp, mixc, range, rnd, sp} from './kit';
import {Boot} from './Boot';
import {FistDown, FootSide, FootTop, Hand, SOCK_D, Sock, TOP_D, Vessels, skinOf} from './Cuerpo';
import {FootCut} from './S09';
import {Soldier} from './Soldier';
import {S02} from './S02';

type S = React.FC<{t: number}>;

/** 05 · "Primero, el cuerpo ahorra calor": un barrido vuelve transparente la bota. */
export const S05: S = ({t}) => { const x = lerp(60, 1080, ease((t - .35) / 1.35));
  return <FootCut t={t} cold={.1} numb={0} arrows={false} scan={x} label={<Label x={800} y={520} t="DÍA 1" o={fade(t, .2, 9, .25)} />}
    over={<g><clipPath id="scan5"><path d={`M${x} -400H1400V2200H${x}Z`} /></clipPath><g clipPath="url(#scan5)"><g mask="url(#mT)" style={{filter: 'drop-shadow(0 0 8px #5fd4e6aa)'}}><Boot seed="s5" wet={.8} /></g></g>
      {x < 1070 && <g><path d={`M${x} 250V1560`} stroke="#5fd4e6" strokeWidth={50} opacity={.13} /><Glow d={`M${x} 250V1560`} c="#8ff0ff" w={5} /></g>}</g>} />; };

/** 06 · "cierra los vasos de la piel. El pie queda blanco y helado." */
export const S06: S = ({t}) => { const c = ease((t - .1) / 1.7), pale = ease((t - 1.6) / 1.4), z = 1 + t * .02;
  return <Svg><Tactical t={t} seed="s6" /><g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}><Vessels t={t} open={1 - c * .86} flow={t * 1.5 - c * t * .9} pale={pale} red={0} />
    {range(30).map(i => { const a = (t * .3 + rnd('fr' + i, 0, 1)) % 1; return <path key={i} d={`M${rnd('fx' + i, 0, 1080)} ${lerp(60, 440, a)}m-10 0h20m-10 -10v20m-7 -17l14 14m0 -14l-14 14`} stroke="#bfe6ff" strokeWidth={3} opacity={Math.sin(a * 3.14) * .75 * pale} />; })}
    {range(4).map(i => { const y = 1150, x = 150 + i * 262; return [-1, 1].map(s => <path key={i + '' + s} d={`M${x + s * 128} ${y}h${-s * 44}m${s * 16} -13l${-s * 16} 13l${s * 16} 13`} stroke="#8fd8ff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={fade(t, .3, 2.2) * (.6 + .4 * Math.sin(t * 8))} />); })}</g><Vignette o={.55} /></Svg>; };

/** 07 · "Después fallan los nervios. El pie se siente como un bloque de madera." */
export const S07: S = ({t}) => { const wood = ease((t - 2.45) / .8);
  return <FootCut t={t} cold={.75} press={.35} numb={ease((t - .7) / 1.5)} arrows={false}
    label={<><Label x={800} y={470} t="DÍA 2" o={fade(t, .3, 9, .25)} /><Label x={800} y={560} t="NERVIO" size={46} c="#ffc04d" o={fade(t, .75, 2.5, .25) * .9} to={[455, 1262]} /></>}
    inside={<g opacity={wood * .94}><rect x={150} y={-700} width={900} height={2200} fill="#8a6a43" />{range(40).map(i => <path key={i} d={`M100 ${280 + i * 30}C300 ${255 + i * 30 + Math.sin(i) * 16} 520 ${315 + i * 30} 1100 ${270 + i * 30 + Math.cos(i * 1.7) * 14}`} stroke={i % 3 ? '#5f4527' : '#b08a5a'} strokeWidth={i % 3 ? 6 : 4} fill="none" />)}
      {[[400, 700], [440, 1160], [760, 1250]].map(([x, y], i) => <g key={i} fill="none" stroke="#4d3720" strokeWidth={5}>{[14, 30, 48].map(r => <ellipse key={r} cx={x} cy={y} rx={r * 1.5} ry={r * .7} fill={r === 14 ? '#4d3720' : 'none'} />)}</g>)}</g>} />; };

/** 08 · "Y esa es la trampa: como no duele, el soldado sigue de pie." */
export const S08: S = ({t}) => { const dn = ease((t - .15) / .5) * (1 - ease((t - 1.9) / .6)), z = 1 + t * .025, st = ease((t - 1.45) / .4);
  return <Svg><g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#4a3a28" />{range(13).map(i => <g key={i}><path d={`M-60 ${i * 160 - 60}H1140V${i * 160 + 92}H-60Z`} fill={['#4d3e2b', '#574630', '#443624'][i % 3]} stroke="#2a1f13" strokeWidth={8} /><path d={`M-60 ${i * 160 - 48}H1140`} stroke="#85694a" strokeWidth={4} opacity={.4} /></g>)}
    {[60, 930].map(x => <path key={x} d={`M${x} -60h110V2000h-110Z`} fill="#604c34" stroke="#2a1f13" strokeWidth={8} />)}{range(9).map(i => { const x = rnd('d8' + i, 0, 1080), l = rnd('l8' + i, 200, 1100); return <path key={i} d={`M${x - 34} -60C${x - 16} ${l * .7} ${x - 12} ${l} ${x} ${l}C${x + 14} ${l} ${x + 10} ${l * .6} ${x + 34} -60Z`} fill="#36291a" opacity={.8} />; })}
    <rect x={-60} y={-60} width={1200} height={2040} fill="#10140f" opacity={.42} /><Rain t={t} n={50} seed="b8" o={.3} len={80} />
    <g transform={`translate(540 ${1000 + dn * 26}) scale(1.72)`}><Soldier t={t} rifle={false} blink={blinkAt(t, [1.25, 2.95], .3 + dn * .28)} look={[Math.sin(t * .8) * 2, 2 + dn * 9]} tilt={-1.5 + Math.sin(t * .9) * 1.2} seed="main" /></g>
    <defs><radialGradient id="br8"><stop offset="0" stopColor="#eef1ea" stopOpacity=".5" /><stop offset="1" stopColor="#eef1ea" stopOpacity="0" /></radialGradient></defs>{range(7).map(i => { const c = (t * .45 + i / 7) % 1; return <circle key={i} cx={500 - c * 260} cy={1262 - c * 40 + Math.cos(i * 3) * 24} r={50 + c * 150} fill="url(#br8)" opacity={Math.sin(c * 3.14) * .5} />; })}
  </g><Rain t={t} n={40} seed="f8" o={.5} len={170} /><Vignette o={.75} />
    <Label x={540} y={250} t="DOLOR" c="#ff8a72" size={84} o={fade(t, .95, 3.3, .2)} />{st > 0 && <path d={`M392 224L${lerp(392, 690, st)} 220`} stroke="#ff4038" strokeWidth={12} strokeLinecap="round" opacity={fade(t, .95, 3.3, .2)} />}</Svg>; };

/** 10 · "En los peores casos, el tejido muere, se infecta, y hay que amputar." Esquema, sin heridas. */
export const S10: S = ({t}) => { const dead = ease((t - .5) / 1.7), inf = ease((t - 2.3) / 1), cut = ease((t - 3.4) / .7), z = 1.72 + t * .035;
  return <Svg><Tactical t={t} seed="s10" /><g transform={`translate(540 960) scale(${z}) rotate(${Math.sin(t * .5) * 1.2})`}>
    <g style={{filter: 'drop-shadow(0 0 5px #8fb6ff) drop-shadow(0 0 14px #5a78c8)'}}><FootTop p={skinOf({pale: .5, blue: .45})} toes={skinOf({pale: .6, blue: 1 - dead * .2, gray: dead})} mixTo={.55 + dead * .45} swell={.5}>
      {range(46).map(i => { const y = -230 + rnd('iy' + i, 0, 1) ** 1.3 * 380, on = clamp(inf * 3 - (y + 230) / 190); return <g key={i} opacity={on * .8}><circle cx={rnd('ix' + i, -120, 120)} cy={y} r={rnd('ir' + i, 4, 10) * (1 + .15 * Math.sin(t * 7 + i))} fill="#ff4038" opacity={.35} /><circle cx={rnd('ix' + i, -120, 120)} cy={y} r={3} fill="#ff9a86" /></g>; })}</FootTop></g>
    {inf > 0 && <ellipse cx={0} cy={-180} rx={190} ry={220 + inf * 30} fill="#ff4038" opacity={.09 * inf * (1 + .4 * Math.sin(t * 6))} />}
    {cut > 0 && <g>{[-1, 1].map(s => <Glow key={s} d={`M${s * 200} -20l${-s * 34} -20v40Z`} c="#ffc861" w={2.5} o={cut} />)}<path d={`M-160 -20H${lerp(-160, 160, cut)}`} stroke="#ffc861" strokeWidth={14} opacity={.18} /><path d={`M-160 -20H${lerp(-160, 160, cut)}`} stroke="#ffd98a" strokeWidth={5} strokeDasharray="18 12" /></g>}
  </g></Svg>; };

/** 11 · "El resto tampoco sale ileso. Al calentarse, la sangre vuelve de golpe." */
export const S11: S = ({t}) => { const w = ease((t - 1.75) / .8), g = ease((t - 2.65) / .7), z = 1.05 + t * .015 + g * .04 * Math.sin(t * 9);
  return <Svg><Tactical t={t} seed="s11" /><g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}><Vessels t={t} open={.14 + w * .4 + g * 1.05} flow={t * .5 + Math.max(0, t - 2.5) ** 1.6 * 3.2} pale={1 - w} red={g} pulse={g} /></g>
    <rect width={W} height={H} fill="#ff9a4a" opacity={w * .06} /><Vignette o={.55} /></Svg>; };

/** 12 · "el pie se pone rojo y arde durante semanas. A algunos, el daño les queda para siempre." */
export const S12: S = ({t}) => { const red = ease((t - .2) / .9) * (1 - ease((t - 3.4) / 1.3) * .86), tw = [1.55, 2.35].reduce((m, b) => Math.max(m, clamp(1 - Math.abs(t - b - .12) / .22)), 0), bl = ease((t - 1.1) / .5), nv = ease((t - 3.7) / .6), z = 1 + t * .018, night = ease((t - 3) / 1.6);
  return <Svg><g transform={`translate(560 1000) scale(${z}) translate(-560 -1000)`}>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#8b8466" />{range(8).map(i => <path key={i} d={`M${-60 + i * 160} -60C${-20 + i * 160} 400 ${-90 + i * 165} 800 ${-50 + i * 160} 1200H${90 + i * 160}C${60 + i * 160} 800 ${110 + i * 160} 400 ${80 + i * 160} -60Z`} fill={i % 2 ? '#7a7458' : '#979072'} />)}<path d="M-60 -60H1140V210C820 330 260 330 -60 210Z" fill="#5f5a43" stroke="#36321f" strokeWidth={6} />
    {/* farol */}<g transform={`rotate(${Math.sin(t * 1.3) * 2.4} 830 200)`}><circle cx={830} cy={470} r={300} fill="#ffd98a" opacity={.13} /><circle cx={830} cy={470} r={170} fill="#ffd98a" opacity={.2} /><path d="M830 250V350" stroke="#2b2a22" strokeWidth={7} /><Shape d="M780 372H880L864 344H796Z" p={PAL.steel} /><Shape d="M786 372H874V540H786Z" p={{fill: '#f3cf7f', shade: '#d6a04c', hi: '#fff3cf', line: '#4a3310'}} /><path d="M830 520C806 490 822 460 830 430C840 460 854 490 830 520Z" fill="#fff6d8" /><Shape d="M776 540H884V574H776Z" p={PAL.steel} /></g>
    {/* cama */}<path d="M930 760V1920M1010 760V1920M900 800H1140M900 1000H1140" stroke="#2b2f31" strokeWidth={30} strokeLinecap="round" /><path d="M924 760V1920M1004 760V1920M900 794H1140" stroke="#7b868b" strokeWidth={9} strokeLinecap="round" />
    <Shape d="M-60 1270C200 1240 700 1250 1140 1270V1980H-60Z" p={{fill: '#d6d0bf', shade: '#a9a290', hi: '#f2ede0', line: '#57513f'}} dy={60} sw={7}><path d="M-60 1480C300 1440 600 1530 1140 1460M100 1330C300 1380 500 1340 700 1370M-60 1700C300 1660 700 1740 1140 1680" stroke="#a9a290" strokeWidth={8} fill="none" /></Shape>
    <ellipse cx={600} cy={1300} rx={330} ry={34} fill="#6f6856" opacity={.5} />
    {/* pie: pierna horizontal, dedos hacia arriba */}
    <defs><radialGradient id="h12"><stop offset="0" stopColor="#ff4a34" stopOpacity=".55" /><stop offset="1" stopColor="#ff4a34" stopOpacity="0" /></radialGradient></defs><circle cx={690} cy={1020} r={430 + Math.sin(t * 5) * 18} fill="url(#h12)" opacity={red} />
    <g transform="translate(-60 1450) scale(.7) rotate(-90)"><FootSide p={skinOf({red})} swell={.25 + red * .75} toe={tw}>
      {nv > 0 && <g fill="none" opacity={nv}>{[[[390, 300], [380, 900], [400, 1180], [520, 1262], [740, 1290], [900, 1296]], [[470, 300], [480, 880], [600, 1100], [800, 1220], [920, 1270]]].map((q, i) => <g key={i}><path d={sp(q as P[])} stroke="#ffc04d" strokeWidth={26} opacity={.25} /><path d={sp(q as P[])} stroke="#ffc04d" strokeWidth={7} /><path d={sp(q as P[])} stroke="#fff6d8" strokeWidth={16} pathLength={1} strokeDasharray=".04 .3" strokeDashoffset={-t * (.9 + i * .25)} strokeLinecap="round" /></g>)}</g>}</FootSide></g>
    {/* manta que roza */}
    <Shape d={sp([[-90, 860], [120, 836], [300, 846 + tw * 8], [420, 876], [lerp(470, 590, bl), 900 + tw * 10], [lerp(500, 622, bl), 1010], [lerp(486, 596, bl), 1140], [lerp(520, 610, bl), 1290], [470, 1400], [240, 1420], [-90, 1430]], true)} p={{fill: '#6c6a5a', shade: '#4b4a3e', hi: '#96937e', line: '#2b2a20'}} dx={30} dy={20} sw={8}><path d="M-60 960C120 920 260 1010 440 950M-60 1130C140 1080 300 1190 500 1100M-60 1290C160 1250 320 1340 520 1260" stroke="#45443a" strokeWidth={8} fill="none" />{[0, 1].map(i => <path key={i} d={`M${330 + i * 50} 800C${350 + i * 50} 1000 ${330 + i * 50} 1200 ${360 + i * 50} 1460`} stroke="#9c3b32" strokeWidth={18} fill="none" opacity={.75} />)}</Shape>
    {/* dolor: ondas al rozar */}
    {tw > 0 && range(9).map(i => { const a = -2.9 + i * .34, r = 210 + (1 - tw) * 70; return <path key={i} d={`M${740 + Math.cos(a) * r} ${900 + Math.sin(a) * r}l${Math.cos(a) * 70} ${Math.sin(a) * 70}`} stroke="#ffd36a" strokeWidth={11} strokeLinecap="round" opacity={tw} />; })}
    {red > .2 && range(5).map(i => { const c = (t * .7 + i / 5) % 1; return <path key={i} d={`M${600 + i * 62} ${800 - c * 160}q22 -26 0 -52t0 -52`} stroke="#ff7a52" strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.sin(c * 3.14) * .6 * red} />; })}
  </g><rect width={W} height={H} fill="#0a1430" opacity={night * .5} /><Vignette o={.7} /><Label x={400} y={420} t="SEMANAS" c="#fff0cf" size={74} o={fade(t, 1.9, 3.5, .25)} /></Svg>; };

/** 13 · "¿La solución? Un par de medias secas." */
export const S13: S = ({t}) => { const up = ease((t - .15) / 1.1), y = lerp(1180, 520, up), z = 1.04 + t * .03, sw = Math.sin(t * 2.6) * 3 * up;
  return <Svg><defs><radialGradient id="g13" cx=".5" cy=".42" r=".7"><stop offset="0" stopColor="#c79a55" /><stop offset=".5" stopColor="#7d6240" /><stop offset="1" stopColor="#36291a" /></radialGradient></defs>
    <g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}><rect x={-60} y={-60} width={1200} height={2040} fill="url(#g13)" />{range(13).map(i => <path key={i} d={`M-60 ${i * 160 - 60}H1140`} stroke="#2a1f13" strokeWidth={8} opacity={.45} />)}
      {range(3).map(i => <circle key={i} cx={540} cy={820} r={260 + i * 150 + Math.sin(t * 2 + i) * 14} fill="#ffdf9a" opacity={.1 * up} />)}
      <path d="M190 1210C300 1150 780 1150 890 1210L870 1330H210Z" fill="#2f2818" stroke="#2a2413" strokeWidth={8} />
      <clipPath id="c13"><path d="M-100 -900H1180V1236C700 1300 400 1300 -100 1236Z" /></clipPath><g clipPath="url(#c13)"><g transform={`translate(540 ${y}) rotate(${sw})`}><g transform="translate(70 30) rotate(-7) scale(1.12)"><Sock /></g><g transform="translate(-46 10) rotate(6) scale(1.12)"><Sock /></g><g transform="translate(-6 40)"><FistDown s={1.75} /></g></g></g>
      <Shape d="M170 1230C330 1310 750 1310 910 1230C960 1500 960 1800 940 2000H140C120 1800 120 1500 170 1230Z" p={PAL.web} dx={80} dy={0} hx={16} hw={5} sw={8}>{range(46).map(i => <path key={i} d={`M${120 + i * 19} 1200V2000`} stroke="#8b8259" strokeWidth={2.5} opacity={.55} />)}{range(40).map(i => <path key={i} d={`M100 ${1240 + i * 19}H980`} stroke="#8b8259" strokeWidth={2.5} opacity={.5} />)}<path d="M176 1290C340 1366 740 1366 904 1290" stroke="#5c5434" strokeWidth={6} strokeDasharray="16 10" fill="none" /></Shape>
      <Shape d="M500 1330H580V1560H500Z" p={PAL.web} dx={14} /><Shape d="M486 1470H594V1530H486Z" p={PAL.brass} dx={12} />
      {range(18).map(i => { const c = (t * .25 + rnd('m13' + i, 0, 1)) % 1; return <circle key={i} cx={rnd('mx' + i, 100, 980) + Math.sin(t + i) * 20} cy={1500 - c * 1300} r={rnd('mr' + i, 2, 5)} fill="#ffe9b8" opacity={Math.sin(c * 3.14) * .6} />; })}</g><Vignette o={.7} /></Svg>; };

/** 14 · "A fines de 1915, cada soldado debía llevar tres pares, y cambiarlas al menos dos veces por día." */
export const S14: S = ({t}) => { const wet = ease((t - .6) / 3.6), n = [2.85, 3.15, 3.45], turn = ease((t - 4.5) / 1.7) * 2, sl = [4.75, 5.55];
  const slide = sl.reduce((m, b) => m + clamp(1 - Math.abs(t - b) / .3), 0), z = 1 + t * .008;
  const clip = (id: string, x: number) => <clipPath id={id}><rect x={x} y={560} width={W / 2} height={H - 560} /></clipPath>;
  return <Svg><Tactical t={t} seed="s14" /><defs>{clip('l14', 0)}{clip('r14', W / 2)}</defs>
    <g clipPath="url(#l14)"><rect y={560} width={540} height={1400} fill="#3a4a4e" opacity={.45} />{range(12).map(i => <path key={i} d={`M${-40 + Math.sin(t + i) * 16} ${640 + i * 112}q80 -22 160 0t160 0t160 0t160 0`} stroke="#8fc3d6" strokeWidth={4} fill="none" opacity={.25} />)}
      <g transform={`translate(270 1230) scale(${1.32 * z})`}><FootTop p={skinOf({pale: clamp(wet * 1.4), blue: clamp(wet * 1.5 - .6) * .8})} toes={skinOf({pale: clamp(wet * 1.6), blue: clamp(wet * 1.7 - .5)})} mixTo={wet} swell={wet} /></g>
      <rect y={560} width={540} height={1400} fill="#5f8fa3" opacity={.2} />{range(9).map(i => { const c = (t * .9 + i / 9) % 1; return <ellipse key={i} cx={rnd('e14' + i, 40, 500)} cy={rnd('f14' + i, 680, 1850)} rx={8 + c * 60} ry={4 + c * 26} fill="none" stroke="#bfe6f2" strokeWidth={3} opacity={(1 - c) * .5} />; })}</g>
    <g clipPath="url(#r14)"><rect x={540} y={560} width={540} height={1400} fill="#5a4320" opacity={.3} /><g transform={`translate(810 1230) scale(${1.32 * z})`}><FootTop p={PAL.skin} />
      <g transform={`translate(0 ${t < 1 ? 1150 : slide * 1050 + (1 - ease((t - 1) / .8)) * 1150}) scale(1.16 1.03)`}><Shape d="M-150 -210C-150 -370 -70 -410 10 -400C120 -390 166 -260 158 -120C150 30 124 180 120 420C120 560 124 640 124 800H-124C-126 640 -124 540 -124 400C-128 200 -156 -20 -150 -210Z" p={PAL.wool} dx={36} dy={4} hw={5} sw={7}>{range(62).map(i => <path key={i} d={`M-180 ${-400 + i * 20}${range(17).map(() => 'l11 9l11 -9').join('')}`} stroke={PAL.wool.shade} strokeWidth={3.5} fill="none" opacity={.75} />)}<path d="M-150 -250C-60 -210 80 -210 170 -250" stroke={PAL.wool.line} strokeWidth={5} fill="none" opacity={.5} /></Shape></g></g></g>
    <Glow d="M540 560V1960" c="#ffc861" w={4} /><Glow d="M0 560H1080" c="#ffc861" w={4} />
    {/* tres pares */}
    {n.map((a, i) => { const k = ease((t - a) / .3), c = `translate(${206 + i * 288} ${356 - (1 - k) * 60})`; return <g key={i} transform={c} opacity={lerp(.22, 1, k) * fade(t, 1.6, 9)}>{[[24, -4], [-14, 8]].map(([x, r], j) => <g key={j} transform={`translate(${x} 0) rotate(${r}) scale(.27)`}><path d={SOCK_D} fill={k > .5 ? '#6b7f8a' : '#0d1a2a'} stroke={k > .5 ? '#ffd98a' : '#5f7f95'} strokeWidth={20} /><path d="M-80 110H80" stroke={k > .5 ? '#ffd98a' : '#5f7f95'} strokeWidth={14} /></g>)}</g>; })}
    <Label x={540} y={400} t="1915" size={110} o={fade(t, .3, 1.75, .25)} /><Label x={540} y={290} t="3 PARES" o={fade(t, 3.1, 4.5, .2)} />
    <g opacity={fade(t, 4.55, 9, .2)}><Label x={420} y={290} t="2 × DÍA" /><g transform="translate(640 268)"><circle r={46} fill="#071020" stroke="#ffc861" strokeWidth={5} />{range(12).map(i => <path key={i} d="M0 -38V-32" stroke="#ffc861" strokeWidth={3} transform={`rotate(${i * 30})`} />)}<path d="M0 0V-32" stroke="#fff0cf" strokeWidth={5} strokeLinecap="round" transform={`rotate(${turn * 720})`} /><path d="M0 0V-20" stroke="#ffc861" strokeWidth={6} strokeLinecap="round" transform={`rotate(${turn * 360})`} /></g></g></Svg>; };

/** 15 · "Además, se frotaban los pies de a dos, uno al otro, con grasa de ballena." */
export const S15: S = ({t}) => { const r = Math.sin(t * 7.2), warm = ease((t - .6) / 3.2), z = 1.02 + t * .018;
  return <Svg><g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#4a3a28" />{range(13).map(i => <g key={i}><path d={`M-60 ${i * 130 - 60}H1140V${i * 130 + 62}H-60Z`} fill={['#5a4731', '#66523a', '#503f2b'][i % 3]} stroke="#2a1f13" strokeWidth={7} /><path d={`M-60 ${i * 130 - 50}H1140`} stroke="#937852" strokeWidth={4} opacity={.45} /></g>)}<circle cx={880} cy={260} r={520} fill="#ffcf80" opacity={.12} /><circle cx={880} cy={260} r={280} fill="#ffcf80" opacity={.12} />
    {/* regazo */}
    <Shape d="M-60 1420C160 1330 360 1360 540 1430C720 1360 940 1330 1140 1420V2000H-60Z" p={PAL.coat} dx={0} dy={-40} hy={14} hw={5} sw={8}><path d="M540 1430C530 1600 546 1800 540 2000M100 1480C240 1560 300 1700 290 1900M980 1480C860 1560 800 1700 800 1900M330 1430C420 1480 480 1490 540 1470" stroke="#4a4630" strokeWidth={9} fill="none" /></Shape>
    <ellipse cx={560} cy={1452} rx={400} ry={46} fill="#3a3621" opacity={.55} />
    {/* pierna y pie */}
    <g transform="translate(66 384) scale(.8)"><g transform="rotate(4 500 1200)"><FootSide p={skinOf({pale: .75 * (1 - warm), blue: .35 * (1 - warm)})}><g opacity={ease((t - 1) / 1.5) * .75}><path d="M560 1000C640 1100 740 1170 830 1216" stroke="#fff3cf" strokeWidth={15} fill="none" strokeLinecap="round" strokeDasharray="60 34 20 40" /><path d="M330 960C326 1040 320 1090 300 1140" stroke="#fff3cf" strokeWidth={12} fill="none" strokeLinecap="round" /></g></FootSide>
      <Shape d="M212 -900H590C584 100 566 400 556 610C470 650 320 650 226 610C216 300 214 0 212 -900Z" p={PAL.puttee} dx={70} dy={0} hw={5} sw={8}>{range(22).map(i => <path key={i} d={`M180 ${600 - i * 74}C300 ${650 - i * 74} 470 ${626 - i * 74} 640 ${540 - i * 74}`} stroke="#2b2617" strokeWidth={9} fill="none" />)}</Shape></g></g>
    {/* manos del compañero */}
    <g transform={`translate(${250 + r * 34} ${1300 + r * 40}) rotate(-48) scale(.98)`}><Hand curl={.75} thumb={-1} /></g>
    <g transform={`translate(${868 - r * 38} ${1300 - r * 26}) rotate(${28}) scale(-1.02 1.02)`}><Hand curl={.85} thumb={-1} /></g>
    {/* lata de grasa */}
    <g transform="translate(560 1690)"><ellipse cx={8} cy={92} rx={176} ry={40} fill="#2f2c1a" opacity={.5} /><Shape d="M-160 0V76C-160 116 160 116 160 76V0Z" p={PAL.steel} dx={50} dy={0} /><ellipse rx={160} ry={46} fill="#7d888d" stroke="#1d2225" strokeWidth={6} /><ellipse rx={140} ry={36} fill="#e6d49a" stroke="#8d7a3f" strokeWidth={4} /><path d="M-90 -6C-50 -26 -10 10 30 -8C60 -20 90 -4 100 6" stroke="#fff6d2" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
    {range(8).map(i => { const c = (t * .8 + i / 8) % 1; return <path key={i} d={`M${470 + i * 52} ${960 + i * 22 - c * 130}q16 -20 0 -40t0 -40`} stroke="#ffb27a" strokeWidth={7} fill="none" strokeLinecap="round" opacity={Math.sin(c * 3.14) * .45 * warm} />; })}
  </g><Rain t={t} n={26} seed="r15" o={.3} len={110} /><Vignette o={.7} /><Label x={600} y={330} t="GRASA DE BALLENA" c="#fff0cf" size={60} o={fade(t, 3.25, 4.75, .25)} /></Svg>; };

/** 16 · "Y en muchas unidades, descuidarlos era una falta castigada." */
export const S16: S = ({t}) => { const hit = 2.45, dn = t < hit ? ease((t - 1.9) / .55) ** 2 : 1 - ease((t - hit - .1) / .45), on = t > hit, sh = on ? Math.exp(-(t - hit) * 9) * Math.sin(t * 90) * 12 : 0, z = 1.03 + t * .02;
  return <Svg><g transform={`translate(${540 + sh} ${960 + sh * .6}) scale(${z}) translate(-540 -960)`}>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#4e3b26" />{range(7).map(i => <g key={i}><path d={`M${-60 + i * 176} -60h170V2000h-170Z`} fill={['#5f4930', '#6b5438', '#57422b'][i % 3]} stroke="#2a1f13" strokeWidth={8} />{range(6).map(j => <path key={j} d={`M${-20 + i * 176 + j * 22} ${rnd('g' + i + j, -60, 900)}q${rnd('h' + i + j, -10, 10)} 300 0 700`} stroke="#3b2b1a" strokeWidth={4} fill="none" opacity={.5} />)}</g>)}<circle cx={250} cy={260} r={700} fill="#ffcf80" opacity={.1} />
    <g transform="rotate(-3 540 1000)"><path d="M150 400H950V1660H150Z" fill="#1d150c" opacity={.45} transform="translate(22 26)" /><Shape d="M150 400H950V1660H150Z" p={{fill: '#dccfa8', shade: '#b8a87e', hi: '#f6edd0', line: '#5c5030'}} dx={26} dy={14} hw={5}>
      <path d="M390 500H710" stroke="#4a4028" strokeWidth={14} /><path d="M330 546H770" stroke="#4a4028" strokeWidth={6} />
      {range(9).map(i => { const y = 690 + i * 104, k = clamp((t - .15 - i * .16) / .4), d = `M250 ${y}${range(13).map(j => `q${rnd('q' + i + j, 8, 16)} ${rnd('p' + i + j, -30, -10)} ${rnd('o' + i + j, 24, 36)} 0`).join('')}`; return <g key={i}><path d={`M220 ${y + 24}H880`} stroke="#a8986c" strokeWidth={3} />{i === 3 ? null : <path d={d} stroke="#3a4260" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />}<path d={`M200 ${y - 14}h14`} stroke="#4a4028" strokeWidth={6} /></g>; })}
      <g transform="translate(790 1480) scale(.24)" opacity={.85}><path d={TOP_D} fill="none" stroke="#3a4260" strokeWidth={18} />{[[-100, -330, 40], [-18, -346, 27], [48, -318, 25], [102, -276, 23], [140, -218, 21]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="none" stroke="#3a4260" strokeWidth={15} />)}</g></Shape></g>
    {on && <g transform="translate(540 1040) rotate(-11)" opacity={.93}><rect x={-300} y={-110} width={600} height={220} rx={18} fill="none" stroke="#b5271f" strokeWidth={18} /><rect x={-274} y={-86} width={548} height={172} rx={10} fill="none" stroke="#b5271f" strokeWidth={6} /><text textAnchor="middle" y={58} fontFamily={FONT} fontWeight={700} fontSize={168} letterSpacing={16} fill="#b5271f">FALTA</text>{range(40).map(i => <circle key={i} cx={rnd('sx' + i, -300, 300)} cy={rnd('sy' + i, -110, 110)} r={rnd('sr' + i, 2, 7)} fill="#dccfa8" opacity={.7} />)}</g>}
    {/* sello */}
    <g transform={`translate(${lerp(760, 540, dn)} ${lerp(-260, 1040, dn)}) rotate(${lerp(12, -11, dn)})`} opacity={t < 1.75 ? 0 : 1}><Shape d="M-300 -150H300L320 -20V70H-320V-20Z" p={PAL.wood} dx={60} dy={-10} hw={5} sw={8} /><Shape d="M-320 60H320V104H-320Z" p={{fill: '#7c2a24', shade: '#54180f', hi: '#b5574c', line: '#2a0c08'}} dx={40} /><Shape d="M-46 -420C-60 -300 -40 -220 -70 -146H70C40 -220 60 -300 46 -420Z" p={PAL.wood} dx={22} sw={8} /><g transform="translate(0 -330)"><FistDown s={1.75} /></g></g>
  </g><Vignette o={.7} /></Svg>; };

/** 17 · "Los casos bajaron. Pero al final, los británicos contaron casi setenta y cinco mil." Un punto por ingreso. */
const TOTAL = 74711, COLS = 205, CELL = W / COLS;
export const S17: S = ({t}) => { const ref = useRef<HTMLCanvasElement>(null), k = ease((t - 1.15) / 2.9), cell = Math.exp(lerp(Math.log(900), Math.log(CELL), k)), n = t < 1.15 ? 0 : k >= 1 ? TOTAL : Math.min(TOTAL, Math.round(W * H / cell / cell)), gone = 1 - ease((t - 1.0) / .4);
  useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, W, H); if (t < 1.1) return; c.globalAlpha = ease((t - 1.1) / .3); const nx = Math.ceil(W / 2 / cell) + 1, ny = Math.ceil(H / 2 / cell) + 1, foot = cell > 34 ? new Path2D(TOP_D) : null; let drawn = 0;
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { const x = W / 2 + i * cell, y = H / 2 + j * cell; if (x < -cell || x > W + cell || y < -cell || y > H + cell) continue; const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; c.fillStyle = h > .72 ? '#ffe2a0' : h > .3 ? '#ffb84a' : '#c98228'; drawn++;
      if (foot) { c.save(); c.translate(x, y); c.scale(cell / 1000, cell / 1000); c.fill(foot); for (const [a, b, r] of [[-100, -330, 41], [-18, -346, 27], [48, -318, 25], [102, -276, 23], [140, -218, 21]]) { c.beginPath(); c.ellipse(a, b + 26, r, r * 1.7, 0, 0, 7); c.fill(); } c.restore(); }
      else { const r = cell * .31 * (1 + .12 * Math.sin(t * 5 + h * 40)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } } });
  const curve = sp([[130, 780], [300, 740], [440, 860], [600, 1050], [780, 1210], [960, 1290]]);
  return <AbsoluteFill><Svg><Tactical t={t} seed="s17" /><g opacity={gone}><path d="M130 560V1400H980" stroke="#5f93b3" strokeWidth={5} fill="none" opacity={.6} /><path d={`${curve}V1400H130Z`} fill="#5fd4e6" opacity={.1 * ease((t - .4) / .6)} /><Glow d={curve} c="#5fd4e6" w={9} draw={ease((t - .05) / .85)} /><Glow d="M912 1238L962 1291L892 1312" c="#5fd4e6" w={9} o={ease((t - .8) / .15)} /></g></Svg>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><defs><radialGradient id="b17"><stop offset="0" stopColor="#04070d" stopOpacity=".96" /><stop offset=".6" stopColor="#04070d" stopOpacity=".86" /><stop offset="1" stopColor="#04070d" stopOpacity="0" /></radialGradient></defs><g opacity={ease((t - 1.9) / .5)}><ellipse cx={540} cy={920} rx={520} ry={250} fill="url(#b17)" /><Label x={540} y={966} t={String(n).replace(/\B(?=(\d{3})+$)/g, '.')} size={150} c="#ffd98a" /></g></svg></AbsoluteFill>; };

/** 18 · "El enemigo no siempre disparaba. A veces, solo subía el agua." */
export const S18: S = ({t}) => { const r = ease((t - .8) / 4.4), WL = lerp(1660, 1190, r), z = 1 + t * .012, wv = (x: number) => Math.sin(x * .012 + t * 1.8) * 6;
  const top = sp(range(13).map(i => [-60 + i * 100, WL + 26 + wv(i * 100)] as P));
  return <AbsoluteFill><AbsoluteFill style={{filter: 'brightness(.78) saturate(.75)'}}><S02 t={t + 3} empty /></AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><defs><linearGradient id="d18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2440" stopOpacity=".5" /><stop offset=".4" stopColor="#c46a3a" stopOpacity=".2" /><stop offset="1" stopColor="#0d1626" stopOpacity=".5" /></linearGradient><linearGradient id="w18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a6a58" stopOpacity=".86" /><stop offset=".3" stopColor="#45473c" stopOpacity=".95" /><stop offset="1" stopColor="#1c2020" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#d18)" /><g transform={`translate(540 1300) scale(${z}) translate(-540 -1300)`} style={{filter: 'brightness(.86)'}}>
        <g transform={`translate(330 640) scale(.66) rotate(${1.5 + Math.sin(t * .7) * .5})`}><Boot seed="e1" leg={false} dark={.25} /></g><g transform="translate(120 700) scale(.72)"><Boot seed="e2" leg={false} /></g></g>
      <path d={`${top}V1960H-60Z`} fill="url(#w18)" /><path d={top} stroke="#d8c9a0" strokeWidth={5} fill="none" opacity={.7} />
      {range(5).map(i => { const c = (t * .4 + i / 5) % 1; return <ellipse key={i} cx={500} cy={WL + 44} rx={380 + c * 330} ry={40 + c * 60} fill="none" stroke="#d8c9a0" strokeWidth={4} opacity={(1 - c) * .35} />; })}
      {range(24).map(i => { const c = (t * 1.2 + rnd('z' + i, 0, 1)) % 1, y = WL + 60 + rnd('zy' + i, 0, 1) * (H - WL - 60); return <ellipse key={i} cx={rnd('zx' + i, 0, W)} cy={y} rx={6 + c * 46} ry={2 + c * 11} fill="none" stroke="#cfc6a6" strokeWidth={3} opacity={(1 - c) * .6} />; })}
      <Rain t={t} n={70} seed="r18" o={.42} len={130} /><Vignette o={.85} /><rect width={W} height={H} fill="#04070d" opacity={ease((t - 3) / .8) * .45 + ease((t - 6.6) / .8) * .55} />
      <g opacity={fade(t, 3.15, 7.3, .45)}><Label x={540} y={700} t="EL ENEMIGO" c="#f1ead2" size={92} /><Label x={540} y={810} t="ERA EL AGUA" c="#9fd8ee" size={92} /></g></svg></AbsoluteFill>; };

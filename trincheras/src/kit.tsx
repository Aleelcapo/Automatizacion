import React, {useId} from 'react';
import {AbsoluteFill, random} from 'remotion';
import '@fontsource/saira-semi-condensed/600.css';
import '@fontsource/saira-semi-condensed/700.css';

export const W = 1080, H = 1920, FPS = 30;
export const FONT = '"Saira Semi Condensed", sans-serif';
export type P = [number, number];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
export const rnd = (s: string, a: number, b: number) => a + random(s) * (b - a);
export const range = (n: number) => Array.from({length: n}, (_, i) => i);

/** Curva suave (Catmull-Rom) que pasa por los puntos. */
export const sp = (p: P[], closed = false, k = 1 / 6) => {
  const n = p.length, g = (i: number) => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += `C${b[0] + (c[0] - a[0]) * k} ${b[1] + (c[1] - a[1]) * k} ${c[0] - (e[0] - b[0]) * k} ${c[1] - (e[1] - b[1]) * k} ${c[0]} ${c[1]}`;
  }
  return closed ? d + 'Z' : d;
};
export const mix = (a: P[], b: P[], t: number): P[] => a.map((q, i) => [lerp(q[0], b[i][0], t), lerp(q[1], b[i][1], t)]);
export const useUid = () => 'i' + useId().replace(/[^a-zA-Z0-9]/g, '');

/** Parpadeo: 0 abierto, 1 cerrado. */
export const blinkAt = (t: number, times: number[], base = 0) => times.reduce((m, b) => Math.max(m, 1 - Math.abs(t - b) / .11), base);
export const fade = (t: number, a: number, b: number, d = .35) => clamp((t - a) / d) * clamp((b - t) / d);

export const mixc = (a: string, b: string, t: number) => { const h = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b), k = clamp(t); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
export type Pal = {fill: string; shade: string; hi: string; line: string};
export const PAL = {
  coat: {fill: '#7b7450', shade: '#5b5639', hi: '#a9a079', line: '#2e2b1a'},
  cap: {fill: '#847b55', shade: '#5f593c', hi: '#b3a980', line: '#2e2b1a'},
  web: {fill: '#a39a70', shade: '#7b7350', hi: '#cdc49a', line: '#423d27'},
  skin: {fill: '#cb9270', shade: '#a66e50', hi: '#ebbd9c', line: '#5c3524'},
  wool: {fill: '#85888a', shade: '#62666a', hi: '#adb1b3', line: '#33363a'},
  puttee: {fill: '#746a48', shade: '#534b32', hi: '#9c9168', line: '#2b2617'},
  leather: {fill: '#54402c', shade: '#39291b', hi: '#96785a', line: '#1c130b'},
  wood: {fill: '#6a5338', shade: '#4b3a26', hi: '#927650', line: '#291e12'},
  bag: {fill: '#8d8261', shade: '#665d43', hi: '#b5aa86', line: '#38321f'},
  brass: {fill: '#b9913f', shade: '#84642a', hi: '#efd18a', line: '#443112'},
  steel: {fill: '#5d666b', shade: '#3f474c', hi: '#99a4a9', line: '#1d2225'},
} satisfies Record<string, Pal>;

/** Base plana + banda de sombra lateral + línea fina de brillo + contorno tonal. */
export const Shape: React.FC<{d: string; p: Pal; sw?: number; dx?: number; dy?: number; hx?: number; hy?: number; hw?: number; ho?: number; children?: React.ReactNode}> =
  ({d, p, sw = 5, dx = 24, dy = 6, hx = 9, hy = 7, hw = 3, ho = .75, children}) => {
    const id = useUid();
    return <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={p.shade} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={p.fill} transform={`translate(${-dx} ${-dy})`} />
        <path d={d} fill="none" stroke={p.hi} strokeWidth={hw} opacity={ho} transform={`translate(${hx} ${hy})`} />
        {children}
      </g>
      <path d={d} fill="none" stroke={p.line} strokeWidth={sw} strokeLinejoin="round" />
    </g>;
  };

export const Svg: React.FC<{children: React.ReactNode}> = ({children}) =>
  <AbsoluteFill style={{background: '#04070d'}}><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg></AbsoluteFill>;

/** Trazo luminoso: halo ancho y tenue + línea nítida. */
export const Glow: React.FC<{d: string; c: string; w?: number; o?: number; core?: string; dash?: string; draw?: number}> = ({d, c, w = 4, o = 1, core, dash, draw}) => {
  const dr = draw === undefined ? {strokeDasharray: dash} : {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - draw};
  return <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
    <path d={d} strokeWidth={w * 6} opacity={.09} {...dr} /><path d={d} strokeWidth={w * 3} opacity={.2} {...dr} />
    <path d={d} strokeWidth={w} stroke={core ?? c} {...dr} />
  </g>;
};

export const Label: React.FC<{x: number; y: number; t: string; c?: string; size?: number; o?: number; to?: P}> = ({x, y, t, c = '#ffc861', size = 62, o = 1, to}) =>
  <g opacity={o}>
    {to && <><path d={`M${x} ${y + 24}L${to[0]} ${to[1]}`} stroke={c} strokeWidth={2.5} opacity={.7} /><circle cx={to[0]} cy={to[1]} r={9} fill="#04070d" stroke={c} strokeWidth={3} /><circle cx={to[0]} cy={to[1]} r={3} fill={c} /></>}
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} letterSpacing={3} fill={c} stroke="#04070d" strokeWidth={6} paintOrder="stroke">{t}</text>
  </g>;

/** Fondo del mundo INTERIOR: azul casi negro con grilla de plano táctico. */
export const Tactical: React.FC<{t: number; seed?: string}> = ({t, seed = 'a'}) => {
  const ox = (t * 5) % 90, oy = (t * 3) % 90;
  return <g>
    <defs><radialGradient id="tacbg" cx=".5" cy=".46" r=".75"><stop offset="0" stopColor="#0c1a2e" /><stop offset=".55" stopColor="#071020" /><stop offset="1" stopColor="#03060d" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#tacbg)" />
    <g stroke="#3f7296" fill="none">
      {range(14).map(i => <path key={'v' + i} d={`M${i * 90 - ox} 0V${H}`} strokeWidth={i % 4 ? 1.2 : 2} opacity={i % 4 ? .13 : .2} />)}
      {range(23).map(i => <path key={'h' + i} d={`M0 ${i * 90 - oy}H${W}`} strokeWidth={i % 4 ? 1.2 : 2} opacity={i % 4 ? .13 : .2} />)}
      {range(4).flatMap(i => range(6).map(j => <path key={i + '-' + j} d={`M${i * 360 - ox - 9} ${j * 360 - oy}h18M${i * 360 - ox} ${j * 360 - oy - 9}v18`} strokeWidth={2.5} opacity={.45} />))}
      {range(5).map(i => { const cx = rnd(seed + 'c' + i, 0, W), cy = rnd(seed + 'd' + i, 0, H); return range(3).map(j => {
        const pts: P[] = range(11).map(k => { const a = k / 11 * 6.283, r = (110 + j * 60) * rnd(seed + i + 'r' + k, .7, 1.35); return [cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r]; });
        return <path key={i + '.' + j} d={sp(pts, true)} strokeWidth={1.5} opacity={.11} />; }); })}
    </g>
    {range(38).map(i => <circle key={i} cx={rnd(seed + 'x' + i, 0, W) + Math.sin(t * .5 + i) * 14} cy={((rnd(seed + 'y' + i, 0, H) - t * rnd(seed + 's' + i, 5, 18)) % H + H) % H} r={rnd(seed + 'z' + i, 1.2, 3.2)} fill="#8fc3e0" opacity={rnd(seed + 'o' + i, .12, .4)} />)}
  </g>;
};

export const Rain: React.FC<{t: number; n?: number; seed?: string; o?: number; len?: number; c?: string; bottom?: number}> = ({t, n = 90, seed = 'r', o = .4, len = 80, c = '#dfe6e2', bottom = H}) =>
  <g stroke={c} strokeLinecap="round">{range(n).map(i => {
    const z = rnd(seed + 'z' + i, .45, 1), y = ((rnd(seed + 'y' + i, 0, 2100) + t * 1900 * z) % (bottom + 180)) - 90, x = rnd(seed + 'x' + i, -40, W + 160) - y * .1;
    return <path key={i} d={`M${x} ${y}l${-len * z * .1} ${len * z}`} strokeWidth={3 * z} opacity={o * z} />;
  })}</g>;

export const Vignette: React.FC<{o?: number}> = ({o = .6}) => <g>
  <defs><radialGradient id="vig" cx=".5" cy=".48" r=".72"><stop offset=".55" stopColor="#0a0c08" stopOpacity="0" /><stop offset="1" stopColor="#0a0c08" stopOpacity={o} /></radialGradient></defs>
  <rect width={W} height={H} fill="url(#vig)" /></g>;

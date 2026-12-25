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

export type Pal = {fill: string; shade: string; hi: string; line: string};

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
  <AbsoluteFill style={{background: '#0b0709'}}><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg></AbsoluteFill>;

/** Trazo luminoso: halo ancho y tenue + línea nítida. */
export const Glow: React.FC<{d: string; c: string; w?: number; o?: number; core?: string; dash?: string; draw?: number}> = ({d, c, w = 4, o = 1, core, dash, draw}) => {
  const dr = draw === undefined ? {strokeDasharray: dash} : {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - draw};
  return <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
    <path d={d} strokeWidth={w * 6} opacity={.09} {...dr} /><path d={d} strokeWidth={w * 3} opacity={.2} {...dr} />
    <path d={d} strokeWidth={w} stroke={core ?? c} {...dr} />
  </g>;
};

export const Label: React.FC<{x: number; y: number; t: string; c?: string; size?: number; o?: number; to?: P}> = ({x, y, t, c = '#5fe3d3', size = 62, o = 1, to}) =>
  <g opacity={o}>
    {to && <><path d={`M${x} ${y + 24}L${to[0]} ${to[1]}`} stroke={c} strokeWidth={2.5} opacity={.7} /><circle cx={to[0]} cy={to[1]} r={9} fill="#0b0709" stroke={c} strokeWidth={3} /><circle cx={to[0]} cy={to[1]} r={3} fill={c} /></>}
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} letterSpacing={3} fill={c} stroke="#0b0709" strokeWidth={6} paintOrder="stroke">{t}</text>
  </g>;

/** Fondo del mundo INTERIOR: azul casi negro con grilla de plano táctico. */
export const Tactical: React.FC<{t: number; seed?: string}> = ({t, seed = 'a'}) => {
  const ox = (t * 5) % 90, oy = (t * 3) % 90;
  return <g>
    <defs><radialGradient id="tacbg" cx=".5" cy=".46" r=".75"><stop offset="0" stopColor="#0f2620" /><stop offset=".55" stopColor="#07120F" /><stop offset="1" stopColor="#030907" /></radialGradient></defs>
    <rect width={W} height={H} fill="url(#tacbg)" />
    <g stroke="#2f7f74" fill="none">
      {range(14).map(i => <path key={'v' + i} d={`M${i * 90 - ox} 0V${H}`} strokeWidth={i % 4 ? 1.2 : 2} opacity={i % 4 ? .13 : .2} />)}
      {range(23).map(i => <path key={'h' + i} d={`M0 ${i * 90 - oy}H${W}`} strokeWidth={i % 4 ? 1.2 : 2} opacity={i % 4 ? .13 : .2} />)}
      {range(4).flatMap(i => range(6).map(j => <path key={i + '-' + j} d={`M${i * 360 - ox - 9} ${j * 360 - oy}h18M${i * 360 - ox} ${j * 360 - oy - 9}v18`} strokeWidth={2.5} opacity={.45} />))}
      {range(5).map(i => { const cx = rnd(seed + 'c' + i, 0, W), cy = rnd(seed + 'd' + i, 0, H); return range(3).map(j => {
        const pts: P[] = range(11).map(k => { const a = k / 11 * 6.283, r = (110 + j * 60) * rnd(seed + i + 'r' + k, .7, 1.35); return [cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r]; });
        return <path key={i + '.' + j} d={sp(pts, true)} strokeWidth={1.5} opacity={.11} />; }); })}
    </g>
    {range(38).map(i => <circle key={i} cx={rnd(seed + 'x' + i, 0, W) + Math.sin(t * .5 + i) * 14} cy={((rnd(seed + 'y' + i, 0, H) - t * rnd(seed + 's' + i, 5, 18)) % H + H) % H} r={rnd(seed + 'z' + i, 1.2, 3.2)} fill="#7fe0d2" opacity={rnd(seed + 'o' + i, .12, .4)} />)}
  </g>;
};


export const Vignette: React.FC<{o?: number}> = ({o = .6}) => <g>
  <defs><radialGradient id="vig" cx=".5" cy=".48" r=".72"><stop offset=".55" stopColor="#12070c" stopOpacity="0" /><stop offset="1" stopColor="#12070c" stopOpacity={o} /></radialGradient></defs>
  <rect width={W} height={H} fill="url(#vig)" /></g>;

/** Colores de la serie: afuera bordó, adentro negro verdoso, turquesa = funciona, coral = falla o peligro. */
export const C = {out: '#2A1620', in: '#07120F', teal: '#5fe3d3', coral: '#ff6f5e', warm: '#f3e6dc'};
export const PAL = {
  skinA: {fill: '#c28b6d', shade: '#87523f', hi: '#f0c6a6', line: '#4d2a22'},
  skinB: {fill: '#a9704e', shade: '#6f412d', hi: '#dca27c', line: '#40211a'},
  shirt: {fill: '#b9aeb3', shade: '#75656f', hi: '#a8e8e0', line: '#33212b'},
  dark: {fill: '#33232d', shade: '#1f141b', hi: '#6d5563', line: '#12090e'},
  panel: {fill: '#45323c', shade: '#2c1f27', hi: '#7c6370', line: '#170d13'},
  metal: {fill: '#8f8890', shade: '#574e58', hi: '#d6e6e4', line: '#22181f'},
  gold: {fill: '#c39a4a', shade: '#87642c', hi: '#f3dba0', line: '#432e14'},
} satisfies Record<string, Pal>;

/** Cámara 2.5D: cada capa tiene distancia d; al avanzar (z) o moverse (x, y) lo cercano se mueve más. r = giro en grados. */
export type Cam = {x?: number; y?: number; z?: number; r?: number};
export const Layer: React.FC<{cam: Cam; d: number; blur?: number; children: React.ReactNode}> = ({cam: {x = 0, y = 0, z = 0, r = 0}, d, blur, children}) =>
  <g style={blur ? {filter: `blur(${blur}px)`} : undefined} transform={`translate(540 960) rotate(${r}) scale(${d / Math.max(.05, d - z)}) translate(${-540 - x / d} ${-960 - y / d})`}>{children}</g>;

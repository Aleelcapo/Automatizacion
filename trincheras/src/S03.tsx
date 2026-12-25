import React from 'react';
import {Glow, Label, P, Svg, Tactical, clamp, ease, lerp, range, sp} from './kit';

/** Proyección simple (lon, lat) → píxeles. */
export const geo = (lon: number, lat: number): P => [(lon - 1.2) * 171, (53.3 - lat) * 263];
const G = (p: P[]) => p.map(([a, b]) => geo(a, b));
const COAST: P[] = [[-.2, 49.7], [.5, 49.85], [1.08, 49.93], [1.55, 50.2], [1.56, 50.45], [1.6, 50.73], [1.6, 50.87], [1.85, 50.97], [2.37, 51.05], [2.75, 51.15], [2.92, 51.24], [3.2, 51.35], [3.5, 51.46], [3.62, 51.6], [3.95, 51.84], [4.1, 51.98], [4.27, 52.12], [4.55, 52.45], [4.68, 52.8], [4.78, 53.0], [5.0, 53.35], [5.4, 53.6]];
const UK: P[] = [[.4, 50.75], [.95, 50.92], [1.2, 51.08], [1.38, 51.15], [1.42, 51.35], [1.0, 51.37], [.7, 51.5], [1.2, 51.82], [1.58, 52.08], [1.74, 52.48], [1.66, 52.75], [1.3, 52.93], [.8, 52.97], [.4, 53.1]];
/** Frente estabilizado, fines de 1914 (simplificado). */
export const FRONT: P[] = [[2.75, 51.14], [2.87, 51.03], [2.98, 50.88], [2.92, 50.68], [2.78, 50.53], [2.82, 50.3], [2.72, 50.0], [2.77, 49.7], [2.98, 49.57], [3.35, 49.41], [4.07, 49.28], [4.85, 49.2], [5.4, 49.31], [5.55, 48.92], [6.05, 48.92], [6.7, 48.6], [7.0, 48.2], [7.05, 47.85], [7.18, 47.48]];
const BORDERS: P[][] = [
  [[2.54, 51.09], [2.63, 50.8], [3.15, 50.77], [3.28, 50.52], [3.7, 50.31], [4.18, 49.97], [4.82, 50.15], [4.87, 49.8], [5.42, 49.6], [5.82, 49.54]],
  [[5.82, 49.54], [6.36, 49.46], [6.5, 49.8], [6.13, 50.13], [5.75, 49.85], [5.82, 49.54]], [[5.98, 49.48], [5.97, 49.1], [6.3, 48.9], [6.9, 48.58], [7.1, 48.3], [6.98, 47.95], [6.95, 47.5]],
  [[3.37, 51.37], [4.25, 51.37], [5.0, 51.46], [5.5, 51.29], [5.85, 51.15], [5.7, 50.77], [6.02, 50.75], [6.2, 50.5], [6.13, 50.13]], [[6.02, 50.75], [6.1, 51.2], [6.2, 51.5], [6.0, 51.85], [6.8, 51.95], [7.05, 52.3], [7.1, 53.0]], [[8, 47.6], [7.55, 47.57], [6.95, 47.5], [6.9, 47.3], [6.4, 46.8], [6.1, 46.4]],
];
const RIVERS: P[][] = [[[8, 50], [7.6, 50.35], [7.1, 50.75], [6.95, 51.0], [6.6, 51.5], [6.1, 51.85], [5.2, 51.95], [4.2, 51.95]], [[5.4, 48.1], [5.6, 48.7], [5.4, 49.16], [4.95, 49.7], [4.86, 50.45], [5.57, 50.65], [5.9, 51.4], [5.3, 51.75]], [[1.55, 49.1], [2.35, 48.86], [3.4, 48.5], [4.1, 48.2]], [[2.4, 48.82], [3.1, 48.97], [3.95, 49.04], [4.7, 48.7]], [[1.6, 50.18], [2.3, 49.9], [2.95, 49.93], [3.3, 49.85]], [[7.6, 47.6], [7.55, 48.1], [7.8, 48.6], [8.2, 49.1]]];
const CITIES: P[] = [[2.35, 48.86], [4.35, 50.85], [2.89, 50.85], [4.03, 49.25], [5.38, 49.16], [1.85, 50.95], [3.06, 50.63], [6.96, 50.94], [6.18, 48.69], [2.3, 49.89]];

export const Arrow: React.FC<{pts: P[]; c: string; k: number; w?: number; id: string}> = ({pts, c, k, w = 30, id}) => {
  if (k <= .02) return null;
  const N = 40, [a, b, d] = pts, q = (u: number): P => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * d[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * d[1]];
  const L: P[] = [], R: P[] = []; let n: P = [0, 0], e: P = a;
  range(N + 1).forEach(i => { const u = i / N * k, p = q(u), p2 = q(u + .01), dx = p2[0] - p[0], dy = p2[1] - p[1], l = Math.hypot(dx, dy); n = [-dy / l, dx / l]; e = p; const hw = lerp(.22, .5, i / N) * w; L.push([p[0] + n[0] * hw, p[1] + n[1] * hw]); R.unshift([p[0] - n[0] * hw, p[1] - n[1] * hw]); });
  const f: P = [n[1], -n[0]], hs = w * 1.15, head: P[] = [[e[0] + n[0] * hs, e[1] + n[1] * hs], [e[0] + f[0] * w * 1.9, e[1] + f[1] * w * 1.9], [e[0] - n[0] * hs, e[1] - n[1] * hs]];
  const path = 'M' + [...L, ...head, ...R].map(p => p.join(' ')).join('L') + 'Z';
  return <g strokeLinejoin="round"><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={d[0]} y2={d[1]}><stop offset="0" stopColor={c} stopOpacity=".05" /><stop offset=".6" stopColor={c} stopOpacity=".6" /><stop offset="1" stopColor={c} stopOpacity=".9" /></linearGradient></defs>
    <path d={path} fill="none" stroke={c} strokeWidth={22} opacity={.12} /><path d={path} fill={`url(#${id})`} stroke={c} strokeWidth={3.5} /></g>;
};

export const S03: React.FC<{t: number; plain?: boolean; over?: React.ReactNode}> = ({t, plain, over}) => {
  const z = 1 + t * .02, coast = sp(G(COAST)), uk = sp(G(UK)), front = sp(G(FRONT)), fk = ease((t - .25) / 1.2), n = Math.round(20000 * (1 - Math.pow(1 - clamp((t - 1.15) / .9), 3)));
  const sector = sp(G([[2.96, 50.82], [2.92, 50.68], [2.78, 50.53]])), focus = geo(2.9, 50.68), sk = ease((t - 1.0) / .35), lk = ease((t - 1.05) / .25), pu = (t * .9) % 1;
  const en = [[[6.9, 51.3], [5.0, 51.25], [3.45, 50.86]], [[7.3, 50.2], [5.4, 50.45], [3.4, 50.12]], [[7.4, 49.0], [6.3, 49.75], [5.0, 49.52]]] as P[][];
  const al = [[[1.25, 51.0], [1.7, 50.55], [2.45, 50.62]], [[2.05, 48.6], [2.1, 49.2], [2.55, 49.5]], [[4.3, 47.9], [4.2, 48.5], [4.75, 48.88]]] as P[][];
  return <Svg>
    <Tactical t={t} seed="map" />
    <g transform={`translate(${focus[0] + 160} ${focus[1] + 285}) scale(${z}) translate(${-focus[0] - 160} ${-focus[1] - 200})`}>
      <defs><pattern id="sea" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 13H26" stroke="#3f7ea6" strokeWidth={2} opacity={.28} /></pattern><clipPath id="land"><path d={`${coast}L1500 -200V2400H-400V1000Z`} /></clipPath></defs>
      <path d="M-400 -300H1500V2300H-400Z" fill="url(#sea)" />
      {[`${coast}L1500 -200V2400H-400V1000Z`, `${uk}L-300 0V700Z`].map((d, i) => <g key={i}><path d={d} fill="#0e2032" /><path d={d} fill="none" stroke="#5d9cc0" strokeWidth={26} opacity={.07} /></g>)}
      <g clipPath="url(#land)">
        {/* territorio ocupado, detrás del frente */}
        <path d={`${front}L1500 1530V-300H${G([[3.6, 0]])[0][0]}L${geo(3.4, 51.5).join(' ')}Z`} fill="#ff8a3c" opacity={.1 * fk} />
        {BORDERS.map((b, i) => <path key={i} d={sp(G(b))} fill="none" stroke="#7fa8c0" strokeWidth={3} strokeDasharray="14 9" opacity={.38} />)}
        {RIVERS.map((b, i) => <path key={i} d={sp(G(b))} fill="none" stroke="#3f8fc0" strokeWidth={3.5} opacity={.42} />)}
        {range(60).map(i => { const x = 90 + (i * 173) % 1000, y = 640 + (i * 97) % 1250; return <path key={i} d={`M${x} ${y}l9 -13l9 13`} stroke="#6f93a8" strokeWidth={2.2} fill="none" opacity={.22} />; })}
      </g>
      <Glow d={coast} c="#7db9d8" w={3.5} o={.8} draw={ease((t + .4) / 1.2)} /><Glow d={uk} c="#7db9d8" w={3.5} o={.8} />
      {G(CITIES).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={11} fill="none" stroke="#a9cfe0" strokeWidth={2} opacity={.5} /><circle cx={x} cy={y} r={4.5} fill="#cfe6f0" opacity={.8} /></g>)}
      {en.map((a, i) => <Arrow key={i} id={'en' + i} pts={G(a)} c="#ff8a3c" k={ease((t - .35 - i * .12) / .8)} w={44} />)}
      {al.map((a, i) => <Arrow key={i} id={'al' + i} pts={G(a)} c="#4fd6ea" k={ease((t - .6 - i * .12) / .8)} w={34} />)}
      {/* línea del frente: doble trazo, un color por bando */}
      <g transform="translate(7 -3)"><Glow d={front} c="#ff8a3c" w={5} draw={fk} /></g><g transform="translate(-7 3)"><Glow d={front} c="#4fd6ea" w={5} draw={fk} /></g>
      {/* sector británico */}
      {over}{!plain && <><g opacity={sk}><Glow d={sector} c="#ff5a4c" w={10} o={.75 + .25 * Math.sin(t * 5)} /><circle cx={focus[0]} cy={focus[1]} r={40 + pu * 90} fill="none" stroke="#ff5a4c" strokeWidth={5} opacity={1 - pu} /></g>
      <g opacity={lk}>
        <path d={`M${focus[0]} ${focus[1]}L430 420V384`} stroke="#ffc861" strokeWidth={2.5} fill="none" opacity={.75} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - lk} /><circle cx={focus[0]} cy={focus[1]} r={10} fill="#04070d" stroke="#ffc861" strokeWidth={3} />
        <Label x={510} y={356} t={'+' + String(n).replace(/\B(?=(\d{3})+$)/g, '.')} size={92} />
        {/* pie en silueta */}
        <g transform="translate(206 226) scale(.115)"><path d="M250 100L262 860C282 1000 226 1100 226 1268C260 1330 380 1330 500 1304C640 1312 770 1334 930 1310C950 1250 890 1216 800 1190C700 1138 610 1068 548 990C518 900 520 700 530 100Z" fill="#ff5a4c" opacity={.28 + .14 * Math.sin(t * 5)} stroke="#ff5a4c" strokeWidth={34} strokeLinejoin="round" /></g>
      </g></>}
    </g>
  </Svg>;
};

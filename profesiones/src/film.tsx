import React from 'react';
import {C, Label, P, clamp, ease, fade, lerp} from './kit';
/** Ayudas comunes a todas las películas (el astronauta tiene su propia copia). */
export const paso = (T: number, a: number, b: number) => ease((T - a) / (b - a)), lin = (T: number, a: number, b: number) => clamp((T - a) / (b - a));
export const hacerBoca = (DLG: Record<string, [number, number]>, BOCA: Record<string, number[]>) => (k: string, T: number) => { const f = (T - DLG[k][0]) * 30, i = Math.floor(f), b = BOCA[k]; return f < 0 || i >= b.length ? 0 : lerp(b[i], b[i + 1] ?? 0, f - i); };
/** Texto clave con golpe de entrada. */
export const L: React.FC<{T: number; a: number; b: number; t: string; x?: number; y?: number; c?: string; s?: number}> = ({T, a, b, t, x: x0 = 540, y = 1560, c = C.teal, s: s0 = 104}) => { const arriba = y < 480 && x0 < 500, x = arriba ? 432 : x0, s = Math.min(s0, (arriba ? 770 : 980) / (.545 * t.length)); /* arriba deja lugar al medidor */ const o = fade(T, a, b, .18), k = 1 + .25 * (1 - ease((T - a) / .22)); return o > 0 ? <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}><Label x={x} y={y} t={t} c={c} size={s} o={o} /></g> : null; };
export const parp = (T: number, v = .5) => Math.max(0, 1 - Math.abs((T * v) % 1 - .5) / .045);
/** Recorre claves [segundo, valor] con suavizado: cabeza, ojos, manos, niveles. */
export const k = (T: number, q: number[][]) => { let i = 0; while (i < q.length - 2 && T > q[i + 1][0]) i++; const a = q[i], b = q[i + 1]; return lerp(a[1], b[1], ease((T - a[0]) / (b[0] - a[0]))); };
export const corre = (a: P[], b: P[], u: number): P[] => a.map((q, i) => [lerp(q[0], b[i][0], u), lerp(q[1], b[i][1], u)]);
/** Golpe: 1 en t0 y se apaga rápido; para sacudir la cámara. */
export const golpe = (T: number, t0: number, v = 6) => T < t0 ? 0 : Math.exp(-(T - t0) * v);

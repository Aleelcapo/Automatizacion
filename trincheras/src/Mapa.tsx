import React from 'react';
import {feature} from 'topojson-client';
import w50 from 'world-atlas/countries-50m.json';
import w10 from 'world-atlas/countries-10m.json';
import {FONT, P, Tactical} from './kit';
type F = {properties: {name: string}; geometry: {type: string; coordinates: never}};
const load = (w: unknown) => (feature(w as never, (w as {objects: {countries: never}}).objects.countries) as never as {features: F[]}).features;
const D: Record<string, F[]> = {}; const get = (k: '50' | '10') => D[k] ??= load(k === '50' ? w50 : w10);
const my = (la: number) => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI;
export type Proj = {c: P; k: number; at?: P; res?: '50' | '10'};
/** Lon/lat a pantalla (Mercator). c = centro, k = px por grado, at = dónde cae el centro. */
export const pr = ({c, k, at = [540, 960]}: Proj) => ([lo, la]: P): P => [at[0] + (lo - c[0]) * k, at[1] - (my(la) - my(c[1])) * k];
const cache: Record<string, {n: string; d: string}[]> = {};
const paths = (p: Proj) => cache[JSON.stringify(p)] ??= (() => { const g = pr(p), out: {n: string; d: string}[] = []; for (const f of get(p.res ?? '50')) { let d = ''; const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as never as P[][][]; for (const po of polys) for (const r of po) { const q = r.map(g), xs = q.map(v => v[0]), ys = q.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); if (x1 < -900 || x0 > 1980 || y1 < -900 || y0 > 2820 || (x1 - x0 < 2 && y1 - y0 < 2) || r.some((v, i) => i && Math.abs(v[0] - r[i - 1][0]) > 180)) continue; let l: P | null = null; q.forEach((v, i) => { if (!l || Math.abs(v[0] - l[0]) + Math.abs(v[1] - l[1]) > 1.6 || i === q.length - 1) { d += `${l ? 'L' : 'M'}${v[0].toFixed(1)} ${v[1].toFixed(1)}`; l = v; } }); d += 'Z'; } if (d) out.push({n: f.properties.name, d}); } return out; })();
export const Geo: React.FC<{p: Proj; t: number; hi?: Record<string, string>; seed?: string; bg?: boolean; children?: React.ReactNode}> = ({p, t, hi = {}, seed = 'geo', bg = true, children}) => <g>{bg && <Tactical t={t} seed={seed} />}{paths(p).map(({n, d}) => <path key={n} d={d} fill={hi[n] ?? '#10243a'} fillOpacity={hi[n] ? .55 : .95} stroke={hi[n] ?? '#5f93b3'} strokeWidth={hi[n] ? 4 : 2.4} strokeOpacity={hi[n] ? 1 : .8} strokeLinejoin="round" />)}{children}</g>;
export const Pin: React.FC<{at: P; t: number; name?: string; k?: number; c?: string; dx?: number; dy?: number; size?: number; anchor?: 'start' | 'end' | 'middle'}> = ({at: [x, y], t, name, k = 1, c = '#ffc861', dx = 30, dy = 16, size = 46, anchor = 'start'}) => <g opacity={k}>{[0, 1].map(i => { const q = (t * .7 + i / 2) % 1; return <circle key={i} cx={x} cy={y} r={12 + q * 60} fill="none" stroke={c} strokeWidth={4} opacity={1 - q} />; })}<circle cx={x} cy={y} r={12} fill="#fff3cf" stroke={c} strokeWidth={5} />{name && <text x={x + dx} y={y + dy} textAnchor={anchor} fontFamily={FONT} fontWeight={700} fontSize={size} letterSpacing={2} fill={c} stroke="#04070d" strokeWidth={8} paintOrder="stroke">{name}</text>}</g>;

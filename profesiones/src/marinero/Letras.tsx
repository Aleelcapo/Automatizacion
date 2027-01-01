import React from 'react';
import {continueRender, delayRender, getInputProps} from 'remotion';
import '@fontsource/permanent-marker/400.css';
import '@fontsource/anton/400.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import {lerp, rnd} from '../kit';
import {lin} from '../film';
import {resorte} from '../vida';
/** Letras propias de la serie. 1 = papel cortado, 2 = pincel, 3 = limpio. */
export const ESTILO = Number((getInputProps() as {letras?: number}).letras ?? 3);
// las letras se miden para dibujar la línea y el papel: hay que esperar a que estén cargadas
const espera = delayRender('letras'); Promise.all(['700 99px "Barlow Condensed"', '99px Anton', '99px "Permanent Marker"'].map(f => document.fonts.load(f, 'AÑ¿1'))).then(() => continueRender(espera));
type P = {T: number; a: number; b: number; t: string; y?: number; x?: number; s?: number; c?: string; sub?: string; fijo?: boolean};
const ENF = '#ffd23c', PEL = '#ff4a42';
const ancho = (() => { let c: CanvasRenderingContext2D | null = null; return (l: string, f: string, e = 0) => { c ??= document.createElement('canvas').getContext('2d')!; c.font = f; return c.measureText(l).width + e * l.length; }; })();
/** tira de papel con los bordes cortados a mano */
const tira = (w: number, h: number, id: string) => { const n = Math.max(4, Math.round(w / 90)), q: string[] = []; for (let i = 0; i <= n; i++) q.push(`${-w / 2 + w * i / n} ${-h / 2 + rnd(id + 'a' + i, -6, 6)}`); for (let i = n; i >= 0; i--) q.push(`${-w / 2 + w * i / n + (i === n ? 12 : i === 0 ? -10 : 0)} ${h / 2 + rnd(id + 'b' + i, -6, 6)}`); return `M${q.join('L')}Z`; };
export const Letra: React.FC<P> = ({T, a, b, t, y = 400, x = 460, s = 118, c = '#fff', sub, fijo}) => {
  if (T < a || T > b) return null;
  const f = 1 - lin(T, b - .14, b), L = [...t.split('\n').map(l => ({l, k: 1})), ...(sub ? [{l: sub, k: .62}] : [])], id = fijo ? 'fijo' : t;
  let yy = 0;
  if (ESTILO === 1) return <g transform={`translate(${x} ${y - 30})`} opacity={f}>{L.map(({l, k}, i) => {
    const z = s * k * .92, w = ancho(fijo ? '00 s' : l, `${z}px Anton`, 2) + z * .62, h = z * 1.34, cy = yy; yy += h * (k < 1 ? .9 : .97) - (L[i + 1]?.k === .62 ? z * .12 : 0);
    const e = resorte(T, a + i * .1, 10, 13), g = rnd(id + 'g' + i, -2.6, 2.6), papel = k < 1 ? '#16324a' : c === ENF ? '#ffc94d' : c === PEL ? '#e8503f' : '#f6ecd8', tinta = k < 1 || c === PEL ? '#fff6e4' : '#14283a';
    return <g key={i} transform={`translate(${rnd(id + 'x' + i, -16, 16) + (1 - e) * (i % 2 ? 260 : -260)} ${cy}) rotate(${g + (1 - e) * (i % 2 ? 9 : -9)})`} opacity={lin(T, a + i * .1, a + i * .1 + .07)}>
      <path d={tira(w, h, id + i)} transform="translate(7 13)" fill="#05060f" opacity={.42} /><path d={tira(w, h, id + i)} fill={papel} /><path d={`M${-w / 2 + 8} ${h / 2 - 7}H${w / 2 - 2}`} stroke="#000" opacity={.1} strokeWidth={7} />
      <text textAnchor="middle" y={z * .41} fontSize={z} fontFamily="Anton" letterSpacing={2} fill={tinta}>{l}</text></g>; })}</g>;
  if (ESTILO === 2) return <g transform={`translate(${x} ${y}) rotate(-4)`} opacity={f} style={{filter: 'drop-shadow(0 5px 3px rgba(5,6,15,.75)) drop-shadow(0 0 22px rgba(5,6,15,.55))'}}>{L.map(({l, k}, i) => {
    const z = s * k * 1.08, w = ancho(l, `${z}px "Permanent Marker"`), cy = yy; yy += z * (L[i + 1]?.k === .62 ? .95 : .98);
    const u = lin(T, a + i * .14, a + i * .14 + .26), r = lin(T, a + i * .14 + .2, a + i * .14 + .42), q = `pin${id}${i}`.replace(/\W/g, ''), ul = i === t.split('\n').length - 1 && !sub && !fijo;
    return <g key={i}><clipPath id={q}><rect x={-w / 2 - 30} y={cy - z * 1.2} width={(w + 60) * (fijo ? 1 : u)} height={z * 1.7} /></clipPath><text clipPath={`url(#${q})`} textAnchor="middle" y={cy} fontSize={z} fontFamily="Permanent Marker" fill={c === PEL ? '#ff7a5c' : '#fffaf0'}>{l}</text>
      {ul && c !== '#fff' && <path d={`M${-w / 2} ${cy + z * .2}Q${-w * .1} ${cy + z * .08} ${w / 2} ${cy + z * .17}`} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - r} opacity={r > 0 ? 1 : 0} fill="none" stroke={c === PEL ? '#ff7a5c' : '#5fe0d0'} strokeWidth={15} strokeLinecap="round" />}</g>; })}</g>;
  if (ESTILO === 3) return <g transform={`translate(${x} ${y})`} opacity={f}>{L.map(({l, k}, i) => {
    const z = s * k * 1.1, esp = z * .05, w = ancho(fijo ? '00 s' : l, `700 ${z}px "Barlow Condensed"`, esp), cy = yy, last = i === L.length - 1; yy += z * (L[i + 1]?.k === .62 ? .82 : .96);
    const e = lin(T, a + i * .1, a + i * .1 + .22), o = 1 - (1 - e) ** 3, r = 1 - (1 - lin(T, a + .08, a + .42)) ** 3;
    return <g key={i} opacity={lin(T, a + i * .1, a + i * .1 + .12)}><g style={{filter: 'drop-shadow(0 3px 5px rgba(5,6,15,.8)) drop-shadow(0 0 30px rgba(5,6,15,.6))'}}><text textAnchor="middle" x={esp / 2} y={cy + (1 - o) * 40} fontSize={z} fontFamily="Barlow Condensed" fontWeight={700} letterSpacing={esp} fill="#fff">{l}</text>{last && <rect x={-(w + 24) / 2 * r} y={cy + z * .2} width={(w + 24) * r} height={10} rx={5} fill={c === PEL ? '#ff5a4a' : '#5fe0d0'} />}</g></g>; })}</g>;
  return null;
};
/** con {solo: 1} se exportan únicamente las letras, con fondo transparente, para ponerlas sobre el video ya hecho (letras.sh) */
export const SOLO = !!(getInputProps() as {solo?: number}).solo;
export const soloLetras = (svg: React.ReactElement<{children?: React.ReactNode}>, tipos: unknown[]) => !SOLO ? svg : React.cloneElement(svg, {}, React.Children.toArray(svg.props.children).filter(h => React.isValidElement(h) && tipos.includes(h.type)));

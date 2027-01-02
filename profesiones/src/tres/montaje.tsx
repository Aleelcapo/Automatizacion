import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, Vignette, W} from '../kit';
import {k, lin} from '../film';
import {Destello} from '../vida';
import {Redondo} from '../Gente';
import {Letra, SOLO, soloLetras} from '../marinero/Letras';
import {Cam, mas} from '../marinero/Toma';
import {Toma} from './mundo';
/** Armador común de los videos en 3D: cortes con latigazo, golpes de cámara, estela de movimiento, letras y medidor. */
export type Cuadro<E> = {cam: Cam; o?: Partial<Toma>; e: E}; export type Plano<E> = {ini: number; V: (T: number) => Cuadro<E>};
/** [desde, hasta, texto, tamaño, 1 = peligro] */
export type Palabra = [number, number, string, number, number?, number?, number?];
const S = Math.sin, CO = Math.cos;
export const montar3 = <E,>(q: {planos: Plano<E>[]; golpes: [number, number][]; fin: number; dibuja: (o: Toma, e: E, c: HTMLCanvasElement, al: number) => void; letras: Palabra[]; nivel: [number, number][]; icono: React.ReactNode; /** fondos blancos: letras con contorno oscuro */ claro?: boolean; fondo?: string; liquido?: string; vacioEsMalo?: boolean}): React.FC => {
  const {planos: P, golpes: G, fin: FIN} = q, fondo = q.fondo ?? '#05080d', cortes = P.slice(1).map(p => p.ini), en = (T: number) => { let i = P.length - 1; while (i > 0 && T < P[i].ini) i--; return i; };
  const cuadro = (T: number): Cuadro<E> => { const i = en(T), z = P[i].V(T); let c = z.cam; const g = G.reduce((s, [t, a]) => T >= t ? s + a * Math.exp(-(T - t) * 6) * S((T - t) * 52) : s, 0), chico = Math.min(1, Math.hypot(c.a[0] - c.p[0], c.a[1] - c.p[1], c.a[2] - c.p[2]) / 2); c = {...c, p: mas(c.p, [g * .2 * chico, g * .6 * chico, 0]), roll: c.roll + g * 14};
    const lat = (x: number, sg: number) => { const d = T - x; return x > 0 && Math.abs(d) < .13 ? (d < 0 ? 1 : -1) * Math.pow(1 - Math.abs(d) / .13, 2.4) * .85 * sg : 0; }, L = lat(P[i].ini, i % 2 ? 1 : -1) + (P[i + 1] ? lat(P[i + 1].ini, (i + 1) % 2 ? 1 : -1) : 0); if (L) { const x = c.a[0] - c.p[0], y = c.a[2] - c.p[2]; c = {...c, a: [c.p[0] + x * CO(L) - y * S(L), c.a[1], c.p[2] + x * S(L) + y * CO(L)]}; } return {...z, cam: c}; };
  const toma = (T: number): {o: Toma; e: E} => { const z = cuadro(T); return {o: {t: T, cam: z.cam, mar: 0, casco: [0, 0, 0, 0, 0], ...z.o}, e: z.e}; };
  const Mundo: React.FC<{T: number}> = ({T}) => { const ref = useRef<HTMLCanvasElement>(null); useLayoutEffect(() => { const D = 1 / 60, a = cuadro(T).cam, b = cuadro(T + D).cam, dir = (c: Cam) => { const v = [0, 1, 2].map(i => c.a[i] - c.p[i]), l = Math.hypot(...v); return v.map(w => w / l); }, A = dir(a), B = dir(b), ang = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), salto = cortes.some(x => T < x && T + D >= x), n = salto ? 1 : ang > .07 ? 11 : ang > .03 ? 7 : ang > .014 ? 3 : 1; for (let i = 0; i < n; i++) { const z = toma(T + D * .8 * i / n); q.dibuja(z.o, z.e, ref.current!, 1 / (i + 1)); } }); return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} />; };
  const VB = {width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: {position: 'absolute' as const, left: 0, top: 0}};
  const Encima: React.FC<{T: number}> = ({T}) => soloLetras(<svg {...VB}><Vignette o={.45} />{q.letras.map(([a, b, t, s, m, x, y]) => <Letra key={a} T={T} a={a} b={b} t={t} s={s} x={x} y={y} claro={q.claro} {...(m ? {c: '#ff4a42'} : {})} />)}</svg>, [Letra]);
  return () => { const T = useCurrentFrame() / useVideoConfig().fps; if (SOLO) return <AbsoluteFill style={{opacity: 1 - lin(T, FIN - .12, FIN)}}><Encima T={T} /></AbsoluteFill>;
    return <AbsoluteFill style={{background: fondo, overflow: 'hidden'}}><Mundo T={T} /><AbsoluteFill key={T}><Encima T={T} /><svg {...VB}><Destello o={lin(T, FIN - .10, FIN - .02)} c={fondo} /></svg><Redondo t={T} n={k(T, q.nivel)} o={lin(T, 1, 1.3)} vacioEsMalo={q.vacioEsMalo} liquido={q.liquido ?? '#7fdcf0'}>{q.icono}</Redondo></AbsoluteFill></AbsoluteFill>; }; };

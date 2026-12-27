import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cam, P, clamp, ease, lerp} from './kit';

/** corte: seco. portal: zoom al punto `from` del plano anterior. fundido: cruza. barrido: la cámara pega un latigazo en la dirección dada. */
export type Plano = {ini: number; V: React.FC<{T: number}>; tr?: 'corte' | 'portal' | 'fundido' | 'barrido'; from?: P; dir?: P};
const DUR = {corte: [0, 0], portal: [.32, .38], fundido: [.25, .25], barrido: [.16, .2]} as const;

/** Cámara por claves: [segundo, x, y, z, giro]. Suma un pulso leve para que nunca quede quieta. */
export const camara = (T: number, k: [number, number, number, number, number][], vivo = 1): Cam => {
  let i = 0; while (i < k.length - 2 && T > k[i + 1][0]) i++;
  const a = k[i], b = k[Math.min(i + 1, k.length - 1)], u = b === a ? 0 : ease((T - a[0]) / (b[0] - a[0])), v = (j: number) => lerp(a[j], b[j], u);
  return {x: v(1) + vivo * Math.sin(T * .9) * 9, y: v(2) + vivo * Math.sin(T * 1.23 + 1) * 8, z: v(3) + vivo * Math.sin(T * .7) * .008, r: v(4) + vivo * Math.sin(T * .8 + 2) * .45};
};

export const montar = (planos: Plano[], fin: number): React.FC => () => {
  const T = useCurrentFrame() / useVideoConfig().fps;
  return <AbsoluteFill style={{background: '#0b0709', overflow: 'hidden'}}>{planos.map(({ini, V, tr = 'corte', from, dir}, i) => {
    const nx = planos[i + 1], end = nx?.ini ?? fin, [a, b] = DUR[tr], [na, nb] = DUR[nx?.tr ?? 'corte'];
    if (T < ini - a || (nx && T >= end + nb)) return null;
    let transform = '', origin = '50% 50%', mask: string | undefined, opacity = 1, filter: string | undefined;
    if (i && a && T < ini + b) {
      const p = clamp((T - ini + a) / (a + b));
      if (tr === 'portal') { const q = clamp((p - .2) / .8), m = clamp(q / .8), f = from!, r = q < .74 ? lerp(24, 74, q / .74) : lerp(74, 215, ease((q - .74) / .26));
        transform = `translate(${lerp(f[0] - 540, 0, ease(m))}px, ${lerp(f[1] - 960, 0, ease(m))}px) scale(${lerp(.16, 1, 1 - Math.pow(1 - m, 2.2))})`; mask = `radial-gradient(ellipse 50% 50% at 50% 50%, #000 ${r}%, transparent ${r + 24}%)`; opacity = clamp(q * 5); }
      else if (tr === 'fundido') opacity = ease(p);
      else { const e = 1 - Math.pow(1 - p, 3), d = dir!; transform = `translate(${d[0] * 1080 * (1 - e)}px, ${d[1] * 1920 * (1 - e)}px)`; filter = p < .85 ? `blur(${(1 - p) * 16}px)` : undefined; }
    }
    if (nx && na && T > end - na) {
      const p = clamp((T - end + na) / (na + nb));
      if (nx.tr === 'portal') { origin = `${nx.from![0]}px ${nx.from![1]}px`; transform = `scale(${1 + Math.pow(p, 2.1) * 6})`; }
      else if (nx.tr === 'barrido') { const e = 1 - Math.pow(1 - p, 3), d = nx.dir!; transform = `translate(${-d[0] * 1080 * e}px, ${-d[1] * 1920 * e}px)`; filter = `blur(${4 + p * 14}px)`; }
    }
    return <AbsoluteFill key={i} style={{transform, transformOrigin: origin, opacity, filter, maskImage: mask, WebkitMaskImage: mask}}><V T={T} /></AbsoluteFill>;
  })}</AbsoluteFill>;
};

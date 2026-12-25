import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, P, clamp, ease, lerp} from './kit';
import {PLAN} from './plan';
import {S01} from './S01'; import {S02} from './S02'; import {S03} from './S03'; import {S04} from './S04';

/** tr: cómo entra el plano. 'portal' = zoom al punto `from` del plano anterior, donde se abre este. */
type Scene = {C: React.FC<{t: number}>; tr?: 'portal' | 'rise'; from?: P};
export const SCENES: Scene[] = [{C: S01}, {C: S02, tr: 'rise'}, {C: S03, tr: 'portal', from: [372, 512]}, {C: S04, tr: 'portal', from: [276, 772]}];
export const startOf = (i: number) => PLAN.slice(0, i).reduce((a, s) => a + s[1], 0);
const PRE = .4, POST = .5; // segundos de transición antes y después del corte

export const Film: React.FC = () => {
  const T = useCurrentFrame() / FPS;
  return <AbsoluteFill style={{background: '#04070d', overflow: 'hidden'}}>{SCENES.map(({C, tr, from}, i) => {
    const st = startOf(i), end = startOf(i + 1), nx = SCENES[i + 1];
    if (T < st - (i ? PRE : 0) || (nx && T >= end + POST)) return null;
    let transform = '', origin = '50% 50%', mask: string | undefined, opacity = 1;
    if (i && T < st + POST) {
      const p = clamp((T - st + PRE) / (PRE + POST));
      if (tr === 'portal') {
        const q = clamp((p - .22) / .78), m = clamp(q / .78), s = lerp(.16, 1, 1 - Math.pow(1 - m, 2.2)), f = from!; // centro: del foco al medio de la pantalla
        transform = `translate(${lerp(f[0] - 540, 0, ease(m))}px, ${lerp(f[1] - 960, 0, ease(m))}px) scale(${s})`;
        const r = q < .74 ? lerp(24, 74, q / .74) : lerp(74, 215, ease((q - .74) / .26));
        mask = `radial-gradient(ellipse 50% 50% at 50% 50%, #000 ${r}%, transparent ${r + 24}%)`; opacity = clamp(q * 5);
      } else { opacity = ease((p - .3) / .4); }
    }
    if (nx && T > end - PRE) {
      const p = clamp((T - end + PRE) / (PRE + POST));
      if (nx.tr === 'portal') { origin = `${nx.from![0]}px ${nx.from![1]}px`; transform = `scale(${1 + Math.pow(p, 2.1) * 6})`; }
    }
    return <AbsoluteFill key={i} style={{transform, transformOrigin: origin, opacity, maskImage: mask, WebkitMaskImage: mask}}><C t={T - st} /></AbsoluteFill>;
  })}</AbsoluteFill>;
};

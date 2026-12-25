import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, P, clamp, ease, lerp} from './kit';
import {PLAN} from './plan';
import {S01} from './S01'; import {S02} from './S02'; import {S03} from './S03'; import {S04} from './S04'; import {S09} from './S09';
import {S05, S06, S07, S08, S10, S11, S12, S13, S14, S15, S16, S17, S18} from './Parte2';

/** tr: cómo entra el plano. 'portal' = zoom al punto `from` del plano anterior, donde se abre este.
 *  'out' = lo inverso: el plano anterior se achica dentro de `from` del nuevo. 'fade' = fundido corto. */
export type Scene = {C: React.FC<{t: number}>; tr?: 'portal' | 'out' | 'fade'; from?: P};
export const portal = (C: Scene['C'], x: number, y: number): Scene => ({C, tr: 'portal', from: [x, y]}), out = (C: Scene['C'], x: number, y: number): Scene => ({C, tr: 'out', from: [x, y]}), fade = (C: Scene['C']): Scene => ({C, tr: 'fade'});
export const SCENES: Scene[] = [{C: S01}, fade(S02), portal(S03, 372, 512), portal(S04, 276, 772), portal(S05, 600, 1270), portal(S06, 760, 1230), out(S07, 740, 1240), portal(S08, 420, 700), portal(S09, 540, 1560), portal(S10, 860, 1230),
  portal(S11, 540, 620), out(S12, 690, 1010), fade(S13), portal(S14, 560, 1050), portal(S15, 810, 1180), fade(S16), portal(S17, 540, 1040), portal(S18, 540, 1000)];
export const startOf = (i: number) => PLAN.slice(0, i).reduce((a, s) => a + s[1], 0);
/** Arma un video con sus planos y el segundo en que empieza cada uno (el último valor es el final). */
export const makeFilm = (scenes: Scene[], cuts: number[]): React.FC => () => <Play scenes={scenes} cuts={cuts} />;
const PRE = .4, POST = .5; // segundos de transición antes y después del corte

export const Film: React.FC = () => <Play scenes={SCENES} cuts={[...SCENES.keys(), SCENES.length].map(startOf)} />;
const Play: React.FC<{scenes: Scene[]; cuts: number[]}> = ({scenes, cuts}) => {
  const T = useCurrentFrame() / FPS;
  return <AbsoluteFill style={{background: '#04070d', overflow: 'hidden'}}>{scenes.map(({C, tr, from}, i) => {
    const st = cuts[i], end = cuts[i + 1], nx = scenes[i + 1];
    if (T < st - (i ? PRE : 0) || (nx && T >= end + POST)) return null;
    let transform = '', origin = '50% 50%', mask: string | undefined, opacity = 1, z = i;
    const window_ = (m: number, f: P, r: number) => { transform = `translate(${lerp(f[0] - 540, 0, ease(m))}px, ${lerp(f[1] - 960, 0, ease(m))}px) scale(${lerp(.16, 1, 1 - Math.pow(1 - m, 2.2))})`; mask = `radial-gradient(ellipse 50% 50% at 50% 50%, #000 ${r}%, transparent ${r + 24}%)`; };
    const ring = (q: number) => q < .74 ? lerp(24, 74, q / .74) : lerp(74, 215, ease((q - .74) / .26));
    if (i && T < st + POST) {
      const p = clamp((T - st + PRE) / (PRE + POST));
      if (tr === 'portal') { const q = clamp((p - .22) / .78); window_(clamp(q / .78), from!, ring(q)); opacity = clamp(q * 5); }
      else if (tr === 'out') { origin = `${from![0]}px ${from![1]}px`; transform = `scale(${1 + Math.pow(1 - p, 2.1) * 3})`; }
      else opacity = ease((p - .3) / .4);
    }
    if (nx && T > end - PRE) {
      const p = clamp((T - end + PRE) / (PRE + POST));
      if (nx.tr === 'portal') { origin = `${nx.from![0]}px ${nx.from![1]}px`; transform = `scale(${1 + Math.pow(p, 2.1) * 6})`; }
      else if (nx.tr === 'out') { const q = clamp((1 - p - .22) / .78); window_(clamp(q / .78), nx.from!, ring(q)); opacity = clamp(q * 5); z = i + 2; }
    }
    return <AbsoluteFill key={i} style={{transform, transformOrigin: origin, opacity, zIndex: z, maskImage: mask, WebkitMaskImage: mask}}><C t={T - st} /></AbsoluteFill>;
  })}</AbsoluteFill>;
};

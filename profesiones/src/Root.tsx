import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {C, FPS, H, Label, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
import {Arteria, Quirofano} from './cirujano/Planos';
const at = (F: (t: number) => React.ReactElement) => () => F(useCurrentFrame() / FPS);
const muestras = {
  'cirujano-1': at(t => <Quirofano t={t} pres={68} pulso={128} cam={{r: -2}} en={{mira: [11, -2], ceja: 1.3, boca: .6}} />),
  'cirujano-2': at(t => <Arteria t={t} cam={{r: 2}} sangra={1} llena={.3} dedo={0}><Label x={540} y={330} t="5 LITROS" c={C.coral} size={120} /></Arteria>),
  'cirujano-3': at(t => <Arteria t={t} cam={{r: -2}} sangra={1} llena={.12} dedo={1}><Label x={330} y={330} t="PRESIONA" size={112} /></Arteria>),
  'cirujano-4': at(t => <Arteria t={t} cam={{r: -1}} sangra={1} llena={0} dedo={0} pinzas={[1, 1]} sutura={.6} />)};
export const Root = () => <><Composition id="Piloto" component={Piloto} width={W} height={H} fps={FPS} durationInFrames={CUADROS} /><Composition id="Buzo" component={BuzoFilm} width={W} height={H} fps={FPS} durationInFrames={CB} />{Object.entries(muestras).map(([id, F]) => <Composition key={id} id={id} component={F} width={W} height={H} fps={FPS} durationInFrames={180} />)}</>;

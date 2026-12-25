import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {C, FPS, H, Label, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {Agua, Barco, Cuerpo} from './buzo/Planos';
const at = (F: (t: number) => React.ReactElement) => () => F(useCurrentFrame() / FPS);
const muestras = {
  'buzo-1': at(t => <Agua t={t} prof={.7} cam={{r: -4}} p={{boca: .7, ceja: 1.1, mira: [3, -7]}} rot={7}><Label x={300} y={330} t="30 M" c={C.warm} size={120} /></Agua>),
  'buzo-2': at(t => <Barco t={t} cam={{r: 2}} b={{boca: .3, feliz: .8}} c={{boca: 0}} />),
  'buzo-3': at(t => <Cuerpo t={t} cam={{r: 1}} aire={1.06} burb={1}><Label x={540} y={1610} t="BURBUJAS" size={104} c="#eafffb" /></Cuerpo>)};
export const Root = () => <><Composition id="Piloto" component={Piloto} width={W} height={H} fps={FPS} durationInFrames={CUADROS} />{Object.entries(muestras).map(([id, F]) => <Composition key={id} id={id} component={F} width={W} height={H} fps={FPS} durationInFrames={180} />)}</>;

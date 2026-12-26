import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {FPS, H, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
import {Arteria} from './cirujano/Planos';
import {Bandeja, Litros, Manguera} from './cirujano/Extras';
const at = (F: (t: number) => React.ReactElement) => () => F(useCurrentFrame() / FPS);
const muestras = {
  'c1': at(t => <Arteria t={t} cam={{}} sangra={.6} llena={0} dedo={0} corte={1} bisturi={.9} />),
  'c2': at(t => <Litros t={t} cam={{}} ent={1} u={1.6} />),
  'c3': at(t => <Bandeja t={t} cam={{}} no={[1, 1]} />),
  'c4': at(t => <Bandeja t={t} cam={{}} no={[0, 0]} apaga={1} mano={1} />),
  'c5': at(t => <Arteria t={t} cam={{}} sangra={1} llena={.5} dedo={1} aspira={1} />),
  'c6': at(t => <Manguera t={t} cam={{}} cierra={[1, .3]} />),
  'c7': at(t => <Arteria t={t} cam={{}} sangra={1} llena={.2} dedo={0} errA={1} errN={1} />)};
export const Root = () => <><Composition id="Piloto" component={Piloto} width={W} height={H} fps={FPS} durationInFrames={CUADROS} /><Composition id="Buzo" component={BuzoFilm} width={W} height={H} fps={FPS} durationInFrames={CB} />{Object.entries(muestras).map(([id, F]) => <Composition key={id} id={id} component={F} width={W} height={H} fps={FPS} durationInFrames={180} />)}</>;

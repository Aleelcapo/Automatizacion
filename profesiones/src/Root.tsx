import React from 'react';
import {Composition} from 'remotion';
import {C, FPS, H, Label, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
import {CUADROS as CC, Cirujano} from './cirujano/Film';
import {Afuera, Corte, Rostro} from './astronauta/Planos';
const muestras: [string, React.FC][] = [
  ['a1', () => <Afuera t={2} cam={{x: 0, y: 0, z: 0, r: 0}} colega={{}} a={{agua: .3, ceja: 1.1, mira: [8, 4], piernas: .35, brazoI: [[-352, 520], [-520, 760], [-560, 1060]], brazoD: [[352, 520], [640, 700], [640, 330]]}} />],
  ['a2', () => <Corte t={2} cam={{x: 40, y: 60, z: .2}} a={.62}><Label x={540} y={1560} t="EL AGUA NO CAE" c={C.coral} size={104} /></Corte>],
  ['a3', () => <Rostro t={2} cam={{y: -10, z: .12}} a={{agua: .85, ceja: 1.3, blink: .55, boca: 0, mira: [-4, 3]}}><Label x={540} y={300} t="CASI NO VES" c={C.coral} size={112} /></Rostro>],
];
const videos: [string, React.FC, number][] = [['Piloto', Piloto, CUADROS], ['Buzo', BuzoFilm, CB], ['Cirujano', Cirujano, CC]];
export const Root = () => <>{videos.flatMap(([id, F, n]) => [1, 2].map((k) => <Composition key={id + k} id={k === 2 ? id + '60' : id} component={F} width={W} height={H} fps={FPS * k} durationInFrames={n * k} />))}{muestras.map(([id, F]) => <Composition key={id} id={id} component={F} width={W} height={H} fps={30} durationInFrames={1} />)}</>;

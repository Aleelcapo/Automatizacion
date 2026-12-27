import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
import {CUADROS as CC, Cirujano} from './cirujano/Film';
const videos: [string, React.FC, number][] = [['Piloto', Piloto, CUADROS], ['Buzo', BuzoFilm, CB], ['Cirujano', Cirujano, CC]];
export const Root = () => <>{videos.flatMap(([id, F, n]) => [1, 2].map((k) => <Composition key={id + k} id={k === 2 ? id + '60' : id} component={F} width={W} height={H} fps={FPS * k} durationInFrames={n * k} />))}</>;

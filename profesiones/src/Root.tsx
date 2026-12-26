import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
import {CUADROS as CC, Cirujano} from './cirujano/Film';
const videos: [string, React.FC, number][] = [['Piloto', Piloto, CUADROS], ['Buzo', BuzoFilm, CB], ['Cirujano', Cirujano, CC]];
export const Root = () => <>{videos.map(([id, F, n]) => <Composition key={id} id={id} component={F} width={W} height={H} fps={FPS} durationInFrames={n} />)}</>;

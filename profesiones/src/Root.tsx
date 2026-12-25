import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
export const Root = () => <><Composition id="Piloto" component={Piloto} width={W} height={H} fps={FPS} durationInFrames={CUADROS} /><Composition id="Buzo" component={BuzoFilm} width={W} height={H} fps={FPS} durationInFrames={CB} /></>;

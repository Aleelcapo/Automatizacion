import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
export const Root = () => <Composition id="Piloto" component={Piloto} width={W} height={H} fps={FPS} durationInFrames={CUADROS} />;

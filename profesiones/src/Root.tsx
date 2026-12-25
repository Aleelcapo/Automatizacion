import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {FPS, H, W} from './kit';
import {Cabina} from './piloto/Cabina'; import {Avion} from './piloto/Avion'; import {Helice} from './piloto/Helice';
const at = (C: React.FC<{t: number}>) => () => <C t={useCurrentFrame() / FPS} />;
const planos = {'piloto-cabina': at(Cabina), 'piloto-avion': at(Avion), 'piloto-helice': at(Helice)};
export const Root = () => <>{Object.entries(planos).map(([id, C]) => <Composition key={id} id={id} component={C} width={W} height={H} fps={FPS} durationInFrames={180} />)}</>;

import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {FPS, H, W} from './kit';
import {S02} from './S02';
import {S04} from './S04';
import {S09} from './S09';
const at = (C: React.FC<{t: number}>) => () => <C t={useCurrentFrame() / FPS} />;
const shots = {'S02-escena': at(S02), 'S04-corte': at(S04), 'S09-interior': at(S09)};
export const Root = () => <>{Object.entries(shots).map(([id, C]) => <Composition key={id} id={id} component={C} width={W} height={H} fps={FPS} durationInFrames={180} />)}</>;

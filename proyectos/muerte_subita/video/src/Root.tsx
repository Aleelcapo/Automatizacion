import React from 'react';
import { Composition } from 'remotion';
import { Look } from './Look';

export const Root: React.FC = () => (
  <>
    <Composition id="Look" component={Look} durationInFrames={120} fps={30} width={1080} height={1920}
      defaultProps={{ angle: 0, theme: 'rojo' }} />
  </>
);

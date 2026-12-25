import React from 'react';
import {Still} from 'remotion';
import {Bombeo} from './escenarios/Bombeo';
import {Central} from './escenarios/Central';
import {LaminaCelulas, LaminaPersonas} from './laminas/Laminas';

const t = {width: 1080, height: 1920};
export const Root: React.FC = () => (
  <>
    <Still id="1-celulas" component={LaminaCelulas} {...t} />
    <Still id="2-personas" component={LaminaPersonas} {...t} />
    <Still id="3-central-de-control" component={Central} {...t} />
    <Still id="4-estacion-de-bombeo" component={Bombeo} {...t} />
  </>
);

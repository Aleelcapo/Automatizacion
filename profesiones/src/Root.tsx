import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './kit';
import {CUADROS, Piloto} from './piloto/Film';
import {BuzoFilm, CUADROS as CB} from './buzo/Film';
import {CUADROS as CC, Cirujano} from './cirujano/Film';
import {Astronauta, CUADROS as CA} from './astronauta/Film';
import {Cocinero, CUADROS as CK} from './cocinero/Film';
import {CUADROS as CS, Salvavidas} from './salvavidas/Film';
import {CUADROS as CH, Helicoptero} from './helicoptero/Film';
import {CUADROS as CMQ, Maquinista} from './maquinista/Film';
import {CUADROS as CPR, Paracaidista} from './paracaidista/Film';
import {CUADROS as CCM, Camionero} from './camionero/Film';
import {CUADROS as CCT, Controlador} from './controlador/Film';
import {CUADROS as CMN, Minero} from './minero/Film';
import {CUADROS as CMR, Marinero} from './marinero/Film';
const videos: [string, React.FC, number][] = [['Piloto', Piloto, CUADROS], ['Buzo', BuzoFilm, CB], ['Cirujano', Cirujano, CC], ['Astronauta', Astronauta, CA], ['Cocinero', Cocinero, CK], ['Salvavidas', Salvavidas, CS], ['Helicoptero', Helicoptero, CH], ['Maquinista', Maquinista, CMQ], ['Paracaidista', Paracaidista, CPR], ['Camionero', Camionero, CCM], ['Controlador', Controlador, CCT], ['Minero', Minero, CMN], ['Marinero', Marinero, CMR]];
/** Cada video sale en dos versiones: Nombre (30 cuadros/s, para revisar) y Nombre60 (la final). */
export const Root = () => <>{videos.flatMap(([id, F, n]) => [1, 2].map((k) => <Composition key={id + k} id={k === 2 ? id + '60' : id} component={F} width={W} height={H} fps={FPS * k} durationInFrames={n * k} />))}</>;

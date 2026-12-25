import React from 'react';
import {C, Lienzo, T, Texto, caja} from '../estilo';
import {Blanco, Neurona, Rojo, Rotulo, Zetas} from '../personajes/Celulas';
import {Humano} from '../personajes/Humano';

export const LaminaCelulas: React.FC = () => (
  <Lienzo fondo="#FFE9C2">
    <Texto x={540} y={118} t={84}>LOS QUE TRABAJAN</Texto>
    {[['#FF9C8A', 160], ['#8FC7F5', 740], ['#B9A2F7', 1320]].map(([c, y]) => <g key={y}><path d={caja(36, +y, 1008, 556, 34)} fill={c as string} stroke={T} strokeWidth={9} /><path d={`M40 ${+y + 440}H1040`} stroke={T} strokeWidth={6} opacity={0.35} /></g>)}
    <Rotulo x={600} y={186} nombre="RULO" rol="glóbulo rojo repartidor" color="#F2402F" />
    <Rojo x={250} y={664} s={1.1} carga paso={0.8} mira={1} />
    <Rojo x={520} y={650} s={0.64} animo="cansado" oxigeno={false} paso={0.6} /><Rojo x={722} y={650} s={0.64} animo="alarmado" paso={-0.6} /><Rojo x={924} y={650} s={0.64} animo="dormido" /><Zetas x={950} y={452} s={0.5} />
    <Rotulo x={600} y={766} nombre="BLANCA" rol="glóbulo blanco guardia" color="#2F6FB5" />
    <Blanco x={256} y={1240} s={1.05} paso={0.5} mira={1} />
    <Blanco x={620} y={1230} s={0.68} animo="enojado" paso={-0.5} /><Blanco x={885} y={1230} s={0.68} animo="dormido" giro={-5} /><Zetas x={915} y={1000} s={0.42} />
    <Rotulo x={600} y={1346} nombre="NINA" rol="neurona mensajera" color="#FFC933" />
    <Neurona x={325} y={1826} s={1.02} paso={0.8} mira={1} />
    <Neurona x={690} y={1814} s={0.68} animo="alarmado" paso={0.6} /><Neurona x={935} y={1814} s={0.68} animo="cansado" sobre={false} />
  </Lienzo>
);
export const LaminaPersonas: React.FC = () => (
  <Lienzo fondo="#BFE8E0">
    <Texto x={540} y={118} t={84}>LA GUARDIA</Texto>
    <rect x={-10} y={1080} width={1100} height={850} fill="#8FCFC6" stroke={T} strokeWidth={9} />
    <Humano tipo="medico" x={270} y={1190} s={1.34} mira={1} />
    <Humano tipo="paciente" x={765} y={1190} s={1.34} animo="cansado" giro={6} paso={0.5} mira={-1} />
    <Rotulo x={90} y={1240} nombre="VOS" rol="primer día como médico" color="#2FB5A8" />
    <Rotulo x={590} y={1240} nombre="EL PACIENTE" rol="24 horas despierto" color="#F28A2E" />
    {(['feliz', 'alarmado', 'cansado'] as const).map((a, i) => <Humano key={a} tipo="medico" x={110 + i * 165} y={1640} s={0.58} animo={a} soloCabeza />)}
    {(['cansado', 'enojado', 'dormido'] as const).map((a, i) => <Humano key={a} tipo="paciente" x={640 + i * 165} y={1640} s={0.58} animo={a} soloCabeza />)}
  </Lienzo>
);

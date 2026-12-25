import React from 'react';
import {C, Cartel, Flecha, Forma, Lienzo, Miembro, O, T, Texto, caja} from '../estilo';
import {CajaO2, Rojo} from '../personajes/Celulas';

const H = C.corazon;
const corazon = 'M540 660C450 500 130 520 130 800C130 1040 380 1170 540 1300C700 1170 950 1040 950 800C950 520 630 500 540 660Z';

/** Estación de bombeo = corazón, visto de frente: su lado derecho queda a la izquierda de la pantalla.
 *  Izquierda: sangre con poco oxígeno, del cuerpo a los pulmones. Derecha: con oxígeno, de los pulmones al cuerpo. */
export const Bombeo: React.FC<{latido?: number; presion?: number}> = ({latido = 0, presion = 0.6}) => (
  <Lienzo fondo={H.fondo}>
    <g fill="none" stroke={H.oscuro} strokeWidth={8} opacity={0.7}>
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M0 ${120 + i * 160}H1080M${i % 2 ? 120 : 300} ${120 + i * 160}v160M${i % 2 ? 960 : 780} ${120 + i * 160}v160`} />)}
    </g>
    {/* caños de salida */}
    <Miembro d="M350 760V560Q350 470 260 470H-60" w={92} color="#A32B55" />
    <Miembro d="M730 760V560Q730 470 820 470H1140" w={92} color="#F2402F" />
    {[[300, '#A32B55'], [780, '#F2402F']].map(([x, c]) => <path key={x as number} d={caja(+x - 22, 408, 44, 124, 10)} fill={c as string} stroke={T} strokeWidth={9} />)}
    <Flecha x={130} y={470} giro={180} s={0.95} /><Flecha x={950} y={470} s={0.95} />
    {/* cartel */}
    <Cartel x={540} y={235} w={830} h={210} cuelga={150} color={C.papel} sombra={C.papelS}>
      <Texto x={490} y={268} t={150} color={C.alarma} borde={14}>PRESIÓN</Texto>
      <Flecha x={862} y={214} giro={-90} color={C.alarma} s={1.15} />
      <Texto x={540} y={322} t={41} dato>sube un poco, aunque estés quieto</Texto>
    </Cartel>
    {/* piso */}
    <rect x={-10} y={1440} width={1100} height={490} fill={H.oscuro} stroke={T} strokeWidth={9} />
    <path d="M0 1610H1080M0 1790H1080M290 1445L170 1920M790 1445L910 1920" stroke={H.fondo} strokeWidth={7} />
    {/* la máquina */}
    <path d="M300 1150V1450M780 1150V1450" stroke={T} strokeWidth={74} /><path d="M300 1150V1440M780 1150V1440" stroke="#8F86B5" strokeWidth={56} />
    <g transform={`translate(540 900) scale(${1 + latido * 0.05}) translate(-540 -900)`}>
      <Forma d={corazon} color={H.claro} sombra="#D93E5E" dx={-26} dy={-26} grosor={13}>
        <path d="M540 400H60V1400H540Z" fill="#C63A66" /><path d="M200 640Q160 700 160 790" fill="none" stroke="#E8789A" strokeWidth={22} strokeLinecap="round" />
        <path d="M850 620Q910 680 914 780" fill="none" stroke="#FFB3B8" strokeWidth={22} strokeLinecap="round" />
      </Forma>
      <path d="M540 662V1296" stroke={T} strokeWidth={34} /><path d="M540 668V1288" stroke={H.palido} strokeWidth={15} />
      {[[345, 735, 98], [735, 735, 98], [385, 985, 112], [695, 985, 112]].map(([x, y, r], i) => {
        const oxi = i % 2 === 1;
        return (
          <g key={i}>
            <clipPath id={'ojo' + i}><circle cx={x} cy={y} r={r} /></clipPath>
            <circle cx={x} cy={y} r={r + 17} fill="#C9C3E0" stroke={T} strokeWidth={9} />
            {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={x + Math.cos(k * 1.047 + 0.5) * (r + 8)} cy={y + Math.sin(k * 1.047 + 0.5) * (r + 8)} r={5} fill={T} />)}
            <g clipPath={`url(#ojo${i})`}>
              <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={oxi ? '#FFD9C9' : '#E3A9C4'} />
              <Rojo x={x - 26} y={y + (i > 1 ? 92 : 98)} s={0.6} oxigeno={oxi} animo={i === 2 ? 'cansado' : 'feliz'} paso={0.8} espejo={oxi} />
              <Rojo x={x + 88} y={y + 120} s={0.6} oxigeno={oxi} paso={-0.5} espejo={oxi} />
            </g>
            <circle cx={x} cy={y} r={r} fill="none" stroke={T} strokeWidth={9} />
            <path d={`M${x - r * 0.6} ${y - r * 0.45}Q${x - r * 0.4} ${y - r * 0.72} ${x - r * 0.1} ${y - r * 0.78}`} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
          </g>
        );
      })}
      {/* válvulas */}
      {[365, 715].map((x) => <Flecha key={x} x={x} y={854} giro={90} s={0.62} color="#fff" />)}
    </g>
    {/* manómetro */}
    <g transform="translate(540 1250)">
      <path d="M0 100V260" stroke={T} strokeWidth={46} /><path d="M0 100V256" stroke="#8F86B5" strokeWidth={30} />
      <circle r={128} fill={C.amarillo} stroke={T} strokeWidth={11} /><circle r={102} fill={C.papel} stroke={T} strokeWidth={8} />
      <path d="M-74 34A81 81 0 0 1 28 -76" fill="none" stroke={C.verde} strokeWidth={22} /><path d="M28 -76A81 81 0 0 1 74 34" fill="none" stroke="#FF9A3D" strokeWidth={22} />
      <g transform={`rotate(${-120 + presion * 240})`}><path d="M-9 14L0 -74L9 14Z" fill={T} stroke={T} strokeWidth={6} strokeLinejoin="round" /></g><circle r={15} fill={T} />
      <Texto x={0} y={70} t={30}>PRESIÓN</Texto>
    </g>
    {/* nombres de los caños */}
    {[[190, 'A LOS PULMONES', 320], [905, 'AL CUERPO', 250]].map(([x, t, w]) => <g key={x as number}><path d={caja(+x - +w / 2, 552, +w, 62, 12)} fill={T} /><Texto x={+x} y={597} t={39} color="#fff">{t}</Texto></g>)}
    <path d={caja(20, 1190, 260, 62, 12)} fill={T} /><Texto x={150} y={1235} t={39} color="#fff">DEL CUERPO</Texto>
    <path d={caja(716, 1190, 350, 62, 12)} fill={T} /><Texto x={891} y={1235} t={39} color="#fff">DE LOS PULMONES</Texto>
    {/* repartidores */}
    <Rojo x={135} y={1650} s={0.84} oxigeno={false} animo="cansado" paso={0.8} mira={1} />
    <Rojo x={385} y={1740} s={0.92} oxigeno={false} animo="feliz" paso={-0.7} mira={1} />
    <Rojo x={690} y={1760} s={0.92} carga animo="alarmado" paso={0.8} espejo />
    <Rojo x={940} y={1670} s={0.84} carga animo="feliz" paso={-0.7} espejo mira={1} />
  </Lienzo>
);

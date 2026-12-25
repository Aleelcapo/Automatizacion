import React from 'react';
import {C, Cartel, Flecha, Forma, Lienzo, Miembro, O, T, Texto, caja, elipse, ondulado} from '../estilo';
import {Neurona, Sobre, Zetas} from '../personajes/Celulas';

const B = C.cerebro;
const Pila: React.FC<{x: number; y: number; n: number}> = ({x, y, n}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const dx = ((i * 37) % 23) - 11;
    return <g key={i} transform={`translate(${x + dx} ${y - i * 24})`}>
      <path d="M-74 0L-58 -26H70L84 0Z" fill={C.papel} stroke={T} strokeWidth={O} strokeLinejoin="round" />
      <path d="M-74 0H84V8H-74Z" fill={C.papelS} stroke={T} strokeWidth={5} strokeLinejoin="round" />
    </g>;
  })}</g>
);

const CORTEZA = 'M120 830C40 800 30 690 90 640C70 550 150 470 230 480C260 390 370 350 440 390C500 330 620 330 670 385C750 350 850 400 865 470C950 480 1010 570 985 650C1050 710 1030 830 950 860C900 930 800 920 760 890C720 950 620 960 570 930C520 1010 400 1020 350 970C270 1010 170 960 180 890C140 890 120 860 120 830Z';
/** Central de control = cerebro. nivel 0..1 mueve el medidor de cansancio. */
export const Central: React.FC<{nivel?: number}> = ({nivel = 0.88}) => (
  <Lienzo fondo={B.fondo}>
    {/* pared con pliegues de corteza */}
    <g fill="none" stroke={B.oscuro} strokeWidth={16} strokeLinecap="round" opacity={0.55}>
      <path d="M-20 420q90 -60 130 20t-50 110M1100 460q-80 -70 -140 0t40 120M-10 780q90 -10 80 80t-90 70M1090 820q-90 0 -80 80t90 80M-10 1090q70 -30 110 30M1090 1120q-60 -40 -110 20M60 120q60 70 140 10M1020 110q-60 90 -150 20" />
    </g>
    {/* ventanal con forma de cerebro de perfil: tronco, cerebelo y corteza */}
    <Forma d="M600 940H760L735 1130H625Z" color={B.medio} sombra={B.fondo} grosor={10} />
    <Forma d={ondulado(815, 965, 175, 105, 12, 0.07)} color="#8B70E0" sombra={B.medio} grosor={10}>
      <path d="M640 930Q810 900 990 940M640 965Q810 945 990 975M650 1000Q810 990 980 1010" fill="none" stroke={B.fondo} strokeWidth={9} />
    </Forma>
    <Forma d={CORTEZA} color={B.claro} sombra={B.medio} dx={-14} dy={-22} grosor={11} />
    <g fill="none" stroke={B.fondo} strokeWidth={11} strokeLinecap="round" opacity={0.75}>
      <path d="M110 640q60 -10 66 40t50 20M250 470q0 50 52 46M390 400q-20 46 26 66t30 30M560 385q36 30 0 66M720 420q-40 26 -10 62t-20 40M850 520q-56 0 -60 46M968 660q-50 -20 -76 20M950 820q-50 10 -70 -30M90 800q50 -20 80 16M200 920q30 -40 70 -14M390 975q10 -40 60 -30M590 935q30 -30 70 -6" />
    </g>
    <clipPath id="vent"><path d={elipse(530, 690, 325, 205)} /></clipPath>
    <g clipPath="url(#vent)">
      <rect x={150} y={450} width={780} height={560} fill={C.noche} />
      <circle cx={700} cy={590} r={48} fill="#FFF1B8" /><circle cx={721} cy={577} r={43} fill={C.noche} />
      {[[300, 610], [400, 540], [520, 575], [610, 530], [840, 690], [460, 640]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#fff" />)}
      {[[190, 740, 110], [300, 670, 96], [396, 760, 120], [516, 690, 100], [616, 750, 110], [726, 700, 96], [822, 780, 90]].map(([x, y, w], i) => (
        <g key={x}><rect x={x} y={y} width={w} height={300} fill={['#3A3F8F', '#2D3178', '#474CA3'][i % 3]} stroke={T} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((f) => [0, 1, 2].map((c) => <rect key={f + '-' + c} x={x + 14 + c * ((w - 28) / 3)} y={y + 20 + f * 42} width={(w - 28) / 3 - 9} height={25} fill={C.amarillo} />))}</g>
      ))}
    </g>
    <path d={elipse(530, 690, 325, 205)} fill="none" stroke={T} strokeWidth={10} />
    <path d="M530 487V893" stroke={T} strokeWidth={26} /><path d="M530 487V893" stroke={B.palido} strokeWidth={10} />
    {/* cartel principal */}
    <Cartel x={540} y={245} w={850} h={210} cuelga={160}>
      <Texto x={540} y={270} t={142}>ADENOSINA</Texto>
      <Texto x={540} y={324} t={43} dato>se acumula: tu cuerpo pide dormir</Texto>
    </Cartel>
    {/* piso */}
    <rect x={-10} y={1370} width={1100} height={560} fill={B.oscuro} stroke={T} strokeWidth={9} />
    <path d="M0 1500H1080M0 1680H1080M250 1375L130 1920M540 1375V1920M830 1375L950 1920" stroke={B.fondo} strokeWidth={7} />
    {/* consola */}
    <Forma d="M110 1140H970L1030 1420H50Z" color={B.medio} sombra={B.fondo} dx={0} dy={-60} grosor={10} />
    <path d={caja(80, 1090, 920, 66, 20)} fill={B.palido} stroke={T} strokeWidth={9} />
    <g>
      <path d="M390 1240A150 150 0 0 1 690 1240Z" fill={C.papel} stroke={T} strokeWidth={10} strokeLinejoin="round" transform="translate(0 -20)" />
      {[['#3DBE8B', 180, 240], [C.amarillo, 240, 300], [C.alarma, 300, 360]].map(([c, a, b]) => {
        const p = (g: number, r: number) => `${540 + Math.cos((g * Math.PI) / 180) * r} ${1214 + Math.sin((g * Math.PI) / 180) * r}`;
        return <path key={c as string} d={`M${p(+a, 118)}A118 118 0 0 1 ${p(+b, 118)}`} fill="none" stroke={c as string} strokeWidth={36} />;
      })}
      <g transform={`rotate(${-90 + nivel * 180} 540 1212)`}><path d="M530 1212L540 1098L550 1212Z" fill={T} stroke={T} strokeWidth={8} strokeLinejoin="round" /></g>
      <circle cx={540} cy={1210} r={18} fill={T} />
      <path d={caja(392, 1240, 296, 62, 12)} fill={T} /><Texto x={540} y={1286} t={42} color="#fff">CANSANCIO</Texto>
    </g>
    {[[180, C.alarma], [250, C.verde], [320, C.amarillo], [760, C.oxigeno], [830, C.amarillo]].map(([x, c]) => <g key={x as number}><ellipse cx={+x} cy={1226} rx={27} ry={18} fill={T} /><ellipse cx={+x} cy={1214} rx={25} ry={17} fill={c as string} stroke={T} strokeWidth={6} /></g>)}
    {/* alarma encendida */}
    <g transform="translate(190 1092)"><path d="M-46 0V-34Q-46 -80 0 -80Q46 -80 46 -34V0Z" fill={C.alarma} stroke={T} strokeWidth={9} strokeLinejoin="round" /><path d="M-22 -30Q-22 -56 0 -58" fill="none" stroke="#FFB3A8" strokeWidth={9} strokeLinecap="round" />
      <path d="M-74 -78L-104 -104M0 -106V-142M74 -78L104 -104" stroke={C.amarillo} strokeWidth={13} strokeLinecap="round" /></g>
    {/* taza que tapa el aviso */}
    <g transform="translate(872 1092)">
      <g transform="rotate(6)"><path d={caja(-150, -196, 190, 160, 12)} fill={C.papel} stroke={T} strokeWidth={8} /><Texto x={-80} y={-138} t={46} color={C.alarma}>¡A DOR</Texto><Texto x={-92} y={-88} t={46} color={C.alarma}>MIR!</Texto></g>
      <Miembro d="M66 -100Q120 -104 112 -62Q104 -30 60 -34" w={16} color="#E9EDFB" />
      <Forma d="M-74 -132H74L62 -10Q58 0 46 0H-46Q-58 0 -62 -10Z" color="#fff" sombra="#C9CFEA" dx={-18} dy={0} grosor={9} />
      <ellipse cx={0} cy={-132} rx={74} ry={18} fill="#6B3A1E" stroke={T} strokeWidth={9} />
      <Texto x={0} y={-50} t={44}>CAFÉ</Texto>
      <path d="M-24 -170q-18 -24 0 -46t0 -44M22 -170q-18 -24 0 -46t0 -44" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    </g>
    {/* avisos y mensajeras */}
    <Pila x={100} y={1570} n={8} /><Pila x={985} y={1560} n={5} />
    <Neurona x={330} y={1665} s={0.95} animo="cansado" paso={0.7} mira={1} />
    <Neurona x={765} y={1680} s={1} animo="alarmado" paso={-0.6} mira={1} espejo />
    <Pila x={200} y={1850} n={4} />
    <Neurona x={560} y={1850} s={0.82} animo="dormido" sobre={false} giro={-7} /><Zetas x={640} y={1690} s={0.6} />
    <Sobre x={790} y={1800} giro={-18} /><Sobre x={940} y={1850} giro={22} />
  </Lienzo>
);

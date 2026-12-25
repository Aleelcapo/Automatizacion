import React from 'react';
import {C, Forma, Miembro, O, T, caja} from '../estilo';
import {Animo, Cara} from './Cara';

/** Persona de unos 620 de alto. Origen = piso, entre los pies. */
export const Humano: React.FC<{tipo: 'medico' | 'paciente'; x: number; y: number; s?: number; animo?: Animo; giro?: number; paso?: number; soloCabeza?: boolean; mira?: number}> = ({
  tipo, x, y, s = 1, animo = 'feliz', giro = 0, paso = 0, soloCabeza, mira,
}) => {
  const med = tipo === 'medico';
  const piel = med ? '#D9955F' : '#F6C49A', pielS = med ? '#B87443' : '#DC9C70';
  const pelo = med ? '#3A2440' : '#8A4B25', peloC = med ? '#523661' : '#A9622F';
  const ropa = med ? '#2FB5A8' : '#F28A2E', ropaS = med ? '#1F8A82' : '#CB6A18';
  const pant = med ? ropa : '#4D6FB3';
  const cabeza = (
    <g transform={soloCabeza ? 'translate(0 460)' : `rotate(${giro * -0.8} 0 -370)`}>
      {med
        ? <path d="M-122 -470Q-136 -620 0 -622Q136 -620 122 -470Q128 -410 96 -396H-96Q-128 -410 -122 -470Z" fill={pelo} stroke={T} strokeWidth={O} />
        : null}
      {[-1, 1].map((l) => <circle key={l} cx={l * 104} cy={-458} r={22} fill={pielS} stroke={T} strokeWidth={O} />)}
      <Forma d="M-104 -490Q-104 -588 0 -588Q104 -588 104 -490V-450Q100 -366 0 -364Q-100 -366 -104 -450Z" color={piel} sombra={pielS} dx={-14} dy={-10} />
      <Cara x={0} y={-470} s={1.08} sep={39} animo={animo} piel={piel} mira={mira} />
      <path d="M-7 -444Q8 -432 12 -448" fill="none" stroke={T} strokeWidth={6} strokeLinecap="round" />
      {med
        ? <Forma d="M-116 -478Q-128 -604 -20 -618Q112 -632 118 -478Q100 -494 92 -536Q30 -524 -34 -558Q-62 -520 -92 -520Q-104 -500 -116 -478Z" color={peloC} sombra={pelo} dx={-8} dy={-14} />
        : <Forma d="M-112 -486Q-132 -560 -96 -590L-108 -624L-62 -608L-46 -652L-6 -614L34 -656L46 -608L98 -626L94 -584Q130 -556 112 -486Q98 -520 84 -540L54 -524L28 -550L-8 -526L-40 -552L-66 -526L-90 -534Q-104 -514 -112 -486Z" color={peloC} sombra={pelo} dx={-8} dy={-14} />}
    </g>
  );
  if (soloCabeza) return <g transform={`translate(${x} ${y}) scale(${s})`}>{cabeza}</g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={16} fill={T} opacity={0.35} />
      <g transform={`rotate(${giro})`}>
        {[-1, 1].map((l) => {
          const px = l * 42 + l * paso * 30;
          return <g key={l}><Miembro d={`M${l * 36} -190L${px} -34`} w={44} color={pant} />
            <path d={`M${px - 30} 0Q${px - 32} -36 ${px} -34Q${px + 38} -30 ${px + 40} 0Z`} fill={med ? '#fff' : C.alarma} stroke={T} strokeWidth={O} strokeLinejoin="round" /></g>;
        })}
        {/* brazo de atrás */}
        {med ? <Miembro d="M78 -330Q128 -270 112 -196" w={42} color="#fff" /> : <Miembro d="M78 -330Q150 -290 168 -360" w={42} color={ropa} />}
        <circle cx={med ? 110 : 170} cy={med ? -168 : -388} r={23} fill={piel} stroke={T} strokeWidth={O} />
        <Forma d="M-58 -368H58Q98 -360 98 -310L90 -172H-90L-98 -310Q-98 -360 -58 -368Z" color={ropa} sombra={ropaS} dx={-16} dy={-10} />
        {med ? (
          <g>
            <path d="M-34 -368L0 -318L34 -368Z" fill={piel} stroke={T} strokeWidth={O} strokeLinejoin="round" />
            <path d="M-60 -370Q-104 -360 -104 -308L-108 -122H-34L-44 -290Z" fill="#fff" stroke={T} strokeWidth={O} strokeLinejoin="round" />
            <path d="M60 -370Q104 -360 104 -308L108 -122H34L44 -290Z" fill="#E1E3F2" stroke={T} strokeWidth={O} strokeLinejoin="round" />
            <path d="M-46 -366Q-52 -270 -6 -262Q44 -270 46 -366" fill="none" stroke={T} strokeWidth={15} />
            <path d="M-46 -366Q-52 -270 -6 -262Q44 -270 46 -366" fill="none" stroke="#5B6BE0" strokeWidth={5} />
            <path d="M-6 -262V-230" stroke={T} strokeWidth={13} /><circle cx={-6} cy={-218} r={17} fill="#C9D2EE" stroke={T} strokeWidth={O} />
            <path d={caja(56, -264, 36, 46, 6)} fill={C.amarillo} stroke={T} strokeWidth={5} />
          </g>
        ) : (
          <g>
            <path d="M-60 -372Q0 -322 60 -372Q84 -350 50 -328Q0 -306 -50 -328Q-84 -350 -60 -372Z" fill={ropaS} stroke={T} strokeWidth={O} strokeLinejoin="round" />
            <path d="M-22 -318V-270M22 -318V-284" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
            <path d="M-54 -176L-40 -238H40L54 -176Z" fill={ropaS} stroke={T} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}
        {med ? <Miembro d="M-80 -326Q-136 -262 -78 -226" w={42} color="#fff" /> : <Miembro d="M-80 -330Q-150 -280 -138 -206" w={42} color={ropa} />}
        {med && <g transform="translate(-44 -214) rotate(-10)"><path d={caja(-40, -62, 88, 116, 8)} fill="#B9783F" stroke={T} strokeWidth={O} /><rect x={-28} y={-44} width={64} height={86} fill="#fff" stroke={T} strokeWidth={4} /><path d="M-18 -26H24M-18 -8H24M-18 10H8" stroke={T} strokeWidth={5} /><rect x={-12} y={-72} width={32} height={20} rx={5} fill="#C9D2EE" stroke={T} strokeWidth={5} /></g>}
        <circle cx={med ? -72 : -138} cy={med ? -210 : -184} r={23} fill={piel} stroke={T} strokeWidth={O} />
        {cabeza}
      </g>
    </g>
  );
};

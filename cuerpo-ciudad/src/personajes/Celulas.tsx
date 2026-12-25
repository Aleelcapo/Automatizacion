import React from 'react';
import {C, DATO, Forma, Miembro, O, T, TITULO, caja, elipse, ondulado} from '../estilo';
import {Animo, Cara} from './Cara';

// Origen (0,0) = piso, entre los pies. paso: -1..1 separa las piernas (caminata).
export type Pers = {x: number; y: number; s?: number; animo?: Animo; paso?: number; espejo?: boolean; giro?: number; mira?: number};
const Base: React.FC<Pers & {children: React.ReactNode; ancho?: number}> = ({x, y, s = 1, espejo, giro = 0, children, ancho = 90}) => (
  <g transform={`translate(${x} ${y}) scale(${espejo ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={ancho} ry={13} fill={T} opacity={0.35} />
    <g transform={`rotate(${giro})`}>{children}</g>
  </g>
);
const Piernas: React.FC<{paso: number; alto: number; color: string; zapato: string; sep?: number}> = ({paso, alto, color, zapato, sep = 32}) => (
  <g>
    {[-1, 1].map((l) => {
      const px = l * sep + l * paso * 34, py = -14 - (l * paso > 0 ? 0 : Math.abs(paso) * 20);
      return (
        <g key={l}>
          <Miembro d={`M${l * sep} ${-alto}Q${l * sep + 8 * paso} ${-alto / 2} ${px} ${py}`} w={19} color={color} />
          <path d={`M${px - 18} ${py + 14}Q${px - 20} ${py - 14} ${px + 4} ${py - 12}Q${px + 34} ${py - 8} ${px + 34} ${py + 14}Z`} fill={zapato} stroke={T} strokeWidth={O} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);
const Mano: React.FC<{x: number; y: number; color: string}> = ({x, y, color}) => <circle cx={x} cy={y} r={17} fill={color} stroke={T} strokeWidth={O} />;

export const CajaO2: React.FC<{x: number; y: number; espejo?: boolean}> = ({x, y, espejo}) => (
  <g transform={`translate(${x} ${y}) scale(${espejo ? -1 : 1} 1)`}>
    <Forma d={caja(-68, -92, 136, 92, 12)} color={C.oxigeno} sombra={C.oxigenoS} dx={-14} dy={-12} />
    <path d="M-68 -66H68" stroke={T} strokeWidth={5} />
    <text y={-14} fontSize={48} fontFamily={TITULO} fill="#fff" stroke={T} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" textAnchor="middle">O<tspan fontSize={30} dy={8}>2</tspan></text>
  </g>
);

/** RULO: glóbulo rojo repartidor. Disco con el centro hundido. Sin oxígeno, rojo más apagado. */
export const Rojo: React.FC<Pers & {carga?: boolean; oxigeno?: boolean; gorra?: boolean}> = ({carga, oxigeno = true, gorra = true, animo = 'feliz', paso = 0, mira, ...b}) => {
  const [col, som, cen] = oxigeno ? ['#F2402F', '#C1232B', '#FF7257'] : ['#B23450', '#852242', '#CC5468'];
  return (
    <Base {...b}>
      <Piernas paso={paso} alto={90} color={som} zapato={C.amarillo} />
      <Miembro d={carga ? 'M-96 -170Q-134 -230 -78 -300' : `M-98 -160Q-140 ${-130 + paso * 14} ${-122 + paso * 26} -94`} w={18} color={som} />
      <Forma d={elipse(0, -168, 118, 98)} color={col} sombra={som} dx={-14} dy={-14} />
      <ellipse cx={0} cy={-160} rx={84} ry={66} fill={cen} />
      <path d="M-84 -160A84 66 0 0 1 84 -160A84 58 0 0 0 -84 -160Z" fill={som} />
      <Cara x={0} y={-176} s={0.92} animo={animo} piel={cen} mira={mira} />
      {gorra && (
        <g>
          <Forma d="M-74 -238Q-70 -300 0 -302Q70 -300 74 -238Q0 -262 -74 -238Z" color={C.amarillo} sombra={C.amarilloS} dx={-12} dy={-6} />
          <path d="M20 -254Q92 -262 120 -232Q80 -230 40 -236Z" fill={C.amarilloS} stroke={T} strokeWidth={O} strokeLinejoin="round" />
        </g>
      )}
      <Miembro d={carga ? 'M96 -170Q134 -230 78 -300' : `M98 -160Q140 ${-130 - paso * 14} ${122 - paso * 26} -94`} w={18} color={som} />
      {carga && <CajaO2 x={0} y={-300} espejo={b.espejo} />}
      {carga ? <><Mano x={-74} y={-306} color={col} /><Mano x={74} y={-306} color={col} /></> : <><Mano x={-122 + paso * 26} y={-92} color={col} /><Mano x={122 - paso * 26} y={-92} color={col} /></>}
    </Base>
  );
};

/** BLANCA: glóbulo blanco guardia. Cuerpo ondulado, casco, escudo y linterna. */
export const Blanco: React.FC<Pers & {escudo?: boolean}> = ({escudo = true, animo = 'feliz', paso = 0, mira, ...b}) => {
  const col = '#FBF7EE', som = '#CBC6E2';
  return (
    <Base {...b} ancho={115}>
      <Piernas paso={paso} alto={90} color={som} zapato="#2F6FB5" sep={42} />
      <Miembro d="M112 -160Q160 -150 164 -112" w={22} color={som} />
      <g transform="translate(166 -108) rotate(-18)">
        <path d="M-14 -13H44L62 -28V28L44 13H-14Z" fill="#2F6FB5" stroke={T} strokeWidth={O} strokeLinejoin="round" />
        <path d="M62 -28Q76 0 62 28Z" fill={C.amarillo} stroke={T} strokeWidth={O} strokeLinejoin="round" />
      </g>
      <Mano x={164} y={-110} color={col} />
      <Forma d={ondulado(0, -180, 138, 128, 11, 0.13)} color={col} sombra={som} dx={-18} dy={-16} />
      {/* núcleo lobulado como insignia */}
      <g fill="#9B7BE0" stroke={T} strokeWidth={5}><circle cx={22} cy={-88} r={14} /><circle cx={46} cy={-98} r={14} /><circle cx={70} cy={-88} r={14} /></g>
      <path d="M22 -88L46 -98L70 -88" stroke="#9B7BE0" strokeWidth={13} fill="none" />
      <Cara x={0} y={-186} s={1.08} animo={animo} piel={col} mira={mira} />
      <Forma d="M-104 -242Q-100 -346 0 -350Q100 -346 104 -242Q0 -274 -104 -242Z" color="#3F8FDB" sombra="#2F6FB5" dx={-16} dy={-6} />
      <path d="M-122 -236Q0 -284 122 -236" fill="none" stroke={T} strokeWidth={24} strokeLinecap="round" />
      <path d="M-122 -236Q0 -284 122 -236" fill="none" stroke="#2F6FB5" strokeWidth={11} strokeLinecap="round" />
      <path d="M0 -334l8 17 19 2 -14 13 4 19 -17 -9 -17 9 4 -19 -14 -13 19 -2Z" fill={C.amarillo} stroke={T} strokeWidth={5} strokeLinejoin="round" />
      {escudo && (
        <g transform="translate(-122 -112)">
          <Forma d="M0 -86Q34 -66 68 -68Q74 26 0 76Q-74 26 -68 -68Q-34 -66 0 -86Z" color={C.verde} sombra={C.verdeS} dx={-14} dy={-8} />
          <path d="M-13 -44H13V-17H40V9H13V36H-13V9H-40V-17H-13Z" fill="#fff" stroke={T} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </Base>
  );
};

export const Sobre: React.FC<{x: number; y: number; giro?: number; s?: number; color?: string}> = ({x, y, giro = 0, s = 1, color = C.papel}) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    <rect x={-44} y={-29} width={88} height={58} rx={6} fill={color} stroke={T} strokeWidth={O} />
    <path d="M-42 -26L0 8L42 -26" fill="none" stroke={T} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={8} r={9} fill={C.alarma} stroke={T} strokeWidth={4} />
  </g>
);

/** NINA: neurona mensajera. Dendritas = pelo; axón con mielina = cola que termina en botones. */
export const Neurona: React.FC<Pers & {sobre?: boolean}> = ({sobre = true, animo = 'feliz', paso = 0, mira, ...b}) => {
  const col = '#FFD23F', som = '#E8A01E';
  const ramas = [[-68, 0.95], [-38, 1.12], [-8, 1], [24, 1.15], [56, 0.95]];
  const cuentas = [[-116, -92], [-158, -92], [-190, -122], [-200, -166]];
  return (
    <Base {...b}>
      <Miembro d="M-50 -130Q-90 -84 -150 -90Q-206 -100 -200 -190" w={11} color={som} />
      {cuentas.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={19} ry={14} transform={`rotate(${[5, 10, 60, 88][i]} ${x} ${y})`} fill="#FFF6E0" stroke={T} strokeWidth={O} />)}
      <Miembro d="M-200 -190L-226 -226M-200 -190L-198 -238M-200 -190L-170 -222" w={9} color={som} />
      {[[-228, -230], [-198, -244], [-168, -226]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={12} fill="#FF7FA5" stroke={T} strokeWidth={O} />)}
      <Piernas paso={paso} alto={90} color={som} zapato="#FF7FA5" sep={28} />
      {ramas.map(([g, k]) => <g key={g} transform={`translate(0 -178) rotate(${g}) scale(${k})`}><Miembro d="M0 -70Q4 -110 0 -132M0 -112L-20 -140M0 -118L20 -148" w={15} color={col} /></g>)}
      <Miembro d={`M-84 -156Q-122 -140 ${-112 + paso * 24} -100`} w={17} color={som} />
      <Forma d={elipse(0, -168, 98, 92)} color={col} sombra={som} dx={-14} dy={-12} />
      <Cara x={0} y={-172} s={0.98} animo={animo} piel={col} mira={mira} />
      <Mano x={-112 + paso * 24} y={-98} color={col} />
      <Miembro d={sobre ? 'M86 -150Q122 -140 136 -176' : `M84 -156Q122 -140 ${112 - paso * 24} -100`} w={17} color={som} />
      {sobre && <Sobre x={150} y={-216} giro={12} />}
      <Mano x={sobre ? 138 : 112 - paso * 24} y={sobre ? -182 : -98} color={col} />
    </Base>
  );
};

export const Zetas: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fontFamily={TITULO} fill="#fff" stroke={T} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
    <text fontSize={44}>Z</text><text x={34} y={-38} fontSize={60}>Z</text><text x={78} y={-88} fontSize={80}>Z</text>
  </g>
);
export const Rotulo: React.FC<{x: number; y: number; nombre: string; rol: string; color: string}> = ({x, y, nombre, rol, color}) => (
  <g><path d={caja(x, y, 400, 118, 18)} fill={C.papel} stroke={T} strokeWidth={8} /><path d={caja(x, y, 22, 118, 8)} fill={color} stroke={T} strokeWidth={8} />
    <text x={x + 44} y={y + 56} fontFamily={TITULO} fontSize={56} fill={T}>{nombre}</text>
    <text x={x + 44} y={y + 98} fontFamily={DATO} fontWeight={900} fontSize={30} fill={T}>{rol}</text></g>
);

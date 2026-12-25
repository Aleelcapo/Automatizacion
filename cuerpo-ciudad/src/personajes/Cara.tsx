import React from 'react';
import {T} from '../estilo';

export type Animo = 'feliz' | 'cansado' | 'alarmado' | 'enojado' | 'dormido';
/** Cara compartida: ojos grandes, cejas y boca. piel = color de los párpados. */
export const Cara: React.FC<{x: number; y: number; s?: number; animo: Animo; piel: string; ojera?: string; mira?: number; sep?: number}> = ({
  x, y, s = 1, animo, piel, ojera = 'rgba(60,20,90,.28)', mira = 0, sep = 30,
}) => {
  const id = 'c' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const grande = animo === 'alarmado';
  const rx = grande ? 23 : 20, ry = grande ? 30 : 25;
  const trazo = {fill: 'none', stroke: T, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((l) => {
        const cx = l * sep;
        return (
          <g key={l}>
            {(animo === 'cansado' || animo === 'dormido') && <path d={`M${cx - 20} ${animo === 'dormido' ? 12 : 24}q20 20 40 0`} fill="none" stroke={ojera} strokeWidth={9} strokeLinecap="round" />}
            {animo === 'dormido' ? <path d={`M${cx - 19} 0q19 18 38 0`} {...trazo} /> : (
              <>
                <clipPath id={id + (l + 1)}><ellipse cx={cx} cy={0} rx={rx} ry={ry} /></clipPath>
                <g clipPath={`url(#${id + (l + 1)})`}>
                  <rect x={cx - 30} y={-35} width={60} height={70} fill="#fff" />
                  <circle cx={cx + mira * 8 - l * 3} cy={animo === 'cansado' ? 9 : 3} r={grande ? 7 : 12} fill={T} />
                  {!grande && <circle cx={cx + mira * 8 - l * 3 + 4} cy={animo === 'cansado' ? 6 : -2} r={4} fill="#fff" />}
                  {animo === 'cansado' && <path d={`M${cx - 32} -40h64v${l < 0 ? 40 : 42}h-64Z`} fill={piel} stroke={T} strokeWidth={6} />}
                  {animo === 'enojado' && <path d={`M${cx - 32} -40h64V${l < 0 ? -4 : -20}L${cx - 32} ${l < 0 ? -20 : -4}Z`} fill={piel} stroke={T} strokeWidth={6} />}
                </g>
                <ellipse cx={cx} cy={0} rx={rx} ry={ry} fill="none" stroke={T} strokeWidth={6} />
              </>
            )}
            {animo === 'feliz' && <path d={`M${cx - 17} -38q17 -12 34 0`} {...trazo} />}
            {animo === 'alarmado' && <path d={`M${cx - 17} ${l < 0 ? -42 : -54}L${cx + 17} ${l < 0 ? -54 : -42}`} {...trazo} />}
            {animo === 'cansado' && <path d={`M${cx - 18} ${l < 0 ? -30 : -40}L${cx + 18} ${l < 0 ? -40 : -30}`} {...trazo} />}
            {animo === 'enojado' && <path d={`M${cx - 22} ${l < 0 ? -40 : -22}L${cx + 22} ${l < 0 ? -22 : -40}`} {...trazo} strokeWidth={10} />}
          </g>
        );
      })}
      {animo === 'feliz' && <g><path d="M-24 36Q0 42 24 36Q20 64 0 64Q-20 64 -24 36Z" fill="#7A1230" stroke={T} strokeWidth={6} strokeLinejoin="round" /><path d="M-12 57Q0 48 12 57Q6 62 0 62Q-6 62 -12 57Z" fill="#FF7D8C" /></g>}
      {animo === 'cansado' && <path d="M-20 50q10 -12 20 -2t20 -4" {...trazo} />}
      {animo === 'alarmado' && <ellipse cx={0} cy={54} rx={13} ry={17} fill="#7A1230" stroke={T} strokeWidth={6} />}
      {animo === 'enojado' && <g><path d="M-26 60Q0 30 26 60Q0 66 -26 60Z" fill="#fff" stroke={T} strokeWidth={6} strokeLinejoin="round" /><path d="M-9 48V62M9 48V62" stroke={T} strokeWidth={4} /></g>}
      {animo === 'dormido' && <ellipse cx={4} cy={44} rx={10} ry={9} fill="#7A1230" stroke={T} strokeWidth={6} />}
    </g>
  );
};

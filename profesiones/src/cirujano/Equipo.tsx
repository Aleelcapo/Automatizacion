import React from 'react';
import {P, PAL, Pal, Shape, clamp, range} from '../kit';
import {Cabeza, Look, PersonaProps} from '../Persona';
import {tubo} from '../buzo/Buzo';

export const CIRUJANO: Look = {skin: PAL.skinA, hair: '#3a2a2a', hairHi: '#8d7674', iris: '#54684f', pelo: 'corto', edad: 1, seed: 'cir'};
export const ENFERMERA: Look = {skin: PAL.skinB, hair: '#2a1a1b', hairHi: '#7d5148', iris: '#6a4128', pelo: 'corto', fem: true, seed: 'enf'};
export const ASISTENTE: Look = {skin: {fill: '#d3a184', shade: '#97634d', hi: '#f7d6bb', line: '#53302a'}, hair: '#5a3524', hairHi: '#b07a55', iris: '#5b4a2c', pelo: 'corto', seed: 'asi'};
/** Tela quirúrgica: turquesa apagado, para que combine con la serie. */
export const TELA: Pal = {fill: '#4c8580', shade: '#28504e', hi: '#a5ddd3', line: '#0f2423'};
export const TELAB: Pal = {fill: '#7d6a86', shade: '#4a3c54', hi: '#cdb9d6', line: '#1e1526'};
export const LATEX: Pal = {fill: '#e2d3c4', shade: '#a68d80', hi: '#fffaf0', line: '#3b2622'};
const BARBIJO: Pal = {fill: '#a9d3cb', shade: '#69958f', hi: '#f0fffb', line: '#17302e'};

/** Gorro + barbijo + lentes sobre la cabeza. La boca se nota porque la tela se mueve. */
const Cubre: React.FC<{tilt: number; boca: number; lupa?: boolean; tela: Pal; bajo?: number}> = ({tilt, boca, lupa, tela, bajo = 0}) => { const j = clamp(boca) * 20, y = bajo * 190; return <g transform={`rotate(${tilt} 0 220)`}>
  <Shape d="M-160 -52C-184 -140 -150 -250 -60 -276C-20 -290 40 -290 80 -274C156 -244 186 -140 160 -52C90 -100 -90 -100 -160 -52Z" p={tela} dx={34} sw={5}><path d="M-164 -84C-90 -134 90 -134 164 -84" stroke={tela.line} strokeWidth={4} fill="none" opacity={.7} /><path d="M-80 -250C-100 -200 -106 -160 -100 -126M10 -280C6 -220 8 -170 14 -122M96 -248C112 -200 112 -160 104 -126" stroke={tela.shade} strokeWidth={5} fill="none" /></Shape>
  {!bajo && <path d="M-124 76L-162 6M124 76L162 6M-104 186L-152 74M104 186L152 74" stroke="#d9efe9" strokeWidth={7} />}
  <g transform={`translate(0 ${y})`}><Shape d={`M-128 66C-90 40 -40 ${28 - j * .2} 0 ${28 - j * .2}C40 ${28 - j * .2} 90 40 128 66C132 130 ${112} ${184 + j} 60 ${222 + j}C24 ${240 + j} -24 ${240 + j} -60 ${222 + j}C-112 ${184 + j} -132 130 -128 66Z`} p={BARBIJO} dx={34} sw={5}>
    {range(3).map(i => <path key={i} d={`M-130 ${100 + i * 34 + j * (i * .4)}C-50 ${118 + i * 36 + j * (i * .45)} 50 ${118 + i * 36 + j * (i * .45)} 130 ${100 + i * 34 + j * (i * .4)}`} stroke="#5d8983" strokeWidth={4.5} fill="none" />)}</Shape></g>
  {lupa && <g><path d="M-150 -2H150" stroke="#140b10" strokeWidth={11} />{[-1, 1].map(s => <g key={s}><path d={`M${s * 14} -26H${s * 116}C${s * 126} 4 ${s * 112} 44 ${s * 92} 50H${s * 34}C${s * 16} 40 ${s * 10} 0 ${s * 14} -26Z`} fill="#dffbf6" fillOpacity={.1} stroke="#140b10" strokeWidth={9} /><path d={`M${s * 30} 34L${s * 60} -16`} stroke="#fff" strokeWidth={5} opacity={.35} /></g>)}</g>}</g>; };

/** Persona del quirófano de frente, hasta la cintura. Ojos en y=0. bajo: 1 = barbijo bajado. */
export const Medico: React.FC<PersonaProps & {tela?: Pal; lupa?: boolean; bajo?: number}> = ({tela = TELA, lupa, bajo = 0, ...pr}) => { const {t = 0, tilt = 0, boca = 0, look: k} = pr, br = Math.sin(t * 1.9) * 4, n = k.fem ? .9 : 1; return <g>
  <g transform={`translate(0 ${br}) scale(${n} 1)`}><Shape d="M-84 150H84V330C40 380 -40 380 -84 330Z" p={k.skin} dx={30}><path d="M-90 170C-40 262 50 262 90 170V270C40 320 -40 320 -90 270Z" fill={k.skin.shade} opacity={.85} /></Shape>
    <Shape d="M-112 296C-210 330 -330 352 -384 430C-440 540 -452 900 -462 1500H462C452 900 440 540 384 430C330 352 210 330 112 296C60 344 -60 344 -112 296Z" p={tela} dx={66} dy={0} hx={12} sw={6}>
      <path d="M-280 560C-262 800 -268 1100 -256 1500M280 560C262 800 268 1100 256 1500M-190 420C-160 500 -150 580 -160 660M180 430C150 500 150 590 162 660M-90 640C-60 760 -60 900 -76 1040M70 700C50 800 54 920 66 1060" stroke={tela.shade} strokeWidth={8} fill="none" strokeLinecap="round" /></Shape>
    <path d="M-114 300C-60 366 60 366 114 300" stroke={tela.line} strokeWidth={30} fill="none" /><path d="M-114 298C-60 362 60 362 114 298" stroke={tela.hi} strokeWidth={17} fill="none" opacity={.7} /></g>
  <g transform={`translate(0 ${br * .6}) scale(${k.fem ? .95 : 1})`}><Cabeza {...pr} boca={bajo ? boca : 0} /><Cubre tilt={tilt} boca={boca} lupa={lupa} tela={tela} bajo={bajo} /></g></g>; };

/** Mano enguantada con el índice estirado. Punta del índice en (0,0), la mano viene desde arriba. */
export const Mano: React.FC<{p?: Pal; sangre?: number}> = ({p = LATEX, sangre = 0}) => <g>
  <Shape d={tubo([[330, -1250], [290, -900], [236, -640]], [190, 168, 130])} p={TELA} dx={50} sw={7}><path d="M120 -1200C180 -1000 190 -900 170 -700" stroke={TELA.shade} strokeWidth={12} fill="none" /></Shape>
  <Shape d={tubo([[250, -700], [226, -610], [206, -540]], [140, 128, 122])} p={p} dx={34} sw={6}><path d="M100 -640C180 -600 280 -610 370 -660" stroke={p.line} strokeWidth={5} fill="none" opacity={.6} /></Shape>
  {/* pulgar */}<Shape d={tubo([[90, -470], [10, -400], [-66, -320], [-104, -236], [-104, -190]], [62, 58, 48, 42, 26])} p={p} dx={18} sw={6} />
  {/* palma */}<Shape d="M70 -540C60 -470 50 -400 66 -330C120 -270 260 -260 330 -330C350 -420 344 -500 326 -560C250 -610 130 -610 70 -540Z" p={p} dx={40} sw={6}><path d="M110 -500C130 -440 130 -390 118 -340M190 -510C206 -440 206 -390 200 -330M262 -520C284 -450 282 -400 276 -340" stroke={p.shade} strokeWidth={7} fill="none" /></Shape>
  {/* dedos doblados */}{[[318, -330, 50], [248, -290, 54], [172, -272, 56]].map(([x, y, w], i) => <Shape key={i} d={tubo([[x, y - 70], [x + 10, y + 10], [x - 6, y + 74], [x - 50, y + 84], [x - 72, y + 48]], [w, w, w * .9, w * .78, w * .5])} p={p} dx={18} sw={6}><path d={`M${x - 34} ${y + 6}q34 18 74 4`} stroke={p.shade} strokeWidth={6} fill="none" /></Shape>)}
  {/* índice */}<Shape d={tubo([[112, -390], [84, -290], [52, -180], [22, -80], [2, -14], [-2, 2]], [62, 58, 52, 47, 38, 20])} p={p} dx={20} sw={6}><path d="M30 -196q40 -4 72 22M2 -98q34 -2 62 18" stroke={p.shade} strokeWidth={6} fill="none" />{sangre > 0 && <path d="M-60 -110C-20 -76 40 -116 90 -70V60H-70Z" fill="#a3262b" opacity={sangre} />}</Shape>
</g>;

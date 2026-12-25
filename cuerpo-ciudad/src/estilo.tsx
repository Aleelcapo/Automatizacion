import '@fontsource/lilita-one/400.css';
import '@fontsource/nunito/900.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';

export const T = '#1E1838'; // tinta de todos los contornos
export const O = 7; // grosor del contorno
export const C = {
  cerebro: {fondo: '#4A35A0', oscuro: '#2F2070', medio: '#6E55CC', claro: '#A48BF0', palido: '#CDBEFF'},
  corazon: {fondo: '#8E1C48', oscuro: '#5F0F34', medio: '#C42F5C', claro: '#FF6B81', palido: '#FFC2C6'},
  amarillo: '#FFC933', amarilloS: '#E39A1B', papel: '#FFF6E0', papelS: '#E8D5B0',
  oxigeno: '#35B8F2', oxigenoS: '#1B87C9', alarma: '#FF4438', noche: '#1B1F55', verde: '#3DBE8B', verdeS: '#27926A',
};
export const TITULO = '"Lilita One"';
export const DATO = 'Nunito';

export const Lienzo: React.FC<{children: React.ReactNode; fondo: string}> = ({children, fondo}) => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all([document.fonts.load('80px "Lilita One"', 'Añ'), document.fonts.load('900 40px Nunito', 'Añ')]).then(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: fondo}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">{children}</svg>
    </AbsoluteFill>
  );
};

type P = [number, number];
/** Extremidad: trazo grueso con contorno. */
export const Miembro: React.FC<{d: string; w: number; color: string}> = ({d, w, color}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={T} strokeWidth={w + 2 * O} />
    <path d={d} stroke={color} strokeWidth={w} />
  </g>
);

/** Forma con una sola sombra plana, recortada a la silueta. */
export const Forma: React.FC<{d: string; color: string; sombra: string; dx?: number; dy?: number; grosor?: number; children?: React.ReactNode}> = ({
  d, color, sombra, dx = -16, dy = -16, grosor = O, children,
}) => {
  const id = 'f' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={sombra} />
        <path d={d} fill={color} transform={`translate(${dx} ${dy})`} />
        {children}
      </g>
      <path d={d} fill="none" stroke={T} strokeWidth={grosor} strokeLinejoin="round" />
    </g>
  );
};

export const caja = (x: number, y: number, w: number, h: number, r = 16) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
export const elipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
/** Contorno ondulado (glóbulo blanco, corteza cerebral). */
export const ondulado = (cx: number, cy: number, rx: number, ry: number, n: number, amp: number, fase = 0) => {
  const p: P[] = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    const k = 1 + amp * (Math.abs(Math.sin((a * n) / 2 + fase)) - 0.6);
    p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
};

export const Texto: React.FC<{x: number; y: number; t: number; children: React.ReactNode; color?: string; dato?: boolean; ancla?: 'start' | 'middle' | 'end'; borde?: number}> = ({
  x, y, t, children, color = T, dato, ancla = 'middle', borde = 0,
}) => (
  <text x={x} y={y} fontSize={t} fill={color} textAnchor={ancla} fontFamily={dato ? DATO : TITULO} fontWeight={dato ? 900 : 400}
    stroke={borde ? T : 'none'} strokeWidth={borde} strokeLinejoin="round" paintOrder="stroke">{children}</text>
);

/** Cartel de la ciudad: chapa con tornillos y, si cuelga, dos cadenas. */
export const Cartel: React.FC<{x: number; y: number; w: number; h: number; color?: string; sombra?: string; cuelga?: number; children?: React.ReactNode}> = ({
  x, y, w, h, color = C.amarillo, sombra = C.amarilloS, cuelga, children,
}) => (
  <g>
    {cuelga ? [x - w / 2 + 70, x + w / 2 - 70].map((c) => <line key={c} x1={c} x2={c} y1={y - h / 2 - cuelga} y2={y - h / 2} stroke={T} strokeWidth={12} strokeDasharray="20 9" strokeLinecap="round" />) : null}
    <Forma d={caja(x - w / 2, y - h / 2, w, h, 22)} color={color} sombra={sombra} dx={0} dy={-14} grosor={9} />
    {[-1, 1].map((s) => <circle key={s} cx={x + s * (w / 2 - 24)} cy={y - h / 2 + 24} r={7} fill={T} />)}
    {children}
  </g>
);

export const Flecha: React.FC<{x: number; y: number; giro?: number; color?: string; s?: number}> = ({x, y, giro = 0, color = C.amarillo, s = 1}) => (
  <path transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} d="M-50 -18H8V-46L58 0L8 46V18H-50Z" fill={color} stroke={T} strokeWidth={O / s + 1} strokeLinejoin="round" />
);

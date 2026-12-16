// Efectos que acompañan cada frase (como en los videos ilustrados de referencia):
// aliento con frío, polvo, ondas de calor, brillo, líneas de velocidad, impactos, cotas y tono de pantalla.
import React from 'react';
import * as THREE from 'three';
import {canvasTex, cl, lerp, rnd} from './kit';
import {FUENTE} from '../serie/tema';

type V3 = [number, number, number];

let _bola: THREE.Texture | null = null;
/** Nubecita blanda (aliento, polvo, vapor). */
export const texBola = () =>
  (_bola ??= canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    r.addColorStop(0, 'rgba(255,255,255,0.95)');
    r.addColorStop(0.55, 'rgba(255,255,255,0.55)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }));

let _onda: THREE.Texture | null = null;
/** Línea ondulada vertical (calor). */
export const texOnda = () =>
  (_onda ??= canvasTex(64, 256, (g) => {
    g.strokeStyle = 'rgba(255,140,40,0.95)';
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    for (let y = 240; y > 16; y -= 4) {
      const x = 32 + Math.sin(y / 22) * 14;
      y === 240 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }));

const Nube: React.FC<{pos: V3; s: number; o: number; color?: string}> = ({pos, s, o, color = '#ffffff'}) =>
  o <= 0.01 ? null : (
    <sprite position={pos} scale={[s, s, 1]}>
      <spriteMaterial map={texBola()} color={color} transparent opacity={o} depthWrite={false} />
    </sprite>
  );

/** Aliento con frío: bocanadas que salen del hocico cada `cada` segundos hacia `dir`. */
export const Aliento: React.FC<{t: number; desde: number; hasta?: number; pos: V3; dir: V3; cada?: number; escala?: number}> = ({t, desde, hasta = 1e9, pos, dir, cada = 1.4, escala = 1}) => {
  if (t < desde || t > hasta + 1.2) return null;
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const t0 = desde + (Math.floor((t - desde) / cada) - k) * cada;
    const u = (t - t0) / 1.1;
    if (t0 < desde || t0 > hasta || u < 0 || u > 1) continue;
    for (let i = 0; i < 3; i++) {
      const d = 0.06 + u * 0.22 + i * 0.03;
      out.push(<Nube key={`${k}${i}`} pos={[pos[0] + dir[0] * d, pos[1] + dir[1] * d + u * 0.05 + i * 0.01, pos[2] + dir[2] * d]} s={(0.1 + u * 0.24) * escala} o={0.95 * Math.sin(Math.PI * u) * (1 - i * 0.2)} />);
    }
  }
  return <>{out}</>;
};

/** Polvareda en `t0` alrededor de `pos`. */
export const Polvo: React.FC<{t: number; t0: number; pos: V3; n?: number; radio?: number; color?: string}> = ({t, t0, pos, n = 9, radio = 0.35, color = '#e8d4b4'}) => {
  const u = (t - t0) / 0.9;
  if (u < 0 || u > 1) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(i) * 0.6;
        const d = radio * (0.3 + 0.7 * Math.sqrt(u)) * (0.7 + rnd(i + 3) * 0.5);
        return <Nube key={i} pos={[pos[0] + Math.cos(a) * d, pos[1] + 0.04 + u * 0.12 * rnd(i + 7), pos[2] + Math.sin(a) * d * 0.6]} s={0.14 + u * 0.28} o={0.95 * (1 - u * u)} color={color} />;
      })}
    </>
  );
};

/** Ondas de calor que suben desde `pos`. */
export const Calor: React.FC<{t: number; o: number; pos: V3; ancho?: number}> = ({t, o, pos, ancho = 0.3}) =>
  o <= 0.01 ? null : (
    <>
      {[0, 1, 2].map((i) => {
        const u = (t * 0.7 + i / 3) % 1;
        return (
          <sprite key={i} position={[pos[0] + (i - 1) * ancho * 0.45, pos[1] + u * 0.35, pos[2]]} scale={[0.11, 0.42, 1]}>
            <spriteMaterial map={texOnda()} transparent opacity={o * Math.sin(Math.PI * u)} depthWrite={false} />
          </sprite>
        );
      })}
    </>
  );

// ---------- efectos de pantalla (2D) ----------
/** Líneas de velocidad horizontales (algo que corre o pasa rápido). */
export const LineasVel: React.FC<{t: number; t0: number; t1: number; y: number; alto?: number; dir?: 1 | -1}> = ({t, t0, t1, y, alto = 260, dir = 1}) => {
  if (t < t0 || t > t1) return null;
  const o = cl((t - t0) / 0.15) * cl((t1 - t) / 0.2);
  return (
    <svg style={{position: 'absolute', left: 0, top: y - alto / 2, width: 1080, height: alto, opacity: o}}>
      {Array.from({length: 9}, (_, i) => {
        const fase = (t * 2.4 + rnd(i)) % 1;
        const x = dir > 0 ? 1180 - fase * 1400 : -100 + fase * 1400;
        const yy = (rnd(i + 4) * 0.9 + 0.05) * alto;
        const l = 120 + rnd(i + 8) * 220;
        return <line key={i} x1={x} y1={yy} x2={x + l * dir} y2={yy} stroke="#ffffff" strokeWidth={5 + rnd(i + 2) * 5} strokeLinecap="round" opacity={0.85} />;
      })}
    </svg>
  );
};

/** Estallido de impacto (rayitas radiales) en un punto de la pantalla. */
export const Impacto: React.FC<{t: number; t0: number; x: number; y: number; r?: number; color?: string}> = ({t, t0, x, y, r = 120, color = '#ffffff'}) => {
  const u = (t - t0) / 0.35;
  if (u < 0 || u > 1) return null;
  return (
    <svg style={{position: 'absolute', left: x - r * 2, top: y - r * 2, width: r * 4, height: r * 4}}>
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.2;
        const r0 = r * (0.5 + u * 0.7);
        const r1 = r0 + r * 0.5 * (1 - u);
        return <line key={i} x1={r * 2 + Math.cos(a) * r0} y1={r * 2 + Math.sin(a) * r0} x2={r * 2 + Math.cos(a) * r1} y2={r * 2 + Math.sin(a) * r1} stroke={color} strokeWidth={10 * (1 - u) + 2} strokeLinecap="round" />;
      })}
      <circle cx={r * 2} cy={r * 2} r={r * 0.5 * (1 + u)} fill="none" stroke={color} strokeWidth={6 * (1 - u)} opacity={1 - u} />
    </svg>
  );
};

/** Cota con medida: línea con topes y el número en el medio (horizontal o vertical). */
export const Cota: React.FC<{t: number; t0: number; t1: number; x1: number; y1: number; x2: number; y2: number; texto: string}> = ({t, t0, t1, x1, y1, x2, y2, texto}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const a = cl((t - t0) / 0.4);
  const o = 1 - cl((t - t1) / 0.3);
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const hx = lerp(cx, x1, a);
  const hy = lerp(cy, y1, a);
  const kx = lerp(cx, x2, a);
  const ky = lerp(cy, y2, a);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(ang) * 18;
  const ny = Math.cos(ang) * 18;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg style={{position: 'absolute', inset: 0, width: 1080, height: 1920}}>
        <g stroke="#ffffff" strokeWidth={6} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.7))'}}>
          <line x1={hx} y1={hy} x2={kx} y2={ky} />
          <line x1={hx - nx} y1={hy - ny} x2={hx + nx} y2={hy + ny} />
          <line x1={kx - nx} y1={ky - ny} x2={kx + nx} y2={ky + ny} />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: cx - 200,
          top: cy - 40,
          width: 400,
          textAlign: 'center',
          fontFamily: FUENTE,
          fontWeight: 900,
          fontSize: 58,
          color: '#ffffff',
          textShadow: '0 0 8px rgba(0,0,0,0.85), 0 2px 3px rgba(0,0,0,0.9)',
          opacity: cl((t - t0 - 0.3) / 0.2),
          transform: `rotate(${Math.abs(ang) > 1 ? -90 : 0}deg)`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

/** Tinte de pantalla con viñeta (frío azul, calor naranja). */
export const Tinte: React.FC<{o: number; color: string}> = ({o, color}) =>
  o <= 0.01 ? null : <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, ${color} 100%)`, opacity: o, mixBlendMode: 'multiply'}} />;

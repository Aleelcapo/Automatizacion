// Piezas que se repiten en todos los videos de "Felicidades, tienes un…":
//  - Adivina: el animal llega como silueta negra con "¿ADIVINAS QUÉ ES?" y se revela al decir el nombre.
//  - Proximo: después del cierre, el tío vuelve de noche con un recipiente tapado (el próximo animal).
//  - Ficha: tarjeta final con dificultad, costo y si es legal tenerlo.
import React from 'react';
import {P, cl, lerp, rnd} from './kit';
import {ICONOS} from './mascotas';
import {cajaR} from './acabado';
import {FUENTE} from '../serie/tema';

export const COLOR_SILUETA = '#1d1b26';
/** Segundos que se agregan al final para el avance del próximo animal o la ficha. */
export const COLA_EXTRA = 3.8;

const rebote = (a: number) => (a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.25 : 1);

/** Cartel "¿ADIVINAS QUÉ ES?" con signos que laten; al revelar sale un destello. */
export const Adivina: React.FC<{t: number; t0: number; revela: number}> = ({t, t0, revela}) => {
  const a = cl((t - t0) / 0.3);
  const sale = cl((t - revela) / 0.2);
  const flash = t >= revela - 0.05 && t < revela + 0.45 ? 1 - cl((t - revela + 0.05) / 0.5) : 0;
  return (
    <>
      {a > 0 && sale < 1 && (
        <div style={{position: 'absolute', top: 370, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a * (1 - sale)}}>
          <div
            style={{
              transform: `scale(${rebote(a) * (1 + 0.035 * Math.sin(t * 7))}) rotate(-3deg)`,
              background: '#16171c',
              color: '#ffd23a',
              fontFamily: FUENTE,
              fontWeight: 900,
              fontSize: 78,
              padding: '16px 40px',
              borderRadius: 999,
              boxShadow: '0 10px 26px rgba(0,0,0,0.3)',
              letterSpacing: -1,
            }}
          >
            ¿ADIVINAS QUÉ ES?
          </div>
        </div>
      )}
      {a > 0 &&
        sale < 1 &&
        [0, 1, 2].map((i) => {
          const ph = (t * 0.6 + i / 3) % 1;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: [170, 860, 760][i],
                top: 640 - ph * 160 + [0, 60, 240][i],
                fontFamily: FUENTE,
                fontWeight: 900,
                fontSize: [120, 96, 80][i],
                color: '#ffffff',
                WebkitTextStroke: '6px #16171c',
                opacity: a * (1 - sale) * Math.sin(ph * Math.PI),
                transform: `rotate(${(i - 1) * 14}deg)`,
              }}
            >
              ?
            </div>
          );
        })}
      {flash > 0 && <AbsoluteFlash o={flash} />}
    </>
  );
};
const AbsoluteFlash: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, rgba(255,255,255,${0.95 * o}) 0%, rgba(255,250,220,${0.6 * o}) 35%, rgba(255,255,255,0) 70%)`}} />
);

/** Manta a cuadros que tapa un recipiente; tiembla con `tiembla`. Medidas en metros (ancho, alto, fondo). */
export const Manta: React.FC<{t: number; w: number; h: number; d: number; tiembla?: number; color?: string; ojos?: number}> = ({t, w, h, d, tiembla = 0, color = '#c8443a', ojos = 0}) => {
  const sac = tiembla * Math.sin(t * 38) * 0.025;
  const ojo = ojos * (Math.sin(t * 1.3) > -0.7 ? 1 : 0.1);
  return (
    <group rotation={[0, 0, sac]}>
      <P geo={cajaR(w + 0.06, 0.05, d + 0.06, 0.025)} color={color} position={[0, h + 0.025, 0]} />
      {[-1, 1].map((s) => (
        <P key={`f${s}`} geo={cajaR(w + 0.07, h * 0.72, 0.025, 0.012)} color={color} position={[0, h * 0.64, s * (d / 2 + 0.035)]} rotation={[s * 0.04, 0, 0]} />
      ))}
      {[-1, 1].map((s) => (
        <P key={`l${s}`} geo={cajaR(0.025, h * 0.92, d + 0.07, 0.012)} color={color} position={[s * (w / 2 + 0.035), h * 0.54, 0]} rotation={[0, 0, -s * 0.04]} />
      ))}
      {/* franjas */}
      {Array.from({length: 4}, (_, i) => (
        <P key={i} geo={cajaR(0.035, h * 0.73, 0.03, 0.01)} color="#f4e6c8" position={[-w / 2 + (w / 5) * (i + 1), h * 0.64, d / 2 + 0.04]} linea={0} silueta={0} />
      ))}
      <P geo={cajaR(w + 0.08, 0.035, 0.03, 0.01)} color="#f4e6c8" position={[0, h * 0.45, d / 2 + 0.041]} linea={0} silueta={0} />
      {/* flecos */}
      {Array.from({length: 9}, (_, i) => (
        <P key={`k${i}`} geo={cajaR(0.012, 0.05, 0.012, 0.004)} color="#f4e6c8" position={[-w / 2 + (w / 8) * i, h * 0.27 + rnd(i) * 0.01, d / 2 + 0.05]} linea={0} silueta={0.5} />
      ))}
      {/* ojitos que brillan por debajo de la manta */}
      {ojo > 0.05 &&
        [-1, 1].map((s) => (
          <mesh key={`o${s}`} position={[s * 0.05, h * 0.16, d / 2 + 0.03]}>
            <sphereGeometry args={[0.02, 10, 8]} />
            <meshBasicMaterial color="#fff27a" transparent opacity={ojo} toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
};

/** Texto del avance: "¿EL PRÓXIMO?" y la invitación a comentar. */
export const ProximoTexto: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const a = cl((t - t0) / 0.3);
  const b = cl((t - t0 - 0.7) / 0.3);
  if (a <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a}}>
        <div style={{transform: `scale(${rebote(a)}) rotate(-4deg)`, fontFamily: FUENTE, fontWeight: 900, fontSize: 128, color: '#ffd23a', WebkitTextStroke: '10px #16171c', paintOrder: 'stroke', letterSpacing: -2}}>
          ¿EL PRÓXIMO?
        </div>
      </div>
      {b > 0 && (
        <div style={{position: 'absolute', top: 530, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: b}}>
          <div style={{transform: `translateY(${lerp(30, 0, b)}px)`, background: 'rgba(255,255,255,0.92)', borderRadius: 26, padding: '14px 34px', fontFamily: FUENTE, fontWeight: 800, fontSize: 54, color: '#16171c'}}>
            comenta qué animal crees que es
          </div>
        </div>
      )}
    </>
  );
};

/** Ficha del animal: barras de dificultad y costo (1 a 5) y si es legal tenerlo. */
export const Ficha: React.FC<{t: number; t0: number; nombre: string; dificultad: number; costo: number; legal: boolean; nota?: string}> = ({t, t0, nombre, dificultad, costo, legal, nota}) => {
  const a = cl((t - t0) / 0.3);
  if (a <= 0) return null;
  const fila = (k: number, etiqueta: string, v: number, col: string) => {
    const f = cl((t - t0 - 0.35 - k * 0.35) / 0.4);
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 26}}>
        <div style={{width: 260, fontSize: 50, fontWeight: 800}}>{etiqueta}</div>
        <div style={{display: 'flex', gap: 10}}>
          {Array.from({length: 5}, (_, i) => {
            const on = i < v && f * 5 > i;
            return <div key={i} style={{width: 66, height: 50, borderRadius: 12, border: '5px solid #16171c', background: on ? col : '#eceae4', transform: `scale(${on && f * 5 - i < 1 ? 1.15 : 1})`}} />;
          })}
        </div>
      </div>
    );
  };
  const fl = cl((t - t0 - 1.1) / 0.3);
  return (
    <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `translateY(${lerp(400, 0, a)}px) rotate(-2deg)`, background: '#fffdf6', border: '8px solid #16171c', borderRadius: 34, padding: '30px 44px 36px', boxShadow: '0 18px 40px rgba(0,0,0,0.35)', fontFamily: FUENTE, color: '#16171c', width: 860, boxSizing: 'border-box'}}>
        <div style={{fontSize: 40, fontWeight: 800, color: '#7a7870', letterSpacing: 2}}>FICHA DE MASCOTA</div>
        <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1, letterSpacing: -2}}>{nombre}</div>
        {fila(0, 'Dificultad', dificultad, '#e0453a')}
        {fila(1, 'Costo', costo, '#f2a52a')}
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 26, opacity: fl}}>
          <div style={{width: 260, fontSize: 50, fontWeight: 800}}>¿Legal?</div>
          <div style={{transform: `scale(${rebote(fl)})`, background: legal ? '#2a9a4a' : '#e0302a', color: '#fff', fontWeight: 900, fontSize: 60, padding: '4px 30px', borderRadius: 16}}>{legal ? 'SÍ' : 'NO'}</div>
        </div>
        {nota && <div style={{marginTop: 18, fontSize: 38, fontWeight: 700, color: '#55534c', opacity: fl}}>{nota}</div>}
      </div>
    </div>
  );
};

Object.assign(ICONOS, {
  pregunta: (
    <g>
      <circle cx={50} cy={50} r={36} fill="#ffd23a" stroke="#16171c" strokeWidth={4} />
      <text x={50} y={66} textAnchor="middle" fontSize={50} fontWeight={900} fontFamily="sans-serif" fill="#16171c">?</text>
    </g>
  ),
});

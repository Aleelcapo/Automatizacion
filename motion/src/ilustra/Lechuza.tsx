import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/lechuza.json';
import {Camara, G, P, Pose, Titulo, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Confeti, Halo, ICONOS, Ic, Ranura, Sello, Sprite, crearSubtitulo, texEstrella, texOndas, texPasto} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, Cuenco, cajaR, capsula, texParedPaneles, texPisoTablas, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';

export const DURACION_LECHUZA = (datos as any).duration as number;
const T = tiemposPalabras(datos);

const ev = {
  inglaterra: T('inglaterra'),
  pajaro: T('pájaro'),
  blanco: T('blanco'),
  cara: T('cara', 1),
  corazon: T('corazón', 1),
  ojos1: T('ojos', 1),
  enormes: T('enormes'),
  felicidades: T('felicidades'),
  lechuza1: T('lechuza', 1),
  pones: T('pones'),
  jaula: T('jaula'),
  carne1: T('carne', 1),
  listo: T('listo'),
  pero1: T('pero', 1),
  despiertas: T('despiertas'),
  mirandote: T('mirándote'),
  silencio: T('silencio'),
  es1: T('es', 1),
  caza: T('caza'),
  plumas: T('plumas'),
  borde: T('borde'),
  peine: T('peine'),
  asi: T('así', 1),
  ruido: T('ruido'),
  vuela: T('vuela'),
  raton: T('ratón'),
  llegar: T('llegar'),
  secreto: T('secreto'),
  pero2: T('pero', 2),
  girando: T('girando'),
  atras: T('atrás'),
  es2: T('ojos', 2) - 0.35,
  fijos: T('fijos'),
  faros: T('faros'),
  mirar: T('mirar'),
  gira: T('gira'),
  cuartos: T('cuartos'),
  vuelta: T('vuelta'),
  cara2: T('cara', 2),
  antena: T('antena'),
  sonido: T('sonido'),
  oidos: T('oídos'),
  pero3: T('pero', 3),
  escupir: T('escupir'),
  bolita1: T('bolita', 1),
  huesitos: T('huesitos'),
  es3: T('traga') - 0.45,
  traga: T('traga'),
  enteras: T('enteras'),
  digerir: T('digerir'),
  huesos: T('huesos'),
  devuelve: T('devuelve'),
  bolita2: T('bolita', 2),
  carne2: T('carne', 2),
  sirve: T('sirve'),
  ratones: T('ratones'),
  pero4: T('pero', 4),
  importante: T('importante'),
  es4: T('volar') - 0.9,
  volar: T('volar'),
  cazar: T('cazar'),
  encerrada: T('encerrada'),
  enferma: T('enferma'),
  ahora: T('ahora'),
  chillido: T('chillido'),
  campo: T('campo'),
  fantasma: T('fantasma'),
  ella: T('ella'),
};

// ---------- lechuza (mira a +X, patas en y=0, alto ~0.36 m) ----------
const BUFF = '#d9a35c';
const BUFF2 = '#c48c48';
const BLANCO = '#fbf6ee';
const ARO = '#c98a4a';
const PICO = '#ead6bc';
const corazonForma = (k: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.075 * k);
  s.bezierCurveTo(0.065 * k, -0.035 * k, 0.08 * k, 0.045 * k, 0.038 * k, 0.065 * k);
  s.bezierCurveTo(0.016 * k, 0.075 * k, 0.002 * k, 0.058 * k, 0, 0.05 * k);
  s.bezierCurveTo(-0.002 * k, 0.058 * k, -0.016 * k, 0.075 * k, -0.038 * k, 0.065 * k);
  s.bezierCurveTo(-0.08 * k, 0.045 * k, -0.065 * k, -0.035 * k, 0, -0.075 * k);
  return s;
};
const geoDisco = (k: number, prof: number) =>
  G(`discoLech|${k}|${prof}`, () => {
    const g = new THREE.ExtrudeGeometry(corazonForma(k), {depth: prof, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 18});
    g.translate(0, 0, -prof / 2);
    return g;
  });
const geoAla = G('alaLech', () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.06, 0.02, 0.2, 0.05, 0.36, 0.02);
  s.bezierCurveTo(0.3, -0.04, 0.24, -0.08, 0.16, -0.1);
  s.bezierCurveTo(0.1, -0.11, 0.04, -0.09, 0, -0.06);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 14});
  g.translate(0, 0, -0.006);
  return g;
});

/** Lechuza de campanario. giro: giro de la cabeza (rad). vuela: alas abiertas. */
export const Lechuza: React.FC<{
  t: number;
  giro?: number;
  vuela?: number;
  chilla?: number;
  escupe?: number;
  triste?: number;
  traga?: number;
  inclina?: number;
}> = ({t, giro = 0, vuela = 0, chilla = 0, escupe = 0, triste = 0, traga = 0, inclina = 0}) => {
  const parp = (t * 0.7) % 3.1 < 0.12 ? 0.15 : 1;
  const aleteo = vuela * (0.35 + Math.sin(t * 7) * 0.55);
  const pena = triste * 0.12;
  return (
    <group rotation={[0, 0, -vuela * 0.35]}>
      {/* patas */}
      {vuela < 0.5 &&
        [-1, 1].map((s) => (
          <group key={s} position={[0.01, 0, s * 0.03]}>
            <P geo={capsula(0.014, 0.05, 8)} color={BLANCO} position={[0, 0.035, 0]} />
            {[-1, 0, 1].map((k) => (
              <P key={k} geo={capsula(0.004, 0.02, 4)} color="#4a4038" position={[0.012, 0.003, k * 0.008]} rotation={[0, -k * 0.4, Math.PI / 2]} linea={0} silueta={0.6} />
            ))}
          </group>
        ))}
      {/* cuerpo: frente blanco, lomo ocre */}
      <group position={[0, 0.16 - pena * 0.3, 0]} rotation={[0, 0, pena + escupe * 0.35]}>
        <P geo={esf(0.1, 26)} color={BLANCO} scale={[0.9, 1.4, 0.88]} />
        <P geo={esf(0.1, 26)} color={BUFF} position={[-0.03, 0.01, 0]} scale={[0.75, 1.38, 0.9]} />
        {Array.from({length: 10}, (_, i) => (
          <P key={i} geo={esf(0.006, 6)} color="#5a4a3a" position={[-0.075 + rnd(i) * 0.02, 0.06 - rnd(i + 3) * 0.14, (rnd(i + 5) - 0.5) * 0.12]} linea={0} silueta={0} sombra={false} />
        ))}
        {/* cola */}
        <P geo={cajaR(0.05, 0.08, 0.07, 0.02)} color={BUFF2} position={[-0.085, -0.1, 0]} rotation={[0, 0, 0.6]} />
        {/* alas */}
        {[-1, 1].map((s) =>
          vuela < 0.5 ? (
            <P key={s} geo={esf(0.07, 18)} color={BUFF} position={[-0.02, 0.0, s * 0.075]} scale={[0.95, 1.5, 0.32]} rotation={[s * 0.1, 0, 0.12 + pena]} />
          ) : (
            <group key={s} position={[0, 0.08, s * 0.06]} rotation={[s * (Math.PI / 2 - 0.2 + aleteo), 0, 0]}>
              <group rotation={[0, 0, 0]} scale={[1, 1, 1]}>
                <group rotation={[0, 0, -0.1]}>
                  <group rotation={[-Math.PI / 2, 0, -Math.PI / 2]} scale={[1.1, 1.1, 1]}>
                    <P geo={geoAla} color={BUFF} />
                  </group>
                </group>
              </group>
            </group>
          ),
        )}
        {/* cabeza */}
        <group position={[0.02, 0.16, 0]} rotation={[0, giro, -triste * 0.25 + escupe * 0.45 - traga * 0.5 + inclina]}>
          <P geo={esf(0.08, 26)} color={BUFF} scale={[0.85, 0.95, 1]} />
          {/* disco facial en corazón */}
          <group position={[0.045, -0.005, 0]} rotation={[0, Math.PI / 2, 0]}>
            <P geo={geoDisco(1.12, 0.01)} color={ARO} position={[0, 0, -0.006]} />
            <P geo={geoDisco(1, 0.012)} color={BLANCO} />
            {/* ojos */}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.028, 0.012, 0.01]}>
                <P geo={esf(0.016, 14)} color="#16171c" scale={[1, parp, 0.6]} linea={0} silueta={0.8} />
                <P geo={esf(0.005, 8)} color="#ffffff" position={[s * -0.005, 0.006, 0.009]} scale={[1, parp, 1]} linea={0} silueta={0} sombra={false} />
              </group>
            ))}
            {/* pico */}
            <group position={[0, -0.022, 0.012]}>
              <P geo={G('picoLech', () => new THREE.ConeGeometry(0.009, 0.03, 10))} color={PICO} rotation={[Math.PI + 0.4, 0, 0]} />
              {chilla > 0.05 && <P geo={esf(0.01, 8)} color="#7a3a3a" position={[0, -0.012, 0.006]} scale={[1, chilla * 1.3, 0.6]} linea={0} silueta={0} />}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- utilería ----------
const Raton: React.FC<{t: number; corre?: number}> = ({t, corre = 0}) => (
  <group rotation={[0, 0, corre ? Math.sin(t * 30) * 0.05 : 0]}>
    <P geo={esf(0.03, 14)} color="#9a9a9e" position={[0, 0.026, 0]} scale={[1.5, 0.9, 1]} />
    <P geo={esf(0.02, 12)} color="#9a9a9e" position={[0.045, 0.034, 0]} scale={[1.2, 1, 1]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.012, 10)} color="#f2b4b8" position={[0.04, 0.055, s * 0.016]} scale={[0.4, 1, 1]} />
    ))}
    <P geo={esf(0.004, 6)} color="#16171c" position={[0.062, 0.04, 0.009]} linea={0} silueta={0} />
    <P geo={esf(0.004, 6)} color="#16171c" position={[0.062, 0.04, -0.009]} linea={0} silueta={0} />
    <P geo={capsula(0.003, 0.08, 4)} color="#d8a0a4" position={[-0.075, 0.02, 0]} rotation={[0, 0, Math.PI / 2 + Math.sin(t * 6) * 0.2]} linea={0} silueta={0.5} />
  </group>
);
const Bolita: React.FC<{abre?: number}> = ({abre = 0}) => (
  <group>
    {abre < 0.02 ? (
      <P geo={esf(0.03, 14)} color="#8d8a86" scale={[1.5, 0.85, 0.9]} />
    ) : (
      <>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * abre * 0.04, 0, 0]} rotation={[0, 0, s * abre * 0.6]}>
            <P geo={G('mediaBolita', () => new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI))} color="#8d8a86" rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]} scale={[0.9, 0.85, 1.5]} />
          </group>
        ))}
        {Array.from({length: 6}, (_, i) => (
          <P key={i} geo={capsula(0.003, 0.018, 4)} color="#f6f0e2" position={[(rnd(i) - 0.5) * 0.04 * abre, 0.005 + rnd(i + 2) * 0.012, (rnd(i + 4) - 0.5) * 0.02]} rotation={[rnd(i) * 3, rnd(i + 1) * 3, 0]} scale={abre} linea={0} silueta={0.6} />
        ))}
        <P geo={esf(0.008, 8)} color="#f6f0e2" position={[0, 0.012, 0]} scale={abre} linea={0} silueta={0.6} />
      </>
    )}
  </group>
);
/** Pluma gigante con borde de peine (para el primer plano). */
const PlumaPeine: React.FC = () => (
  <group>
    <P geo={G('plumaG', () => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.bezierCurveTo(0.12, 0.08, 0.2, 0.35, 0.05, 0.62);
      s.bezierCurveTo(-0.05, 0.4, -0.08, 0.15, 0, 0);
      const g = new THREE.ExtrudeGeometry(s, {depth: 0.01, bevelEnabled: false, curveSegments: 20});
      return g;
    })} color={BUFF} />
    <P geo={capsula(0.006, 0.62, 6)} color="#f6efe2" position={[0.02, 0.31, 0.012]} rotation={[0, 0, -0.06]} linea={0} />
    {Array.from({length: 18}, (_, i) => {
      const u = i / 17;
      const x = 0.1 + Math.sin(u * Math.PI) * 0.06 - u * 0.05;
      return <P key={i} geo={cajaR(0.03, 0.006, 0.008, 0.002)} color="#f6efe2" position={[x + 0.03, 0.06 + u * 0.5, 0.005]} rotation={[0, 0, -0.3]} linea={0} silueta={0.6} />;
    })}
  </group>
);
const Transportadora: React.FC = () => (
  <group>
    {/* caja hueca: fondo, techo, atrás y costados (el frente es la puerta de rejas) */}
    <P geo={cajaR(0.6, 0.04, 0.42, 0.02)} color="#e8e2d6" position={[0, 0.02, 0]} />
    <P geo={cajaR(0.6, 0.46, 0.04, 0.02)} color="#e8e2d6" position={[0, 0.23, -0.19]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.04, 0.46, 0.42, 0.02)} color="#e8e2d6" position={[s * 0.28, 0.23, 0]} />
    ))}
    {[-1, 1].map((s) => (
      <P key={`v${s}`} geo={cajaR(0.03, 0.03, 0.2, 0.01)} color="#c8d0d8" position={[s * 0.285, 0.3, 0.05]} linea={0} />
    ))}
    <P geo={cajaR(0.62, 0.06, 0.44, 0.03)} color="#5fa0c8" position={[0, 0.46, 0]} />
    <P geo={toro(0.07, 0.014)} color="#5fa0c8" position={[0, 0.51, 0]} scale={[1.4, 1, 1]} />
    {/* puerta de rejas al frente (+Z) */}
        {Array.from({length: 4}, (_, i) => (
      <P key={i} geo={cil(0.005, 0.005, 0.36, 6)} color="#c8ccd4" position={[-0.18 + i * 0.12, 0.24, 0.215]} linea={0} silueta={0.6} />
    ))}
    {[0.06].map((y) => (
      <P key={y} geo={cajaR(0.42, 0.02, 0.02, 0.006)} color="#c8ccd4" position={[0, y, 0.215]} linea={0} silueta={0.6} />
    ))}
  </group>
);
/** Jaula grande en pie (con percha). La lechuza se para en la percha. */
const JAULA: [number, number, number] = [1.35, 0, -0.95];
const PERCHA_Y = 0.95;
const JaulaGrande: React.FC<{cuenco?: number; raton?: boolean}> = ({cuenco = 1, raton}) => (
  <group position={JAULA}>
    <P geo={cil(0.05, 0.08, 0.72, 12)} color="#8a6a4a" position={[0, 0.36, 0]} />
    <P geo={cil(0.25, 0.28, 0.04, 24)} color="#8a6a4a" position={[0, 0.02, 0]} />
    <group position={[0, 0.72, 0]}>
      <P geo={cil(0.34, 0.35, 0.05, 36)} color="#e8e2d6" position={[0, 0.025, 0]} />
      {Array.from({length: 22}, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        return <P key={i} geo={cil(0.005, 0.005, 0.7, 5)} color="#c8ccd4" position={[Math.cos(a) * 0.33, 0.37, Math.sin(a) * 0.33]} silueta={0.5} linea={0} sombra={false} />;
      })}
      {[0.2, 0.5].map((y) => (
        <P key={y} geo={toro(0.33, 0.006)} color="#c8ccd4" position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} silueta={0.4} linea={0} />
      ))}
      <P geo={G('cupulaL', () => new THREE.SphereGeometry(0.335, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2))} color="#d8dce4" position={[0, 0.72, 0]} scale={[1, 0.4, 1]} opacity={0.35} silueta={0} linea={0.8} umbral={10} sombra={false} />
      <P geo={toro(0.03, 0.008)} color="#c8ccd4" position={[0, 0.88, 0]} />
      <P geo={cil(0.01, 0.01, 0.6, 8)} color="#b08a60" position={[0, PERCHA_Y - 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} />
      {cuenco > 0.01 && (
        <group position={[0.16, 0.05, 0.12]} scale={0.7 * cuenco}>
          <Cuenco comida="#c8504a" n={18} />
        </group>
      )}
      {raton && (
        <group position={[-0.12, 0.05, 0.14]} rotation={[0, 0.6, 0]} scale={1.3}>
          <Raton t={0} />
        </group>
      )}
    </group>
  </group>
);
const EN_PERCHA: [number, number, number] = [JAULA[0], 0.72 + PERCHA_Y - 0.72 + 0.01, JAULA[2]];

// ---------- tío con piloto y sombrero (Inglaterra, lluvia) ----------
const TioIngles: React.FC<{t: number; anda: number; brazos: number; saluda: number; susto?: number; ofrece?: number}> = ({t, anda, brazos, saluda, susto = 0, ofrece = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const PIL = '#6f7a4e';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.1, 0.66)} color="#3e3a44" position={[0, -0.43, 0]} />
          <P geo={cajaR(0.2, 0.13, 0.34, 0.06)} color="#2a201a" position={[0, -0.88, 0.07]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        {/* piloto largo */}
        <P geo={capsula(0.32, 0.5, 24)} color={PIL} position={[0, 1.33, 0]} scale={[1, 1, 0.88]} />
        <P geo={cil(0.3, 0.38, 0.45, 24)} color={PIL} position={[0, 0.88, 0]} scale={[1, 1, 0.86]} />
        <P geo={toro(0.31, 0.035)} color="#4e5636" position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.88, 1]} />
        {[1.5, 1.32, 1.14].map((y, i) => (
          <P key={i} geo={esf(0.02, 10)} color="#3a301e" position={[0.1, y, 0.27]} linea={0} silueta={0} />
        ))}
        {/* bufanda */}
        <P geo={toro(0.17, 0.05)} color="#c0392b" position={[0, 1.76, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <P geo={cajaR(0.1, 0.32, 0.04, 0.02)} color="#c0392b" position={[0.1, 1.55, 0.27]} rotation={[0.1, 0, 0.08]} />
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ox0 = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * Math.max(brazos, s > 0 ? ofrece : 0);
          const oz0 = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          const ox = lerp(ox0, -2.5 + Math.sin(t * 18 + s) * 0.08, susto);
          const oz = lerp(oz0, -0.45, susto);
          return (
            <group key={s} position={[s * 0.38, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.3)} color={PIL} position={[0, -0.18, 0]} />
              <P geo={capsula(0.075, 0.26)} color={PIL} position={[0, -0.5, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0, 2.04, 0]}>
          <P geo={esf(0.3, 36)} color={PIEL} scale={[1, 1.02, 0.96]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.07, 14)} color="#e7a585" position={[s * 0.29, 0.0, 0]} scale={[0.5, 1, 0.8]} />
          ))}
          <P geo={esf(0.072, 18)} color="#e8967a" position={[0, -0.02, 0.29]} scale={[1, 0.9, 0.9]} />
          {[-1, 1].map((s) => (
            <P key={s} geo={capsula(0.035, 0.09)} color="#4b3326" position={[s * 0.065, -0.105, 0.265]} rotation={[0, 0, s * 1.3]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, -0.06, 0.235]} rotation={[0, s * 0.6, 0]}>
              <circleGeometry args={[0.05, 20]} />
              <meshBasicMaterial color="#f08a7a" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15 + susto * 0.3, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={esf(0.008, 6)} color="#ffffff" position={[s * 0.1 + 0.01, 0.077, 0.315]} linea={0} silueta={0} sombra={false} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15 + susto * 0.04, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* bombín */}
          <P geo={cil(0.36, 0.37, 0.025, 40)} color="#2a2a30" position={[0, 0.2, 0]} rotation={[0.06, 0, 0]} />
          <P geo={esf(0.25, 30)} color="#2a2a30" position={[0, 0.24, 0]} scale={[1, 0.85, 1]} />
          <P geo={toro(0.245, 0.025)} color="#5a2a2a" position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
        </group>
      </group>
      {/* paraguas cerrado colgando del brazo */}
      <group position={[-0.5, 0.95, 0.12]} rotation={[0.05, 0, 0.08]}>
        <P geo={cil(0.035, 0.008, 0.75, 12)} color="#2a2a30" position={[0, -0.3, 0]} />
        <P geo={toro(0.05, 0.012)} color="#6b4a2b" position={[0.05, 0.1, 0]} rotation={[0, 0, 0]} scale={[1, 1, 1]} />
      </group>
    </group>
  );
};
/** Tío acostado en la cama (se sienta del susto). */
const Cama: React.FC = () => (
  <group>
    <P geo={cajaR(1.2, 0.35, 2.1, 0.05)} color="#a8774f" position={[0, 0.18, 0]} />
    <P geo={cajaR(1.12, 0.18, 2.0, 0.08)} color="#f6f2ea" position={[0, 0.44, 0]} />
    <P geo={cajaR(1.25, 0.9, 0.08, 0.04)} color="#9c6b48" position={[0, 0.45, -1.05]} />
    <P geo={cajaR(0.6, 0.12, 0.3, 0.06)} color="#ffffff" position={[0, 0.58, -0.8]} />
  </group>
);

// ---------- dormitorio de noche ----------
const DX = -30;
const Dormitorio: React.FC = () => (
  <group>
    <Plano w={10} h={8} tex={texPisoTablas()} position={[DX, 0, 1]} rotation={[-Math.PI / 2, 0, 0]} />
    <Plano w={10} h={4} tex={texParedPaneles('#a9b4c8', [10, 1])} position={[DX, 2, -1.6]} />
    <group position={[DX + 0.3, 1.75, -1.57]}>
      <P geo={cajaR(1.1, 1.0, 0.08, 0.03)} color="#e8e4dc" />
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[0.95, 0.85]} />
        <meshBasicMaterial color="#1a2a55" toneMapped={false} />
      </mesh>
      <mesh position={[0.22, 0.2, 0.05]}>
        <circleGeometry args={[0.11, 24]} />
        <meshBasicMaterial color="#fff3c4" toneMapped={false} />
      </mesh>
    </group>
    <group position={[DX - 0.5, 0, -0.5]}>
      <Cama />
    </group>
    {/* mesita con velador */}
    <group position={[DX + 0.6, 0, -1.25]}>
      <P geo={cajaR(0.4, 0.5, 0.36, 0.03)} color="#b8865a" position={[0, 0.25, 0]} />
      <P geo={cil(0.03, 0.05, 0.25, 12)} color="#e8e2d6" position={[0, 0.62, 0]} />
      <P geo={cil(0.08, 0.13, 0.15, 16)} color="#f2d89a" position={[0, 0.8, 0]} />
    </group>
  </group>
);
const JAULA_D: [number, number, number] = [DX + 1.25, 0, -0.95];

// ---------- campo de noche ----------
const CX = 40;
let _cielo: THREE.CanvasTexture | null = null;
const texLuna = () =>
  (_cielo ??= canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,246,200,0.9)');
    gr.addColorStop(0.45, 'rgba(255,246,200,0.25)');
    gr.addColorStop(1, 'rgba(255,246,200,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#fff6d0';
    g.beginPath();
    g.arc(128, 128, 46, 0, Math.PI * 2);
    g.fill();
  }));
const Arbol: React.FC<{h: number; i: number}> = ({h, i}) => (
  <group>
    <P geo={cil(0.08, 0.12, h, 10)} color="#3a2e2a" position={[0, h / 2, 0]} />
    {[0, 1, 2].map((k) => (
      <P key={k} geo={esf(0.6 + rnd(i + k) * 0.25, 16)} color={['#2f4a3e', '#2a4438', '#355244'][k]} position={[Math.cos(k * 2.1 + i) * 0.35, h + (rnd(k + i) - 0.3) * 0.4, Math.sin(k * 2.1 + i) * 0.3]} />
    ))}
  </group>
);
const POSTE: [number, number, number] = [CX + 0.4, 0, -0.3];
const Campo: React.FC<{t: number}> = ({t}) => (
  <group>
    <mesh position={[CX, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshToonMaterial color="#5a7a6a" map={texPasto()} />
    </mesh>
    {/* cerca */}
    {Array.from({length: 9}, (_, i) => (
      <group key={i} position={[CX - 3.2 + i * 0.9, 0, -0.3]}>
        <P geo={cajaR(0.1, 1.1, 0.1, 0.02)} color="#6a5240" position={[0, 0.55, 0]} />
      </group>
    ))}
    {[0.45, 0.85].map((y) => (
      <P key={y} geo={cajaR(7.4, 0.07, 0.05, 0.015)} color="#6a5240" position={[CX + 0.4, y, -0.3]} />
    ))}
    {[
      [-3, -4, 2.2],
      [2.5, -5, 2.6],
      [-6, -7, 2.4],
      [5.5, -6.5, 2.2],
      [0.5, -9, 2.8],
    ].map(([x, z, h], i) => (
      <group key={i} position={[CX + x, 0, z]}>
        <Arbol h={h} i={i} />
      </group>
    ))}
    {/* luna y estrellas */}
    <sprite position={[CX + 3.5, 6.5, -14]} scale={[4, 4, 1]}>
      <spriteMaterial map={texLuna()} transparent depthWrite={false} toneMapped={false} />
    </sprite>
    {Array.from({length: 40}, (_, i) => (
      <mesh key={i} position={[CX + (rnd(i) - 0.5) * 30, 3 + rnd(i + 3) * 7, -16]}>
        <circleGeometry args={[0.03 + rnd(i + 5) * 0.03, 6]} />
        <meshBasicMaterial color="#fff8d8" transparent opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))} toneMapped={false} />
      </mesh>
    ))}
  </group>
);
const Fantasma: React.FC<{t: number; o: number}> = ({t, o}) =>
  o <= 0.01 ? null : (
    <group position={[0, Math.sin(t * 3) * 0.05, 0]} scale={o}>
      <P geo={esf(0.22, 20)} color="#f4f6ff" position={[0, 0.3, 0]} scale={[1, 1.1, 1]} />
      <P geo={cil(0.22, 0.28, 0.35, 20)} color="#f4f6ff" position={[0, 0.08, 0]} />
      {[-1, 1].map((s) => (
        <P key={s} geo={esf(0.035, 10)} color="#16171c" position={[s * 0.07, 0.34, 0.19]} scale={[1, 1.4, 0.6]} linea={0} silueta={0} />
      ))}
      <P geo={esf(0.03, 10)} color="#16171c" position={[0, 0.22, 0.2]} scale={[1, 1.3, 0.5]} linea={0} silueta={0} />
    </group>
  );

// ---------- cámaras ----------
type V3 = [number, number, number];
const orb = (o: V3, d: number, az: number, el: number, fov: number) => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ESC = 1.6; // escala de la lechuza (dibujo)

type Tramo = 'tio' | 'jaula' | 'noche' | 'caza' | 'gira' | 'faros' | 'escupe' | 'bolita' | 'importante' | 'libre' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.pero1 - 0.15) return 'jaula';
  if (t < ev.es1 - 0.15) return 'noche';
  if (t < ev.pero2 - 0.15) return 'caza';
  if (t < ev.es2) return 'gira';
  if (t < ev.pero3 - 0.15) return 'faros';
  if (t < ev.es3) return 'escupe';
  if (t < ev.pero4 - 0.15) return 'bolita';
  if (t < ev.es4) return 'importante';
  if (t < ev.ahora - 0.2) return 'libre';
  return 'final';
};
const deNoche = (tr: Tramo) => tr === 'noche' || tr === 'caza' || tr === 'libre' || tr === 'final';
const enCampo = (tr: Tramo, t: number) => tr === 'caza' || tr === 'final' || (tr === 'libre' && t < ev.encerrada - 0.35);

/** Vuelo por el campo de noche. */
const vueloCaza = (t: number): V3 => {
  const u = (t - (ev.es1 - 0.15)) / (ev.llegar + 0.3 - (ev.es1 - 0.15));
  return [CX - 3.5 + u * 4.2, lerp(2.4, 0.45, cl(u) ** 1.6), lerp(1.2, 0.9, u)];
};
const RATON_C: V3 = [CX + 0.85, 0, 0.95];
const vueloLibre = (t: number): V3 => {
  const a = (t - ev.es4) * 0.9;
  return [CX + Math.cos(a) * 2.2, 1.8 + Math.sin(a * 2) * 0.25, 0.4 + Math.sin(a) * 1.4];
};

const NOCHE_LUZ = <LucesSuaves area={6} centro={[CX, 0.8, -0.5]} dir={[0.4, 1, -0.6]} sol={0.95} cielo={1.25} tono="#b8c8ff" />;

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let set: 'sala' | 'dormitorio' | 'campo' = 'sala';
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[-0.4, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />;
  let noche = 0;
  let k = 1.9;
  const perchaW: V3 = EN_PERCHA;
  const caraJ: V3 = mas(perchaW, [0, 0.5, 0]);
  const dirL = (az: number): V3 => [Math.sin(az), 0, Math.cos(az)];
  const frente = (az: number, d: number): V3 => mas(caraJ, [Math.sin(az) * d, 0, Math.cos(az) * d]);

  if (tr === 'tio') {
    // el tío entra con la transportadora
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.55, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const TR: V3 = [0, 1.18, 0.62];
    cosas = (
      <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
        <TioIngles t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[TR[0], TR[1] - 0.25 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), TR[2]]}>
          <group position={[0, 0.05, 0.0]} rotation={[0, -Math.PI / 2 + 0.1, 0]} scale={ESC * 0.62}>
            <Lechuza t={t} giro={Math.sin(t * 0.9) * 0.4} />
          </group>
          <Transportadora />
        </group>
      </group>
    );
    const caja: V3 = [-0.55, 1.12, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.7, 1.6, 5.4], [-1.2, 1.2, 0], 42],
        orbP(ev.pajaro - 0.5, caja, 2.6, 0.2, 0.08, 34),
        orbP(ev.cara - 0.4, mas(caja, [0, 0.1, 0.1]), 1.9, 0.1, 0.04, 30),
        [ev.felicidades - 0.25, [-0.4, 1.55, 4.6], [-0.55, 1.25, 0], 42],
      ],
      0.8,
    );
  } else if (tr === 'jaula' || tr === 'gira' || tr === 'faros' || tr === 'escupe' || tr === 'bolita' || tr === 'importante' || (tr === 'libre' && t >= ev.encerrada - 0.35)) {
    // en la jaula de la sala
    const lk: React.ComponentProps<typeof Lechuza> = {t};
    let extra: React.ReactNode = null;
    let raton = false;
    let cuenco = 1;
    let tio: React.ReactNode = null;
    let lry = 0.25; // mira hacia la cámara
    if (tr === 'jaula') {
      cam = poseCamara(t, [orbP(ev.pones - 0.3, mas(perchaW, [0, 0.05, 0]), 2.9, 0.2, 0.12, 38), orbP(ev.carne1 - 0.4, mas(perchaW, [0.05, -0.05, 0.05]), 2.7, 0.3, 0.2, 36)], 0.8);
      cuenco = r(t, ev.carne1 - 0.2, 0.3);
    } else if (tr === 'gira') {
      lk.giro = -2.6 * r(t, ev.girando - 0.2, 1.4) + 2.6 * r(t, ev.atras + 0.2, 0.5);
      cam = orb(mas(caraJ, [0, -0.08, 0]), 2.3, 0.35, 0.05, 32);
    } else if (tr === 'faros') {
      const cuello = ventana(t, ev.gira - 0.3, ev.cara2 - 0.2, 0.3);
      lk.giro = cuello * Math.sin((t - ev.gira) * 1.6) * 2.35;
      const faros = ventana(t, ev.fijos - 0.3, ev.mirar - 0.2, 0.25);
      const ant = r(t, ev.antena - 0.6, 0.3);
      extra = (
        <>
          {faros > 0 &&
            [-1, 1].map((s) => (
              <mesh key={s} position={mas(frente(0.25, 0.62), [Math.cos(0.25) * s * 0.06, 0.02, -Math.sin(0.25) * s * 0.06])} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dirL(0.25)).multiplyScalar(-1))}>
                <coneGeometry args={[0.18, 1.0, 20, 1, true]} />
                <meshBasicMaterial color="#fff2a8" transparent opacity={0.28 * faros} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
              </mesh>
            ))}
          {ant > 0 &&
            [0, 1, 2].map((i) => {
              const ph = (t * 0.9 + i / 3) % 1;
              return (
                <mesh key={i} position={frente(0.25, 0.15 + (1 - ph) * 0.8)} rotation={[0, 0.25, 0]} scale={0.25 + (1 - ph) * 0.5}>
                  <torusGeometry args={[0.3, 0.012, 8, 40, Math.PI * 1.3]} />
                  <meshBasicMaterial color="#ffd23a" transparent opacity={ant * ph} depthWrite={false} />
                </mesh>
              );
            })}
        </>
      );
      cam = poseCamara(
        t,
        [orbP(ev.es2, mas(caraJ, [0, -0.05, 0]), 2.0, 0.9, 0.05, 30), orbP(ev.mirar - 0.3, mas(caraJ, [0, -0.08, 0]), 2.3, 0.3, 0.08, 32), orbP(ev.cara2 - 0.3, mas(caraJ, [0.2, -0.05, 0.2]), 2.6, 1.0, 0.05, 32)],
        0.7,
      );
    } else if (tr === 'escupe') {
      lk.escupe = ventana(t, ev.escupir - 0.3, ev.escupir + 0.6, 0.15) * (0.6 + 0.4 * Math.abs(Math.sin(t * 14)));
      lk.chilla = lk.escupe;
      const cae = r(t, ev.escupir + 0.3, 0.45);
      const piso: V3 = [JAULA[0] + 0.08, 0.72 + 0.06, JAULA[2] + 0.12];
      if (t > ev.escupir + 0.3)
        extra = (
          <group position={[lerp(frente(0.25, 0.12)[0], piso[0], cae), lerp(caraJ[1] - 0.05, piso[1], cae * cae), lerp(frente(0.25, 0.12)[2], piso[2], cae)]} rotation={[0, 0.4, cae * 2]} scale={1.6}>
            <Bolita />
          </group>
        );
      cam = poseCamara(t, [orbP(ev.pero3 - 0.15, mas(perchaW, [0, 0.1, 0]), 3.0, 0.3, 0.1, 36), orbP(ev.huesitos - 0.6, [JAULA[0] + 0.08, 0.85, JAULA[2] + 0.12], 1.1, 0.35, 0.45, 32)], 0.7);
    } else if (tr === 'bolita') {
      // traga el ratón entero, la bolita abierta, carne picada no / ratones sí
      const traga = r(t, ev.traga - 0.2, 0.9);
      lk.traga = ventana(t, ev.traga - 0.3, ev.enteras + 0.5, 0.2);
      if (t < ev.enteras + 0.4)
        extra = (
          <group position={mas(frente(0.25, 0.13 - traga * 0.05), [0, -0.06 - traga * 0.02, 0])} rotation={[0, -Math.PI / 2 + 0.25, Math.PI / 2 + 0.3]} scale={1.3 * (1 - traga * 0.85)}>
            <Raton t={t} />
          </group>
        );
      const abre = r(t, ev.huesos - 0.6, 0.6);
      const mesa: V3 = [JAULA[0] - 1.05, 0, JAULA[2] + 0.55];
      if (t > ev.digerir - 0.6 && t < ev.carne2 - 0.4)
        extra = (
          <>
            {extra}
            <group position={[mesa[0], 0.78, mesa[2]]} scale={3}>
              <Bolita abre={abre} />
            </group>
          </>
        );
      cuenco = t > ev.carne2 - 0.4 ? 1 : 0;
      raton = t > ev.ratones - 0.3;
      if (t > ev.carne2 - 0.4) {
        lry = lerp(0.25, -0.9, ventana(t, ev.carne2 - 0.2, ev.ratones - 0.2, 0.25));
        lk.inclina = -0.2 * ventana(t, ev.carne2 - 0.2, ev.ratones - 0.2, 0.25);
      }
      cam = poseCamara(
        t,
        [
          orbP(ev.es3, mas(caraJ, [0, -0.1, 0]), 2.2, 0.45, 0.06, 32),
          orbP(ev.digerir - 0.5, [mesa[0], 0.82, mesa[2]], 1.2, 0.25, 0.35, 34),
          orbP(ev.carne2 - 0.5, mas(perchaW, [0.05, -0.15, 0.05]), 2.0, 0.3, 0.22, 36),
        ],
        0.7,
      );
      tio = (
        <group position={[JAULA[0] - 1.05, 0, JAULA[2] + 0.55]}>
          <P geo={cajaR(0.6, 0.75, 0.5, 0.04)} color="#b8865a" position={[0, 0.375, 0]} />
        </group>
      );
    } else if (tr === 'importante') {
      lry = -0.5;
      lk.giro = 0.6 + Math.sin(t * 0.8) * 0.15;
      cam = orb(mas(perchaW, [-0.3, 0.2, 0]), lerp(3.0, 2.6, r(t, ev.pero4, 2)), 0.1, 0.12, 38);
    } else {
      // encerrada se enferma
      lk.triste = r(t, ev.encerrada - 0.3, 0.6);
      cuenco = 0;
      cam = orb(mas(perchaW, [0, 0.1, 0]), 2.2, 0.3, 0.12, 36);
      noche = 0.4;
    }
    cosas = (
      <>
        <JaulaGrande cuenco={cuenco} raton={raton} />
        <group position={perchaW} rotation={[0, -Math.PI / 2 + lry, 0]} scale={ESC}>
          <Lechuza {...lk} />
        </group>
        {extra}
        {tio}
      </>
    );
  } else if (tr === 'noche') {
    set = 'dormitorio';
    noche = 1;
    luz = <LucesSuaves area={5} centro={[DX, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={0.7} cielo={1.0} tono="#9fb0ff" />;
    const sienta = r(t, ev.despiertas - 0.1, 0.35);
    const cama: V3 = [DX - 0.5, 0, -0.5];
    const pj: V3 = [JAULA_D[0], 0.72 + PERCHA_Y - 0.72 + 0.01, JAULA_D[2]];
    cosas = (
      <>
        <group position={[cama[0], 0.52, cama[2] - 0.85]} rotation={[lerp(-Math.PI / 2, -0.25, sienta), 0, 0]} scale={0.82}>
          <group position={[0, -0.9, 0]}>
            <TioIngles t={t} anda={0} brazos={0} saluda={0} susto={sienta * 0.5} />
          </group>
        </group>
        {/* frazada */}
        <P geo={cajaR(1.15, 0.16, 1.5, 0.07)} color="#5f86c8" position={[cama[0], 0.6, cama[2] + 0.25]} />
        <group position={[JAULA_D[0] - JAULA[0], 0, JAULA_D[2] - JAULA[2]]}>
          <JaulaGrande cuenco={1} />
        </group>
        <group position={pj} rotation={[0, Math.PI, 0]} scale={ESC}>
          <Lechuza t={t} giro={0} />
        </group>
        {t > ev.mirandote - 0.2 &&
          [-1, 1].map((s) => <Halo key={s} pos={[pj[0] - 0.13, pj[1] + 0.52, pj[2] + s * 0.05]} o={0.55} escala={0.08} color="#fff6c0" />)}
      </>
    );
    cam = poseCamara(
      t,
      [orbP(ev.pero1 - 0.15, [DX + 0.1, 0.9, -0.6], 4.6, 0.15, 0.25, 40), orbP(ev.mirandote - 0.4, mas(pj, [-0.05, 0.48, 0]), 1.5, -1.3, 0.05, 32), orbP(ev.silencio - 0.3, [DX + 0.4, 1.0, -0.7], 3.4, 0.5, 0.15, 38)],
      0.6,
    );
  } else {
    // campo de noche: caza, libre y final
    set = 'campo';
    noche = 1;
    luz = NOCHE_LUZ;
    if (tr === 'caza') {
      const p = vueloCaza(t);
      const llega = t > ev.llegar + 0.2;
      const susto = r(t, ev.llegar + 0.1, 0.25);
      const pluma = ventana(t, ev.borde - 0.4, ev.asi - 0.1, 0.25);
      cosas = (
        <>
          <group position={llega ? [RATON_C[0] - 0.1, 0.02, RATON_C[2] - 0.2] : p} rotation={[0, -0.2, 0]} scale={ESC * 1.2}>
            <Lechuza t={t} vuela={llega ? 0 : 1} />
          </group>
          <group position={[RATON_C[0] + susto * 0.6, RATON_C[1] + Math.sin(susto * Math.PI) * 0.15, RATON_C[2] + susto * 0.3]} rotation={[0, 0.3 + susto * 0.4, 0]} scale={1.8}>
            <Raton t={t} corre={susto} />
          </group>
          {susto > 0 && susto < 1 && <Sprite tex={texEstrella()} pos={[RATON_C[0] + 0.1, 0.35, RATON_C[2] + 0.1]} escala={[0.18, 0.18]} o={1 - susto} rot={t * 4} />}
          {pluma > 0.01 && (
            <group position={mas(p, [0.6, 0.0, 1.2])} rotation={[0.1, -0.4, -0.5]} scale={pluma * 0.7}>
              <PlumaPeine />
            </group>
          )}
        </>
      );
      const ct = llega ? [RATON_C[0] - 0.05, 0.35, RATON_C[2] - 0.1] : t > ev.raton - 0.5 ? [lerp(p[0], RATON_C[0], 0.5), lerp(p[1], 0.3, 0.5), lerp(p[2], RATON_C[2], 0.5)] : p;
      cam = pluma > 0.3 ? orb(mas(p, [0.6, 0.3, 1.2]), 1.8, 0.2, 0.05, 34) : orb(ct as V3, t > ev.raton - 0.5 ? 4.0 : 5.4, 0.25, 0.12, 38);
    } else if (tr === 'libre') {
      const p = vueloLibre(t);
      const a = (t - ev.es4) * 0.9;
      cosas = (
        <group position={p} rotation={[0, -Math.PI / 2 - a, 0]} scale={ESC * 1.2}>
          <Lechuza t={t} vuela={1} />
        </group>
      );
      cam = orb([lerp(CX, p[0], 0.85), lerp(1.6, p[1], 0.85), lerp(0.4, p[2], 0.85)], 4.8, 0.3, 0.1, 40);
    } else {
      const ch = ventana(t, ev.chillido - 0.15, ev.campo + 0.4, 0.12) * (0.6 + 0.4 * Math.abs(Math.sin(t * 12)));
      const fan = ventana(t, ev.fantasma - 0.35, ev.ella - 0.05, 0.2);
      const ch2 = ventana(t, ev.ella - 0.15, ev.ella + 0.9, 0.12);
      const top: V3 = [POSTE[0], 1.12, POSTE[2]];
      cosas = (
        <>
          <group position={top} scale={ESC * 1.3}>
            <group rotation={[0, -Math.PI / 2 + 0.3, 0]}>
              <Lechuza t={t} chilla={Math.max(ch, ch2)} />
            </group>
          </group>
          {Math.max(ch, ch2) > 0.05 && [0, 1].map((i) => <Sprite key={i} tex={texOndas()} pos={[top[0] + 0.25 + i * 0.15, top[1] + 0.6, top[2] + 0.2]} escala={[0.18, 0.36]} o={1} rot={-1.0 + i * 0.3} />)}
          <group position={[POSTE[0] - 0.9, 0.9, POSTE[2] + 0.3]}>
            <Fantasma t={t} o={fan} />
          </group>
          {ch2 > 0 && <Sprite tex={texEstrella()} pos={[POSTE[0] - 0.9, 1.2, POSTE[2] + 0.3]} escala={[0.4, 0.4]} o={ch2 * (1 - r(t, ev.ella + 0.2, 0.4))} rot={t * 3} />}
        </>
      );
      cam = poseCamara(t, [orbP(ev.ahora - 0.2, mas(top, [0, 0.1, 0]), 3.6, 0.25, 0.08, 38), orbP(ev.chillido - 0.3, mas(top, [-0.2, 0.0, 0.1]), 3.0, 0.3, 0.06, 36), orbP(ev.fantasma - 0.5, mas(top, [-0.45, -0.1, 0.15]), 3.8, 0.2, 0.06, 38), orbP(ev.ella - 0.2, mas(top, [-0.1, 0.0, 0.1]), 3.6, 0.25, 0.06, 38)], 0.6);
    }
  }

  return (
    <ConAcabado>
      <Camara {...tele(cam, k)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {set === 'sala' && <Sala t={t} noche={noche} sinCama sinComida />}
      {set === 'dormitorio' && <Dormitorio />}
      {set === 'campo' && <Campo t={t} />}
      {cosas}
    </ConAcabado>
  );
};

/** Flecha corta que apunta al animal y nombre que salta con rebote. */
const NombreFlecha: React.FC<{t: number; t0: number; texto: string; x: number; y: number; desde: [number, number]; punta: [number, number]; hasta: number}> = ({t, t0, texto, x, y, desde, punta, hasta}) => {
  const dt = t - t0;
  if (dt < 0) return null;
  const traza = cl(dt / 0.3);
  const k = cl((dt - 0.18) / 0.45);
  const rebote = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI * 2.2) * Math.exp(-k * 4) * 0.45 - (1 - k) * (1 - k) * 0.9;
  const fuera = 1 - cl((t - hasta) / 0.2);
  const [px, py] = punta;
  const [sx, sy] = desde;
  const cx = (sx + px) / 2 + 110;
  const cy = (sy + py) / 2 + 10;
  const largo = 520;
  return (
    <AbsoluteFill style={{opacity: fuera}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${sx} ${sy} Q${cx} ${cy} ${px} ${py}`} fill="none" stroke="#16171c" strokeWidth={22} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} />
        <path d={`M${sx} ${sy} Q${cx} ${cy} ${px} ${py}`} fill="none" stroke="#ffd23a" strokeWidth={11} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - traza)} />
        {traza >= 1 &&
          (() => {
            const ang = Math.atan2(py - cy, px - cx);
            const a1 = ang + Math.PI * 0.8;
            const a2 = ang - Math.PI * 0.8;
            const L = 48;
            const d = `M${px + Math.cos(a1) * L} ${py + Math.sin(a1) * L} L${px} ${py} L${px + Math.cos(a2) * L} ${py + Math.sin(a2) * L}`;
            return (
              <>
                <path d={d} fill="none" stroke="#16171c" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} fill="none" stroke="#ffd23a" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
              </>
            );
          })()}
      </svg>
      {k > 0 && (
        <div style={{position: 'absolute', left: x - 420, top: y - 60, width: 840, textAlign: 'center', transform: `scale(${Math.max(0, rebote)}) rotate(-6deg)`, transformOrigin: '50% 60%'}}>
          <span style={{fontFamily: FUENTE, fontWeight: 900, fontSize: 118, color: '#ffffff', letterSpacing: 2, WebkitTextStroke: '14px #16171c', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>{texto}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- capa 2D ----------
Object.assign(ICONOS, {
  lechuza: (
    <g>
      <ellipse cx={50} cy={60} rx={28} ry={32} fill="#d9a35c" stroke="#16171c" strokeWidth={4} />
      <path d="M50 76 C30 62 26 40 36 32 C42 28 48 32 50 38 C52 32 58 28 64 32 C74 40 70 62 50 76Z" fill="#fbf6ee" stroke="#c98a4a" strokeWidth={4} />
      <circle cx={42} cy={46} r={5} fill="#16171c" />
      <circle cx={58} cy={46} r={5} fill="#16171c" />
      <path d="M50 54 L46 60 L54 60Z" fill="#ead6bc" />
    </g>
  ),
  peine: (
    <g>
      <rect x={14} y={30} width={72} height={18} rx={5} fill="#d9a35c" stroke="#16171c" strokeWidth={4} />
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={18 + i * 7.6} y={48} width={4} height={24} rx={2} fill="#fbf6ee" stroke="#16171c" strokeWidth={2} />
      ))}
    </g>
  ),
  silencio: (
    <g>
      <path d="M18 40 L34 40 L52 24 L52 76 L34 60 L18 60Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <path d="M64 38 L86 62 M86 38 L64 62" stroke="#e0453a" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  faro: (
    <g>
      <path d="M40 88 L44 30 L56 30 L60 88Z" fill="#ffffff" stroke="#16171c" strokeWidth={4} />
      <rect x={40} y={18} width={20} height={12} rx={2} fill="#ffd23a" stroke="#16171c" strokeWidth={3} />
      <path d="M60 22 L92 10 L92 36Z M40 22 L8 10 L8 36Z" fill="#fff2a8" stroke="#16171c" strokeWidth={2} />
      <path d="M42 54 L58 54 M41 70 L59 70" stroke="#e0453a" strokeWidth={6} />
    </g>
  ),
  giro: (
    <g>
      <path d="M50 16 A34 34 0 1 1 16 50" fill="none" stroke="#16171c" strokeWidth={6} strokeLinecap="round" />
      <path d="M8 40 L16 56 L28 44" fill="none" stroke="#16171c" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <text x={50} y={58} textAnchor="middle" fontSize={22} fontWeight={900} fill="#e0453a">270°</text>
    </g>
  ),
  bolita: (
    <g>
      <ellipse cx={50} cy={56} rx={34} ry={22} fill="#8d8a86" stroke="#16171c" strokeWidth={4} />
      <path d="M32 54 L46 50 M54 62 L68 58 M40 64 L48 66" stroke="#f6f0e2" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  raton: (
    <g>
      <ellipse cx={46} cy={62} rx={26} ry={16} fill="#9a9a9e" stroke="#16171c" strokeWidth={4} />
      <circle cx={70} cy={52} r={11} fill="#9a9a9e" stroke="#16171c" strokeWidth={4} />
      <circle cx={66} cy={40} r={7} fill="#f2b4b8" stroke="#16171c" strokeWidth={3} />
      <path d="M20 64 C8 64 8 80 20 82" fill="none" stroke="#d8a0a4" strokeWidth={4} />
      <circle cx={74} cy={50} r={2.5} fill="#16171c" />
    </g>
  ),
  fantasma: (
    <g>
      <path d="M24 86 L24 44 C24 18 76 18 76 44 L76 86 L66 78 L58 86 L50 78 L42 86 L34 78Z" fill="#f4f6ff" stroke="#16171c" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={40} cy={44} rx={5} ry={7} fill="#16171c" />
      <ellipse cx={60} cy={44} rx={5} ry={7} fill="#16171c" />
    </g>
  ),
});

const IZQ: Ic[] = [
  [ev.inglaterra - 0.05, 'mapa', 'Inglaterra'],
  [ev.corazon - 0.05, 'corazon', 'cara de corazón'],
  [ev.lechuza1 - 0.05, 'lechuza', 'lechuza', 'ok', ev.lechuza1 + 0.3],
  [ev.jaula - 0.05, 'jaula', 'una jaula', 'ok', ev.listo],
  [ev.despiertas - 0.05, 'luna', 'de noche'],
  [ev.caza - 0.05, 'luna', 'caza de noche'],
  [ev.ruido - 0.05, 'silencio', 'vuela sin ruido'],
  [ev.girando - 0.05, 'giro', 'gira la cabeza'],
  [ev.fijos - 0.05, 'ojo', 'ojos fijos'],
  [ev.cuartos - 0.05, 'giro', 'tres cuartos de vuelta'],
  [ev.escupir - 0.05, 'bolita', 'una bolita gris'],
  [ev.enteras - 0.05, 'raton', 'presas enteras'],
  [ev.carne2 - 0.05, 'carne', 'carne picada', 'no', ev.sirve],
  [ev.volar - 0.05, 'lechuza', 'volar cada noche'],
  [ev.chillido - 0.05, 'oido', 'un chillido raro'],
];
const DER: Ic[] = [
  [ev.blanco - 0.05, 'pluma', 'pájaro blanco'],
  [ev.enormes - 0.05, 'ojosGrandes', 'ojos enormes'],
  [ev.felicidades + 0.3, '', ''],
  [ev.carne1 - 0.05, 'carne', 'carne picada', 'ok', ev.listo],
  [ev.mirandote - 0.05, 'ojosMiran', 'te está mirando'],
  [ev.peine - 0.05, 'peine', 'borde de peine'],
  [ev.raton - 0.05, 'raton', 'no la oye llegar'],
  [ev.faros - 0.05, 'faro', 'como faros'],
  [ev.antena - 0.05, 'antena', 'su cara es antena'],
  [ev.huesitos - 0.05, 'hueso', 'llena de huesitos'],
  [ev.bolita2 - 0.05, 'bolita', 'devuelve una bolita'],
  [ev.ratones - 0.05, 'raton', 'ratones enteros', 'ok', ev.ratones + 0.4],
  [ev.enferma - 0.05, 'enfermo', 'encerrada se enferma', 'no', ev.enferma + 0.3],
  [ev.fantasma - 0.05, 'fantasma', 'no es un fantasma', 'no', ev.fantasma + 0.4],
  [ev.ella - 0.05, 'lechuza', 'es ella', 'ok', ev.ella + 0.2],
];

const ROJAS = new Set([
  'inglaterra', 'pájaro', 'blanco', 'corazón', 'ojos', 'negros', 'enormes', 'felicidades', 'lechuza', 'jaula', 'carne', 'picada', 'listo', 'noche', 'despiertas', 'mirándote', 'silencio', 'total',
  'caza', 'plumas', 'borde', 'peine', 'ruido', 'ratón', 'secreto', 'girando', 'cabeza', 'atrás', 'fijos', 'faros', 'cuello', 'tres', 'cuartos', 'antena', 'sonido', 'oídos', 'escupir', 'bolita', 'gris',
  'huesitos', 'traga', 'enteras', 'huesos', 'pelo', 'sirve', 'ratones', 'importante', 'volar', 'cazar', 'encerrada', 'enferma', 'chillido', 'raro', 'campo', 'fantasma', 'ella',
]);
const Subtitulo = crearSubtitulo(datos, ROJAS);

export const LechuzaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = deNoche(tr) && (enCampo(tr, t) || tr === 'noche') ? 'linear-gradient(#0d1636, #22346a 60%, #3a4f86)' : 'linear-gradient(#a9dcf4, #e8f4f8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
        <Escena t={t} />
      </ThreeCanvas>
      <Confeti t={t} t0={ev.felicidades} />
      <Titulo texto="270°" color="#ffd23a" o={ventana(t, ev.cuartos - 0.2, ev.cara2 - 0.3, 0.2)} y={430} size={150} fuente={FUENTE} />
      <Subtitulo t={t} />
      <Ranura t={t} lista={IZQ} x={250} />
      <Ranura t={t} lista={DER} x={830} />
      <NombreFlecha t={t} t0={ev.lechuza1 - 0.05} texto="LECHUZA" x={540} y={1150} desde={[700, 1080]} punta={[600, 920]} hasta={ev.pones - 0.5} />
      <Sello t={t} t0={ev.ella + 0.35} texto="NO ES UN FANTASMA" sub="es una lechuza" color="#5a4aa8" top={1120} />
      <Audio src={staticFile('lechuza/voz.wav')} />
      <Audio src={staticFile('lechuza/musica.wav')} />
    </AbsoluteFill>
  );
};

// Video 59: "Felicidades, tienes un koala" — formato nuevo (pantalla limpia + efectos por frase).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/koala.json';
import {Camara, G, P, Pose, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana, canvasTex} from './kit';
import {Sprite} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, Plano, cajaR, capsula, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FUENTE} from '../serie/tema';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';
import {Aliento, Calor, Impacto, Polvo, Tinte, texBola} from './efectos';

export const DURACION_KOALA = (datos as any).duration as number;
const T = tiemposPalabras(datos);
/** Inicio del bloque i (1 = primero). */
const B = (i: number): number => (datos as any).beats[i - 1].words[0].t;

const ev = {
  australia: T('australia'),
  osito: T('osito'),
  orejas: T('orejas'),
  nariz: T('nariz'),
  abraza: T('abraza'),
  arbol: T('árbol'),
  felicidades: T('felicidades'),
  koala1: T('koala'),
  pones: T('pones'),
  sillon: T('sillón'),
  fruta: T('fruta'),
  verduras: T('verduras'),
  listo: T('listo'),
  b3: B(3),
  prueba: T('prueba'),
  hoja1: T('hoja'),
  lechuga: T('lechuga'),
  b4: B(4),
  eucalipto1: T('eucalipto'),
  cientos: T('cientos'),
  elige: T('elige'),
  pocos: T('pocos'),
  toxicas: T('tóxicas'),
  animales: T('animales'),
  tripa: T('tripa'),
  metros: T('metros'),
  bacterias: T('bacterias'),
  vuelven: T('vuelven'),
  esa: T('esa', 2),
  b5: B(5),
  duerme1: T('duerme'),
  tocas: T('tocas'),
  abre: T('abre'),
  ojo: T('ojo'),
  cerrar: T('cerrar'),
  b6: B(6),
  energia: T('energía'),
  gastar: T('gastar'),
  horas: T('horas'),
  flojera: T('flojera'),
  ahorro: T('ahorro'),
  ese1: T('ese', 1),
  b7: B(7),
  marca: T('marca'),
  mano: T('mano'),
  vidrio: T('vidrio'),
  tuya: T('tuya'),
  b8: B(8),
  huellas: T('huellas'),
  humanas: T('humanas'),
  microscopio: T('microscopio'),
  distinguirlas: T('distinguirlas'),
  b9: B(9),
  huella: T('huella'),
  b10: B(10),
  protegido: T('protegido'),
  vende: T('vende'),
  lado: T('lado'),
  bosques1: T('bosques', 1),
  quemando: T('quemando'),
  talando: T('talando'),
  b11: B(11),
  peluche: T('peluche'),
  arboles: T('árboles'),
};

// ---------- koala (sentado, mira a +X; alto ~0.55 m) ----------
const GRIS = '#9b9ea3';
const GRIS_C = '#c4c7cb';
const BLANCO = '#f1eee8';
const NARIZ = '#2b2727';
export const Koala: React.FC<{
  t: number;
  abraza?: number; // brazos adelante rodeando un tronco
  duerme?: number; // ojos cerrados y cabeza caída
  ojo?: number; // abre un ojo (con duerme=1)
  mastica?: number;
  gira?: number; // gira la cabeza (radianes, + hacia su izquierda)
  mano?: number; // levanta la mano derecha adelante (contra un vidrio)
  hoja?: number; // tiene una hoja en la boca
  rama?: boolean; // rama vertical delante, abrazada
}> = ({t, abraza = 0, duerme = 0, ojo = 0, mastica = 0, gira = 0, mano = 0, hoja = 0, rama = false}) => {
  const resp = Math.sin(t * (duerme > 0.5 ? 1.6 : 2.4)) * 0.006;
  const mand = mastica * Math.abs(Math.sin(t * 9)) * 0.012;
  const cae = duerme * 0.35;
  const cerrado = (s: number) => duerme * (s > 0 ? 1 - ojo : 1);
  return (
    <group>
      {/* patas traseras dobladas */}
      {[-1, 1].map((s) => (
        <group key={`p${s}`}>
          <P geo={esf(0.07, 16)} color={GRIS} position={[0.05, 0.06, s * 0.1]} scale={[1.3, 0.8, 0.9]} />
          <P geo={esf(0.035, 12)} color="#55575c" position={[0.14, 0.025, s * 0.11]} scale={[1.4, 0.6, 1]} />
        </group>
      ))}
      {rama && <P geo={cil(0.018, 0.022, 0.62, 8)} color="#b8ac98" position={[0.15, 0.3, 0]} />}
      {/* cuerpo */}
      <group position={[0, resp, 0]}>
        <P geo={esf(0.165, 28)} color={GRIS} position={[0, 0.2, 0]} scale={[0.88, 1.12, 0.92]} />
        <P geo={esf(0.12, 22)} color={BLANCO} position={[0.065, 0.2, 0]} scale={[0.75, 1.15, 0.9]} silueta={0} />
        {/* brazos */}
        {[-1, 1].map((s) => {
          const ab = s > 0 && mano > 0 ? 0 : abraza;
          const lev = s > 0 ? mano : 0;
          return (
            <group key={`b${s}`} position={[0.03, 0.31, s * 0.12]} rotation={[s * lerp(0.15, -0.55, ab), lerp(0, -0.4, ab) * s - lev * 0.2 * s, lerp(-0.25, 1.25, ab) + lev * 1.9]}>
              <P geo={capsula(0.045, 0.16, 12)} color={GRIS} position={[0, -0.1, 0]} />
              <P geo={esf(0.042, 12)} color="#5d6064" position={[0, -0.2, 0]} scale={[1, 0.8, 1.1]} />
              {[0, 1, 2].map((k) => (
                <P key={k} geo={capsula(0.006, 0.02, 4)} color="#2a2626" position={[0.03, -0.225, (k - 1) * 0.018]} rotation={[0, 0, -0.4]} linea={0} silueta={0.4} />
              ))}
            </group>
          );
        })}
        {/* cabeza */}
        <group position={[0.02, 0.43, 0]} rotation={[0, gira, -cae * 0.6]}>
          <group position={[0, -cae * 0.04, 0]}>
            <P geo={esf(0.13, 30)} color={GRIS} scale={[0.9, 0.92, 1.05]} />
            {/* orejas peludas */}
            {[-1, 1].map((s) => (
              <group key={`o${s}`} position={[-0.02, 0.08, s * 0.13]} rotation={[s * 0.3, 0, 0]}>
                <P geo={esf(0.075, 18)} color={GRIS} scale={[0.45, 1, 1.1]} />
                <P geo={esf(0.06, 16)} color={BLANCO} position={[0.018, 0, 0]} scale={[0.35, 0.85, 0.95]} silueta={0} />
                {Array.from({length: 7}, (_, k) => {
                  const a = -0.4 + (k / 6) * 3.4;
                  return <P key={k} geo={esf(0.022, 8)} color={k % 2 ? BLANCO : '#e2e0da'} position={[0.012, Math.cos(a) * 0.072, Math.sin(a) * 0.08 * s]} linea={0} silueta={0.4} />;
                })}
              </group>
            ))}
            {/* nariz de goma */}
            <P geo={capsula(0.032, 0.05, 14)} color={NARIZ} position={[0.115, -0.01, 0]} scale={[0.75, 1, 1]} />
            <P geo={esf(0.012, 8)} color="#6b6666" position={[0.135, 0.02, 0.012]} linea={0} silueta={0} />
            {/* ojos */}
            {[-1, 1].map((s) =>
              cerrado(s) > 0.5 ? (
                <P key={`e${s}`} geo={capsula(0.004, 0.024, 4)} color="#1c1614" position={[0.1, 0.035, s * 0.055]} rotation={[Math.PI / 2, 0, 0]} linea={0} silueta={0} />
              ) : (
                <group key={`e${s}`}>
                  <P geo={esf(0.016, 10)} color="#1c1614" position={[0.098, 0.035, s * 0.056]} linea={0} silueta={0.5} />
                  <P geo={esf(0.005, 6)} color="#ffffff" position={[0.112, 0.042, s * 0.052]} linea={0} silueta={0} />
                </group>
              ),
            )}
            {/* boca y hoja */}
            <P geo={esf(0.03, 12)} color={GRIS_C} position={[0.095, -0.06 - mand, 0]} scale={[0.8, 0.5, 1]} silueta={0} />
            {hoja > 0.02 && <P geo={capsula(0.012, 0.11 * hoja, 6)} color="#7aa588" position={[0.15, -0.065 - mand, 0.03]} rotation={[0.3, 0, Math.PI / 2 - 0.3]} scale={[1, 1, 0.35]} />}
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- eucalipto ----------
const HOJA_E = ['#7fa58a', '#8cb497', '#6f9a80'];
const Eucalipto: React.FC<{i?: number; alto?: number; quemado?: number}> = ({i = 0, alto = 3.6, quemado = 0}) => {
  const tronco = quemado > 0.5 ? '#3a302a' : '#ddd6c6';
  return (
    <group rotation={[0, i * 1.3, 0]}>
      <P geo={cil(0.09, 0.15, alto, 14)} color={tronco} position={[0, alto / 2, 0]} />
      {quemado < 0.5 &&
        [0.3, 0.6, 0.8].map((h, k) => <P key={k} geo={esf(0.06, 8)} color="#b8ac98" position={[Math.cos(k * 2) * 0.11, alto * h, Math.sin(k * 2) * 0.11]} scale={[0.4, 1.4, 1]} linea={0} silueta={0} />)}
      {/* horqueta */}
      {[-1, 1].map((s) => (
        <P key={s} geo={cil(0.05, 0.07, 1.3, 10)} color={tronco} position={[s * 0.3, alto + 0.5, 0]} rotation={[0, 0, -s * 0.55]} />
      ))}
      {quemado < 0.5 &&
        Array.from({length: 7}, (_, k) => {
          const a = k * 0.9 + i;
          const x = Math.cos(a) * (0.5 + rnd(k + i) * 0.4);
          const z = Math.sin(a) * (0.5 + rnd(k + 3 + i) * 0.4);
          return (
            <group key={k} position={[x, alto + 0.9 + rnd(k + 7) * 0.5, z]}>
              <P geo={esf(0.42, 14)} color={HOJA_E[k % 3]} scale={[1.2, 0.55, 1.1]} />
              {Array.from({length: 6}, (_, j) => (
                <P key={j} geo={capsula(0.02, 0.22, 4)} color={HOJA_E[(k + j) % 3]} position={[Math.cos(j) * 0.35, -0.2, Math.sin(j) * 0.3]} rotation={[0.2 * Math.cos(j), 0, 0.2 * Math.sin(j)]} scale={[1, 1, 0.35]} linea={0} silueta={0.5} />
              ))}
            </group>
          );
        })}
    </group>
  );
};
/** Rama con hojas que el koala sostiene o come (horizontal, a lo largo de +X). */
const Ramita: React.FC<{largo?: number}> = ({largo = 0.4}) => (
  <group>
    <P geo={capsula(0.008, largo, 6)} color="#8a6e52" rotation={[0, 0, Math.PI / 2]} />
    {Array.from({length: 8}, (_, k) => (
      <P key={k} geo={capsula(0.014, 0.08, 6)} color={HOJA_E[k % 3]} position={[-largo / 2 + (k / 7) * largo, -0.03, (k % 2 ? 1 : -1) * 0.02]} rotation={[(k % 2 ? 1 : -1) * 0.5, 0, 0.2]} scale={[1, 1, 0.35]} linea={0} silueta={0.5} />
    ))}
  </group>
);

// ---------- bosque de eucaliptos ----------
const BX = 40;
const ARBOL_K: [number, number, number] = [BX, 0, -0.6]; // árbol del koala (horqueta a ~3.6 m)
const HORQ: [number, number, number] = [BX, 2.3, -0.6];
let _pasto: THREE.Texture | null = null;
const texPastoSeco = () =>
  (_pasto ??= canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#d8c48a';
      g.fillRect(0, 0, 512, 512);
      for (let k = 0; k < 2600; k++) {
        const x = rnd(k) * 512;
        const y = rnd(k + 9) * 512;
        g.strokeStyle = ['#c4ae70', '#b89c5c', '#e4d49c', '#a8925a'][k % 4];
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rnd(k + 3) - 0.5) * 6, y - 8 - rnd(k + 5) * 8);
        g.stroke();
      }
    },
    [18, 18],
  ));
const Bosque: React.FC<{t: number; fuego?: number; tala?: number}> = ({t, fuego = 0, tala = 0}) => (
  <group>
    <Plano w={70} h={70} tex={texPastoSeco()} position={[BX, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    <group position={ARBOL_K}>
      <Eucalipto i={0} />
    </group>
    {[
      [-2.4, -3.2, 3.8],
      [2.6, -2.6, 3.4],
      [-4.5, -6, 4.2],
      [4.2, -7, 4],
      [0.8, -9, 4.4],
      [-1.4, -5.2, 3.6],
      [6.5, -4.5, 3.7],
      [-6.8, -3.5, 3.9],
    ].map(([x, z, h], i) => {
      const lado = x > 0 && i !== 1; // los de la derecha se queman
      const cortado = i === 1 && tala > 0;
      return (
        <group key={i} position={[BX + x, 0, z]}>
          {cortado ? (
            <>
              <P geo={cil(0.15, 0.17, 0.35, 14)} color="#ddd6c6" position={[0, 0.175, 0]} />
              <P geo={cil(0.13, 0.13, 0.02, 14)} color="#e8c89a" position={[0, 0.36, 0]} linea={0} />
              <group position={[0.2, 0.12, 0]} rotation={[0, 0, -Math.PI / 2 * cl(tala)]}>
                <group position={[0, -0.36, 0]}>
                  <Eucalipto i={i} alto={h} />
                </group>
              </group>
            </>
          ) : (
            <Eucalipto i={i} alto={h} quemado={lado ? fuego : 0} />
          )}
          {lado && fuego > 0.05 && <Llamas t={t + i} o={fuego} alto={h} />}
        </group>
      );
    })}
    {/* arbustos bajos */}
    {Array.from({length: 18}, (_, i) => (
      <P key={i} geo={esf(0.3, 10)} color={i % 2 ? '#9ab07a' : '#a8b884'} position={[BX + (rnd(i) - 0.5) * 16, 0.12, -1.5 - rnd(i + 4) * 9]} scale={[1.3, 0.5, 1]} />
    ))}
  </group>
);
const Llamas: React.FC<{t: number; o: number; alto: number}> = ({t, o, alto}) => (
  <>
    {Array.from({length: 7}, (_, k) => {
      const u = (t * 1.6 + k / 7) % 1;
      return (
        <sprite key={k} position={[(rnd(k) - 0.5) * 0.6, alto * (0.2 + rnd(k + 3) * 0.8) + u * 0.6, 0.2]} scale={[0.5 * (1 - u * 0.5), 0.8 * (1 - u * 0.4), 1]}>
          <spriteMaterial map={texBola()} color={u < 0.4 ? '#ffd24a' : '#ff7a2a'} transparent opacity={o * Math.sin(Math.PI * u)} depthWrite={false} />
        </sprite>
      );
    })}
    {Array.from({length: 4}, (_, k) => {
      const u = (t * 0.35 + k / 4) % 1;
      return (
        <sprite key={`h${k}`} position={[(rnd(k + 9) - 0.5) * 0.8, alto + 0.6 + u * 2.4, 0]} scale={[0.8 + u * 1.6, 0.8 + u * 1.6, 1]}>
          <spriteMaterial map={texBola()} color="#6a6060" transparent opacity={o * 0.6 * (1 - u)} depthWrite={false} />
        </sprite>
      );
    })}
  </>
);

// ---------- utilería de la sala ----------
/** Transportadora alta con una rama de eucalipto adentro (el koala va abrazado a la rama). */
const Transportadora: React.FC = () => (
  <group>
    <P geo={cajaR(0.5, 0.04, 0.42, 0.02)} color="#e8e2d6" position={[0, 0.02, 0]} />
    <P geo={cajaR(0.5, 0.62, 0.04, 0.02)} color="#e8e2d6" position={[0, 0.31, -0.19]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={cajaR(0.04, 0.62, 0.42, 0.02)} color="#e8e2d6" position={[s * 0.23, 0.31, 0]} />
    ))}
    <P geo={cajaR(0.52, 0.05, 0.44, 0.03)} color="#c8843a" position={[0, 0.62, 0]} />
    <P geo={toro(0.06, 0.013)} color="#c8843a" position={[0, 0.67, 0]} scale={[1.4, 1, 1]} />
    {Array.from({length: 4}, (_, i) => (
      <P key={i} geo={cil(0.005, 0.005, 0.58, 6)} color="#c8ccd4" position={[-0.165 + i * 0.11, 0.32, 0.205]} linea={0} silueta={0.6} />
    ))}
  </group>
);
const Plato: React.FC<{fruta: number; lechuga?: number}> = ({fruta, lechuga = 1}) => (
  <group scale={fruta}>
    <P geo={cil(0.14, 0.11, 0.03, 24)} color="#f4f0e8" position={[0, 0.015, 0]} />
    <P geo={esf(0.04, 14)} color="#d8342a" position={[-0.05, 0.06, 0.02]} />
    <P geo={capsula(0.018, 0.09, 8)} color="#f2cf3a" position={[0.04, 0.055, -0.03]} rotation={[0, 0.5, Math.PI / 2 + 0.2]} />
    <P geo={G('zanahoria', () => new THREE.ConeGeometry(0.022, 0.12, 10))} color="#f08a2a" position={[0.03, 0.05, 0.06]} rotation={[0, 0, Math.PI / 2]} />
    {lechuga > 0.5 && <P geo={esf(0.06, 12)} color="#8ccc5a" position={[-0.02, 0.05, -0.06]} scale={[1, 0.35, 0.8]} />}
  </group>
);

// ---------- tío australiano (sombrero de ala ancha, camisa caqui, bermuda) ----------
const TioAustralia: React.FC<{t: number; anda: number; brazos: number; saluda: number; toca?: number; mano?: number}> = ({t, anda, brazos, saluda, toca = 0, mano = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const CAQUI = '#c8b48a';
  const BERM = '#7a6a4e';
  const resp = Math.sin(t * 2.2) * 0.008;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.11, 0.24, 14)} color={BERM} position={[0, -0.16, 0]} />
          <P geo={capsula(0.07, 0.3, 12)} color={PIEL} position={[0, -0.52, 0]} />
          <P geo={capsula(0.078, 0.16, 12)} color="#e8e2d2" position={[0, -0.72, 0]} />
          <P geo={cajaR(0.19, 0.14, 0.34, 0.05)} color="#6a4a2e" position={[0, -0.88, 0.06]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color={CAQUI} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {[-1, 1].map((s) => (
          <P key={`b${s}`} geo={cajaR(0.13, 0.12, 0.03, 0.02)} color="#b8a47a" position={[s * 0.13, 1.5, 0.27]} />
        ))}
        <P geo={cajaR(0.03, 0.5, 0.03, 0.01)} color="#b8a47a" position={[0, 1.36, 0.28]} linea={0} />
        <P geo={toro(0.16, 0.03)} color="#d4c49a" position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]} />
        {[-1, 1].map((s) => {
          const levanta = s > 0 ? Math.max(mano, toca) : 0;
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos - levanta * 1.3;
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.16)} color={CAQUI} position={[0, -0.1, 0]} />
              <P geo={capsula(0.065, 0.36)} color={PIEL} position={[0, -0.45, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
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
            <group key={s}>
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* sombrero australiano de ala ancha con cinta */}
          <P geo={cil(0.5, 0.5, 0.03, 36)} color="#8a5e38" position={[0, 0.17, 0]} rotation={[0.06, 0, 0]} />
          <P geo={cil(0.24, 0.29, 0.24, 30)} color="#8a5e38" position={[0, 0.3, 0]} />
          <P geo={cil(0.292, 0.292, 0.05, 30)} color="#4a3220" position={[0, 0.21, 0]} linea={0} />
          <P geo={esf(0.24, 20)} color="#8a5e38" position={[0, 0.41, 0]} scale={[1, 0.22, 1]} />
        </group>
      </group>
    </group>
  );
};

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
const ESC = 1.5;
const haciaCam = (az: number) => -Math.PI / 2 + az;

// koala en el sofá de la sala (asiento del sofá a y≈0.56)
const KS: V3 = [-1.25, 0.56, -1.42];
// koala en el marco de la ventana (repisa a y≈1.17)
const KV: V3 = [0.25, 1.2, -1.82];

type Tramo = 'tio' | 'sillon' | 'noprueba' | 'comida' | 'duerme' | 'ritmo' | 'ventana' | 'huellas' | 'importante' | 'protegido' | 'final';
const tramo = (t: number): Tramo => {
  if (t < ev.pones - 0.3) return 'tio';
  if (t < ev.b3 - 0.15) return 'sillon';
  if (t < ev.b4 - 0.1) return 'noprueba';
  if (t < ev.b5 - 0.15) return 'comida';
  if (t < ev.b6 - 0.1) return 'duerme';
  if (t < ev.b7 - 0.15) return 'ritmo';
  if (t < ev.b8 - 0.1) return 'ventana';
  if (t < ev.b9 - 0.15) return 'huellas';
  if (t < ev.b10 - 0.1) return 'importante';
  if (t < ev.b11 - 0.15) return 'protegido';
  return 'final';
};
const enBosque = (tr: Tramo) => tr === 'comida' || tr === 'ritmo' || tr === 'importante' || tr === 'protegido' || tr === 'final';

const Zetas: React.FC<{t: number; pos: V3; o: number}> = ({t, pos, o}) =>
  o <= 0.01 ? null : (
    <>
      {[0, 1, 2].map((i) => {
        const u = (t * 0.45 + i / 3) % 1;
        return <Sprite key={i} tex={texZ()} pos={[pos[0] + u * 0.15, pos[1] + u * 0.3, pos[2] + 0.05]} escala={[0.06 + u * 0.05, 0.06 + u * 0.05]} o={o * Math.sin(Math.PI * u)} />;
      })}
    </>
  );
let _z: THREE.Texture | null = null;
const texZ = () =>
  (_z ??= canvasTex(128, 128, (g) => {
    g.font = '900 110px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 14;
    g.strokeStyle = '#16171c';
    g.strokeText('Z', 64, 68);
    g.fillStyle = '#ffffff';
    g.fillText('Z', 64, 68);
  }));
const _huellas: (THREE.Texture | null)[] = [null, null];
/** Marca de mano en el vidrio: 0 = koala (dos pulgares y tres dedos), 1 = persona. */
const texHuella = (cual: number) =>
  (_huellas[cual] ??= canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const mancha = (x: number, y: number, rx: number, ry: number, a = 0) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(205,218,232,0.92)';
      g.fill();
      g.strokeStyle = 'rgba(70,80,95,0.75)';
      g.lineWidth = 3;
      for (let k = 4; k < Math.max(rx, ry); k += 5) {
        g.beginPath();
        g.ellipse(0, 0, Math.min(k, rx), Math.min(k * (ry / rx), ry), 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
    };
    if (cual === 0) {
      mancha(128, 150, 50, 44);
      [-0.9, -0.5].forEach((a) => mancha(128 + Math.cos(Math.PI + a) * 72, 150 + Math.sin(Math.PI + a) * 62, 17, 28, a));
      [-0.3, 0.1, 0.5].forEach((a) => mancha(128 + Math.sin(a) * 78, 150 - Math.cos(a) * 78, 16, 28, a));
    } else {
      mancha(128, 160, 46, 54);
      [-0.55, -0.2, 0.1, 0.4].forEach((a) => mancha(128 + Math.sin(a) * 85, 160 - Math.cos(a) * 85, 13, 30, a));
      mancha(66, 178, 13, 26, -1.0);
    }
  }));

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam: {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[-0.4, 0.8, -0.6]} dir={[0.5, 1, 0.6]} sol={1.25} cielo={2.3} tono="#fff4e2" />;
  let fuego = 0;
  let tala = 0;

  if (tr === 'tio') {
    const camina = r(t, 0, 2.3);
    const x = lerp(-2.7, -0.55, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.0, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, ev.pones - 0.3, 0.3);
    const ab = 0.7 + 0.3 * r(t, ev.abraza - 0.3, 0.4);
    cosas = (
      <>
        <group position={[x, 0, 0]} rotation={[0, giro, 0]}>
          <TioAustralia t={t} anda={t < 2.3 ? 1 : 0} brazos={1} saluda={saluda} />
          <group position={[0, 0.95 + (t < 2.3 ? Math.abs(Math.sin(t * 9)) * 0.015 : 0), 0.62]}>
            <group position={[-0.06, 0.05, -0.04]} rotation={[0, haciaCam(0.35), 0]} scale={ESC * 0.68}>
              <Koala t={t} abraza={ab * 0.55} rama gira={ventana(t, ev.orejas - 0.2, ev.abraza - 0.3, 0.3) * 0.25} />
            </group>
            <Transportadora />
          </group>
        </group>
        {[0.35, 0.8, 1.25, 1.7, 2.15].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.7, -0.55, r(s, 0, 2.3)) + (i % 2 ? 0.12 : -0.12), 0, 0.05]} n={5} radio={0.14} color="#f0e6d8" />
        ))}
      </>
    );
    const caja: V3 = [-0.55, 1.32, 0.62];
    cam = poseCamara(
      t,
      [
        [0, [-0.7, 1.6, 5.6], [-1.2, 1.25, 0], 42],
        orbP(ev.osito - 0.5, caja, 2.4, 0.25, 0.08, 34),
        orbP(ev.orejas - 0.4, mas(caja, [0, 0.05, 0.05]), 1.6, 0.45, 0.1, 30),
        orbP(ev.nariz - 0.3, mas(caja, [0, 0.0, 0.05]), 1.4, 0.3, 0.06, 30),
        orbP(ev.abraza - 0.3, mas(caja, [0, -0.05, 0.05]), 1.9, -0.3, 0.1, 32),
        [ev.felicidades - 0.25, [-0.4, 1.6, 4.8], [-0.55, 1.3, 0], 42],
      ],
      0.7,
    );
  } else if (!enBosque(tr)) {
    // sala
    let k: React.ReactNode = null;
    let extra: React.ReactNode = null;
    if (tr === 'sillon' || tr === 'noprueba' || tr === 'duerme') {
      const fruta = tr === 'sillon' ? r(t, ev.fruta - 0.35, 0.35) : tr === 'noprueba' ? 1 : 1;
      const gira = tr === 'noprueba' ? -1.1 * r(t, ev.prueba - 0.3, 0.4) : 0;
      const dormido = tr === 'duerme' ? 1 : 0;
      const ojo = tr === 'duerme' ? ventana(t, ev.abre - 0.1, ev.cerrar, 0.12) : 0;
      // la hoja de lechuga se cae del plato y queda en el piso
      const cae = tr === 'noprueba' ? r(t, ev.lechuga - 0.2, 0.45) : tr === 'duerme' ? 1 : 0;
      k = (
        <group position={KS} rotation={[0, haciaCam(0.3), 0]} scale={ESC}>
          <Koala t={t} gira={gira} duerme={dormido} ojo={ojo} />
        </group>
      );
      extra = (
        <>
          <group position={[KS[0] - 0.5, 0.57, KS[2] + 0.12]}>
            <Plato fruta={fruta} lechuga={cae > 0 ? 0 : 1} />
          </group>
          {cae > 0 && (
            <P geo={esf(0.06, 12)} color="#8ccc5a" position={[KS[0] - 0.55 + cae * 0.15, lerp(0.62, 0.02, cae * cae), KS[2] + 0.35 + cae * 0.25]} rotation={[cae * 2, 0, cae]} scale={[1, 0.35, 0.8]} />
          )}
          {tr === 'duerme' && <Zetas t={t} pos={mas(KS, [0.1, 0.75, 0])} o={1 - ventana(t, ev.abre - 0.1, ev.cerrar, 0.12)} />}
          {tr === 'duerme' && (
            <group position={[KS[0] + 1.05, 0, KS[2] + 0.3]} rotation={[0, -Math.PI / 2 - 0.25, 0]}>
              <TioAustralia t={t} anda={0} brazos={0} saluda={0} toca={ventana(t, ev.tocas - 0.5, ev.abre + 0.2, 0.25)} />
            </group>
          )}
          {tr === 'noprueba' && <Aliento t={t} desde={ev.prueba - 0.1} hasta={ev.prueba} pos={mas(KS, [-0.2, 0.7, 0.05])} dir={[-0.9, 0.1, 0.3]} escala={0.6} />}
        </>
      );
      cam =
        tr === 'sillon'
          ? poseCamara(t, [orbP(ev.pones - 0.3, mas(KS, [-0.2, 0.35, 0]), 3.4, 0.3, 0.18, 38), orbP(ev.fruta - 0.4, mas(KS, [-0.25, 0.3, 0.05]), 2.4, 0.25, 0.2, 36)], 0.7)
          : tr === 'noprueba'
            ? orb(mas(KS, [-0.2, 0.32, 0.05]), 2.2, 0.3, 0.18, 36)
            : poseCamara(t, [orbP(ev.b5 - 0.1, mas(KS, [0.35, 0.55, 0.1]), 3.8, 0.15, 0.12, 42), orbP(ev.abre - 0.4, mas(KS, [0.0, 0.65, 0]), 1.3, 0.3, 0.08, 32)], 0.6);
    } else {
      // ventana: el koala en la repisa; aparecen su huella y después la de una persona al lado
      const marca = r(t, ev.marca - 0.3, 0.3);
      const tuya = r(t, ev.tuya - 0.5, 0.3);
      k = (
        <group position={[0.05, 1.19, -1.84]} rotation={[0, haciaCam(0.1), 0]} scale={ESC * 0.7}>
          <Koala t={t} mano={ventana(t, ev.b7 - 0.2, ev.marca - 0.2, 0.2)} gira={0.4 * r(t, ev.marca, 0.4)} />
        </group>
      );
      extra = (
        <>
          <mesh position={[0.4, 1.62, -1.915]}>
            <planeGeometry args={[0.36, 0.36]} />
            <meshBasicMaterial map={texHuella(0)} transparent opacity={marca} depthWrite={false} />
          </mesh>
          <mesh position={[0.82, 1.62, -1.915]}>
            <planeGeometry args={[0.36, 0.36]} />
            <meshBasicMaterial map={texHuella(1)} transparent opacity={tuya} depthWrite={false} />
          </mesh>
        </>
      );
      cam =
        tr === 'ventana'
          ? poseCamara(t, [orbP(ev.b7 - 0.1, [0.45, 1.5, -1.9], 5.2, 0.15, 0.06, 40), orbP(ev.marca - 0.3, [0.45, 1.62, -1.9], 3.7, 0.08, 0.03, 38)], 0.7)
          : orb([0.48, 1.66, -1.9], 3.5, 0.08, 0.03, 38);
    }
    cosas = (
      <>
        {k}
        {extra}
      </>
    );
  } else {
    // bosque
    luz = <LucesSuaves area={8} centro={[BX, 1.5, -1]} dir={[0.4, 1, 0.5]} sol={1.35} cielo={2.1} tono="#fff0d8" />;
    fuego = tr === 'protegido' ? r(t, ev.quemando - 0.4, 0.6) : 0;
    tala = tr === 'protegido' ? r(t, ev.talando - 0.1, 0.5) : 0;
    const enRama = tr !== 'final' || true;
    const come = tr === 'comida';
    const duerme = tr === 'ritmo' || tr === 'importante' ? 1 : 0;
    const huele = come ? ventana(t, ev.cientos - 0.2, ev.pocos + 0.3, 0.2) : 0;
    const mastica = come ? ventana(t, ev.eucalipto1 - 0.2, ev.cientos - 0.2, 0.15) + ventana(t, ev.esa - 0.5, 99, 0.2) : 0;
    const abraza = 1;
    cosas = (
      <>
        {enRama && (
          <group position={[HORQ[0] + 0.3, HORQ[1], HORQ[2] + 0.06]} rotation={[0, Math.PI, 0]} scale={ESC}>
            <Koala t={t} abraza={abraza} duerme={duerme} mastica={mastica} gira={1.25 + huele * Math.sin(t * 3) * 0.3} hoja={mastica > 0.2 ? 1 : 0} />
          </group>
        )}
        {come && huele > 0.05 && (
          <group position={mas(HORQ, [0.45, 0.62, 0.35])} rotation={[0, 0.4, 0.3]}>
            <Ramita />
          </group>
        )}
        {come && huele > 0.05 && [0, 1, 2].map((i) => {
          const ph = (t * 1.5 + i / 3) % 1;
          return <Sprite key={i} tex={texBola()} pos={[HORQ[0] + 0.4 + ph * 0.12, HORQ[1] + 0.65 + ph * 0.1, HORQ[2] + 0.35]} escala={[0.05 + ph * 0.06, 0.05 + ph * 0.06]} o={(1 - ph) * 0.7} />;
        })}
        {duerme > 0 && <Zetas t={t} pos={mas(HORQ, [0.1, 0.75, 0.1])} o={1} />}
        {tr === 'final' && (
          <group position={[BX + 0.9, 0, 0.4]} rotation={[0, -0.6, 0]}>
            <TioAustralia t={t} anda={0} brazos={0} saluda={ventana(t, ev.arboles - 0.8, 99, 0.3)} />
          </group>
        )}
        <Calor t={t} o={fuego * 0.8} pos={[BX + 3, 1.0, -2.4]} ancho={1.2} />
      </>
    );
    const k = mas(HORQ, [0.3, 0.45, 0.05]);
    if (tr === 'comida')
      cam = poseCamara(
        t,
        [
          orbP(ev.b4, mas(k, [0, -1.4, 0]), 6.4, 0.25, 0.05, 42),
          orbP(ev.cientos - 0.4, k, 2.0, 0.35, 0.05, 34),
          orbP(ev.toxicas - 0.4, k, 2.6, -0.2, 0.0, 36),
          orbP(ev.tripa - 0.4, mas(k, [0, -0.1, 0]), 2.4, 0.3, 0.05, 36),
          orbP(ev.esa - 0.4, k, 1.7, 0.2, 0.05, 32),
        ],
        0.8,
      );
    else if (tr === 'ritmo') cam = poseCamara(t, [orbP(ev.b6, k, 1.8, 0.4, 0.05, 34), orbP(ev.horas - 0.6, mas(k, [0, -0.6, 0]), 4.2, 0.1, 0.05, 40)], 0.9);
    else if (tr === 'importante') cam = poseCamara(t, [orbP(ev.b9 - 0.15, mas(k, [0, -0.4, 0]), 3.4, 0.15, 0.05, 40), orbP(ev.huella, k, 2.0, 0.25, 0.05, 34)], 1.6);
    else if (tr === 'protegido')
      cam = poseCamara(t, [orbP(ev.b10 - 0.1, mas(k, [0, -0.3, 0]), 3.0, 0.2, 0.05, 38), orbP(ev.bosques1 - 0.6, [BX + 2.0, 2.4, -3.5], 9.0, 0.25, 0.1, 46)], 1.0);
    else cam = poseCamara(t, [orbP(ev.b11 - 0.15, [BX + 0.4, 2.0, -0.2], 6.8, 0.3, 0.06, 42), orbP(ev.arboles - 1.4, mas(k, [0, -0.2, 0]), 2.4, 0.25, 0.02, 36)], 1.2);
  }

  return (
    <ConAcabado ilustrado>
      <Camara {...tele(cam, 1.9)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      {enBosque(tr) ? <Bosque t={t} fuego={fuego} tala={tala} /> : <Sala t={t} noche={0} sinCama sinComida />}
      {cosas}
    </ConAcabado>
  );
};

// ---------- gráficos 2D ----------
/** Tripa de dos metros llena de bacterias, con cota. */
const Tripa: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const a = cl((t - t0) / 1.0);
  const o = 1 - cl((t - t1) / 0.3);
  const pts: string[] = [];
  const N = 120;
  for (let i = 0; i <= N * a; i++) {
    const u = i / N;
    pts.push(`${140 + u * 800},${150 + Math.sin(u * Math.PI * 9) * 70}`);
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 820, width: 1080, height: 380, opacity: o}}>
      <div style={{position: 'absolute', inset: '0 60px', background: 'rgba(255,252,244,0.92)', border: '6px solid #16171c', borderRadius: 30}} />
      <svg style={{position: 'absolute', inset: 0}} width={1080} height={380}>
        <polyline points={pts.join(' ')} fill="none" stroke="#e89a8a" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={pts.join(' ')} fill="none" stroke="#16171c" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
        {Array.from({length: 26}, (_, i) => {
          const u = rnd(i) * a;
          const ap = cl((t - ev.bacterias + 0.2 - i * 0.02) / 0.2);
          return <circle key={i} cx={140 + u * 800 + (rnd(i + 3) - 0.5) * 12} cy={150 + Math.sin(u * Math.PI * 9) * 70 + (rnd(i + 5) - 0.5) * 12} r={6 * ap} fill={i % 2 ? '#5ab04a' : '#3a8ad8'} />;
        })}
        <g stroke="#16171c" strokeWidth={5} opacity={cl((t - ev.metros + 0.5) / 0.3)}>
          <line x1={140} y1={300} x2={940} y2={300} />
          <line x1={140} y1={285} x2={140} y2={315} />
          <line x1={940} y1={285} x2={940} y2={315} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 255, textAlign: 'center', fontFamily: FUENTE, fontWeight: 900, fontSize: 58, color: '#16171c', opacity: cl((t - ev.metros + 0.5) / 0.3)}}>
        <span style={{background: 'rgba(255,252,244,1)', padding: '0 20px'}}>2 metros</span>
      </div>
    </div>
  );
};

/** Calavera de "tóxico" sobre las hojas. */
const Toxico: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const a = cl((t - t0) / 0.25) * (1 - cl((t - t1) / 0.25));
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 640, top: 420, transform: `scale(${0.6 + 0.4 * a}) rotate(8deg)`, opacity: a}}>
      <svg width={220} height={220} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={44} fill="#8a3ad8" stroke="#16171c" strokeWidth={5} />
        <path d="M50 22c-14 0-24 9-24 22 0 8 4 13 9 16v9h30v-9c5-3 9-8 9-16 0-13-10-22-24-22z" fill="#fff" stroke="#16171c" strokeWidth={3} />
        <circle cx={41} cy={46} r={6} fill="#16171c" />
        <circle cx={59} cy={46} r={6} fill="#16171c" />
        <path d="M44 66v6M50 66v6M56 66v6" stroke="#16171c" strokeWidth={3} />
      </svg>
    </div>
  );
};

/** Batería casi vacía. */
const Bateria: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const a = cl((t - t0) / 0.25) * (1 - cl((t - t1) / 0.25));
  if (a <= 0) return null;
  const nivel = lerp(0.55, 0.1, cl((t - t0) / 0.8));
  return (
    <div style={{position: 'absolute', left: 330, top: 470, opacity: a, transform: `scale(${0.7 + 0.3 * a})`}}>
      <svg width={420} height={200} viewBox="0 0 210 100">
        <rect x={8} y={14} width={176} height={72} rx={14} fill="#fffdf6" stroke="#16171c" strokeWidth={7} />
        <rect x={186} y={36} width={16} height={28} rx={5} fill="#16171c" />
        <rect x={20} y={26} width={152 * nivel} height={48} rx={8} fill={nivel < 0.2 ? '#e0302a' : '#f2a52a'} opacity={nivel < 0.2 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 8)) : 1} />
      </svg>
    </div>
  );
};

/** Reloj de un día: 20 de 24 horas durmiendo. */
const RelojDia: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const a = cl((t - t0) / 0.3) * (1 - cl((t - t1) / 0.3));
  if (a <= 0) return null;
  const f = cl((t - t0 - 0.2) / 1.0) * (20 / 24);
  const ang = f * Math.PI * 2;
  const x = 100 + Math.sin(ang) * 80;
  const y = 100 - Math.cos(ang) * 80;
  return (
    <div style={{position: 'absolute', left: 340, top: 430, opacity: a, transform: `scale(${0.7 + 0.3 * a})`, textAlign: 'center'}}>
      <svg width={400} height={400} viewBox="0 0 200 200">
        <circle cx={100} cy={100} r={84} fill="#ffe08a" stroke="#16171c" strokeWidth={6} />
        {f > 0.001 && <path d={`M100 100 L100 20 A80 80 0 ${f > 0.5 ? 1 : 0} 1 ${x} ${y} Z`} fill="#3a4a9a" />}
        {Array.from({length: 24}, (_, i) => {
          const g = (i / 24) * Math.PI * 2;
          return <line key={i} x1={100 + Math.sin(g) * 74} y1={100 - Math.cos(g) * 74} x2={100 + Math.sin(g) * 84} y2={100 - Math.cos(g) * 84} stroke="#16171c" strokeWidth={i % 6 ? 2 : 4} />;
        })}
        <circle cx={100} cy={100} r={84} fill="none" stroke="#16171c" strokeWidth={6} />
      </svg>
      <div style={{marginTop: -260, fontFamily: FUENTE, fontWeight: 900, fontSize: 96, color: '#ffffff', WebkitTextStroke: '10px #16171c', paintOrder: 'stroke'}}>{Math.round(f * 24)} h</div>
    </div>
  );
};

/** Lupa con las dos huellas dactilares lado a lado. */
const Lupa: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const a = cl((t - t0) / 0.35) * (1 - cl((t - t1) / 0.3));
  if (a <= 0) return null;
  const traza = cl((t - t0 - 0.2) / 1.4);
  const dedo = (cx: number, desv: number) =>
    Array.from({length: 9}, (_, i) => {
      const rx = 14 + i * 9;
      const ry = 20 + i * 11;
      const L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
      return (
        <ellipse key={i} cx={cx + desv * i} cy={200 + i * 2} rx={rx} ry={ry} fill="none" stroke="#5a4a3a" strokeWidth={5} strokeDasharray={`${L * 0.86} ${L}`} strokeDashoffset={L * (1 - traza)} transform={`rotate(${desv * 20} ${cx} 200)`} />
      );
    });
  const parec = cl((t - ev.microscopio + 0.3) / 0.4);
  return (
    <div style={{position: 'absolute', left: 90, top: 470, width: 900, opacity: a, transform: `scale(${0.75 + 0.25 * a})`}}>
      <svg width={900} height={560} viewBox="0 0 900 560">
        <circle cx={450} cy={240} r={230} fill="#fffaf0" stroke="#16171c" strokeWidth={14} />
        <rect x={430} y={460} width={40} height={110} rx={16} fill="#6a4a2e" stroke="#16171c" strokeWidth={6} transform="rotate(-25 450 470)" />
        <line x1={450} y1={40} x2={450} y2={440} stroke="#d8d2c4" strokeWidth={4} strokeDasharray="10 10" />
        <g transform="translate(0,20)">{dedo(330, 0.8)}</g>
        <g transform="translate(0,20)">{dedo(570, -0.6)}</g>
      </svg>
      <div style={{position: 'absolute', top: 395, left: 0, width: 900, display: 'flex', justifyContent: 'space-around', fontFamily: FUENTE, fontWeight: 900, fontSize: 46, color: '#16171c'}}>
        <span style={{marginLeft: 120}}>koala</span>
        <span style={{marginRight: 120}}>humano</span>
      </div>
      {parec > 0 && <div style={{position: 'absolute', top: 210, left: 0, width: 900, textAlign: 'center', fontFamily: FUENTE, fontWeight: 900, fontSize: 110, color: '#e0302a', opacity: parec, WebkitTextStroke: '8px #fff', paintOrder: 'stroke'}}>=</div>}
    </div>
  );
};

/** Escudo "protegido" y etiqueta de precio tachada. */
const Protegido: React.FC<{t: number}> = ({t}) => {
  const a = cl((t - ev.protegido + 0.1) / 0.3) * (1 - cl((t - ev.bosques1 + 0.5) / 0.3));
  if (a <= 0) return null;
  const tach = cl((t - ev.vende + 0.1) / 0.3);
  return (
    <>
      <div style={{position: 'absolute', left: 110, top: 430, opacity: a, transform: `scale(${0.6 + 0.4 * cl((t - ev.protegido + 0.1) / 0.3)}) rotate(-6deg)`}}>
        <svg width={300} height={340} viewBox="0 0 100 114">
          <path d="M50 4 L92 18 L88 60 C84 86 66 102 50 110 C34 102 16 86 12 60 L8 18 Z" fill="#2a9a4a" stroke="#16171c" strokeWidth={5} />
          <path d="M30 58 L45 73 L72 40" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {(
        <div style={{position: 'absolute', left: 560, top: 480, opacity: a * cl((t - ev.vende + 0.2) / 0.3), transform: 'rotate(10deg)'}}>
          <svg width={380} height={220} viewBox="0 0 190 110">
            <path d="M40 10 H176 a6 6 0 0 1 6 6 V94 a6 6 0 0 1 -6 6 H40 L8 55 Z" fill="#ffd23a" stroke="#16171c" strokeWidth={5} />
            <circle cx={34} cy={55} r={8} fill="#fff" stroke="#16171c" strokeWidth={4} />
            <text x={110} y={72} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={46} fill="#16171c">$$$</text>
            <line x1={20} y1={100} x2={182} y2={10} stroke="#e0302a" strokeWidth={12 * tach} strokeLinecap="round" />
          </svg>
        </div>
      )}
    </>
  );
};

const SubChico = crearSubtituloChico(datos);

export const KoalaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const fondo = enBosque(tr) ? 'linear-gradient(#a8d0e8, #e8e2cc 75%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 160, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tinte o={0.35 * ventana(t, ev.toxicas - 0.2, ev.tripa - 0.4, 0.3)} color="rgba(120,40,170,0.9)" />
      <Tinte o={0.5 * ventana(t, ev.quemando - 0.4, ev.b11 - 0.2, 0.4)} color="rgba(240,110,30,0.95)" />
      <Papel />
      <Impacto t={t} t0={ev.tocas - 0.05} x={470} y={860} r={90} />
      <Impacto t={t} t0={ev.lechuga + 0.2} x={330} y={1180} r={80} />
      <Impacto t={t} t0={ev.talando + 0.35} x={420} y={1080} r={140} />
      <Toxico t={t} t0={ev.toxicas - 0.1} t1={ev.tripa - 0.5} />
      <Tripa t={t} t0={ev.tripa - 0.3} t1={ev.esa - 0.5} />
      <Bateria t={t} t0={ev.energia - 0.6} t1={ev.gastar + 0.6} />
      <RelojDia t={t} t0={ev.horas - 0.7} t1={ev.ahorro + 0.4} />
      <Lupa t={t} t0={ev.huellas - 0.3} t1={ev.b9 - 0.1} />
      <Protegido t={t} />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.koala1 - 0.05} t1={ev.pones - 0.4} chico="un" grande="koala" />
      <Rotulo t={t} t0={ev.esa} t1={ev.b5 - 0.2} chico="su" grande="comida" />
      <Rotulo t={t} t0={ev.ese1} t1={ev.b7 - 0.2} chico="su" grande="ritmo" />
      <Rotulo t={t} t0={ev.huella - 0.2} t1={ev.b10 - 0.2} chico="lo importante no es la" grande="huella" color="#d8402e" />
      <Rotulo t={t} t0={ev.arboles - 0.3} t1={DURACION_KOALA} chico="entre sus" grande="árboles" />
      <Audio src={staticFile('koala/voz.wav')} />
      <Audio src={staticFile('koala/musica.wav')} />
      <Audio src={staticFile('koala/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};

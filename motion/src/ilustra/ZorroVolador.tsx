// "Felicidades, tienes un zorro volador" (guion 38) — formato nuevo ilustrado (referencia: Armadillo.tsx).
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import datos from '../data/zorro_volador.json';
import {Camara, G, P, Pose, canvasTex, cil, cl, esf, lerp, poseCamara, r, rnd, tiemposPalabras, ventana} from './kit';
import {Sprite, texEstrella} from './mascotas';
import {ConAcabado, LucesSuaves, PostAO, cajaR, capsula, texTela, toro} from './acabado';
import {Sala, tele} from './Fenec';
import {FLOR, FlorGrande, SEL, Selva} from './selva';
import {Cota, Impacto, LineasVel, Polvo, Tinte, texOnda} from './efectos';
import {FILTRO_ILUSTRADO, Papel, Rotulo, crearSubtituloChico} from './serieExtras';

export const DURACION_ZORRO_VOLADOR = (datos as any).duration as number;
const T = tiemposPalabras(datos);
const B: number[] = (datos as any).beats.map((b: any) => b.start);

const ev = {
  filipinas: T('filipinas'),
  animal: T('animal', 1),
  envuelto: T('envuelto'),
  paraguas: T('paraguas'),
  cara: T('cara'),
  perrito: T('perrito'),
  felicidades: T('felicidades'),
  zorro1: T('zorro', 1),
  cuelgas: T('cuelgas'),
  cortina1: T('cortina', 1),
  fruta1: T('fruta', 1),
  listo: T('listo'),
  abre: T('abre'),
  alas2: T('alas', 2),
  tumba: T('tumba'),
  mesa: T('mesa'),
  zorro2: T('zorro', 2),
  zorro3: T('zorro', 3),
  murcielago: T('murciélago'),
  grandes: T('grandes'),
  mundo: T('mundo'),
  alas3: T('alas', 3),
  metro: T('metro'),
  tamano: T('tamaño'),
  noche1: T('noche', 1),
  desaparece: T('desaparece'),
  ventana: T('ventana'),
  sangre: T('sangre'),
  bichos: T('bichos'),
  fruta2: T('fruta', 2),
  nectar: T('néctar'),
  vuela1: T('vuela', 1),
  kilometros: T('kilómetros'),
  arboles1: T('árboles', 1),
  ve: T('ve'),
  huele: T('huele'),
  lejos: T('lejos'),
  vuelo: T('vuelo'),
  vuelta1: T('vuelta', 1),
  cortina2: T('cortina', 2),
  cabeza1: T('cabeza', 1),
  arriba: T('arriba'),
  duerme: T('duerme'),
  cabeza2: T('cabeza', 2),
  pis: T('pis'),
  vuelta2: T('vuelta', 2),
  mojaria: T('mojaría'),
  bano: T('baño'),
  importante: T('importante'),
  deja: T('deja'),
  atras: T('atrás'),
  fruta4: T('fruta', 4),
  suelta: T('suelta'),
  semillas: T('semillas'),
  polen: T('polen'),
  arboles2: T('árboles', 2),
  dependen: T('dependen'),
  existir: T('existir'),
  asi: T('así'),
  zorro4: T('zorro', 4),
  vampiro: T('vampiro'),
  jardinero: T('jardinero'),
  noche4: T('noche', 4),
};

const hex = (c: THREE.Color) => '#' + c.getHexString();
const mezcla = (a: string, b: string, k: number) => hex(new THREE.Color(a).lerp(new THREE.Color(b), Math.round(cl(k) * 20) / 20));

// ---------- zorro volador (origen en las garras de los pies; cuerpo hacia +Y, panza hacia +Z) ----------
const PELO = '#3a2a22';
const MANTO = '#c88a2e';
const ALA = '#2e2320';
const CARA = '#6a4630';
const geoAla = () =>
  G('alaZorro', () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.02);
    s.quadraticCurveTo(0.2, 0.1, 0.42, 0.07);
    s.quadraticCurveTo(0.6, 0.06, 0.74, 0.0);
    s.quadraticCurveTo(0.6, -0.04, 0.6, -0.17);
    s.quadraticCurveTo(0.5, -0.1, 0.42, -0.27);
    s.quadraticCurveTo(0.32, -0.16, 0.22, -0.3);
    s.quadraticCurveTo(0.12, -0.18, 0.02, -0.24);
    s.lineTo(0, -0.2);
    s.lineTo(0, 0.02);
    return new THREE.ShapeGeometry(s, 10);
  });
const geoCapa = () =>
  G('capaZorro', () =>
    new THREE.LatheGeometry(
      [
        [0.0, -0.01],
        [0.035, 0.02],
        [0.07, 0.09],
        [0.095, 0.17],
        [0.098, 0.23],
        [0.08, 0.27],
        [0.0, 0.285],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      8,
    ),
  );
const DEDOS: [number, number][] = [
  [0.6, -0.17],
  [0.42, -0.27],
  [0.22, -0.3],
];
export const ZorroVolador: React.FC<{t: number; abre?: number; aletea?: number; ojos?: number; come?: number; duerme?: number}> = ({t, abre = 0, aletea = 0, ojos = 0, come = 0, duerme = 0}) => {
  const a = cl(abre);
  const flap = Math.sin(t * 13) * 0.75 * aletea;
  const capa = 1 - a;
  return (
    <group>
      {/* patas con garras */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <P geo={capsula(0.012, 0.05, 6)} color={PELO} position={[s * 0.03, 0.035, 0]} rotation={[0, 0, s * 0.2]} />
          <P geo={esf(0.014, 8)} color="#1a1210" position={[s * 0.035, 0.0, 0.005]} scale={[1, 0.6, 1]} linea={0} silueta={0.6} />
        </group>
      ))}
      {/* cuerpo */}
      <P geo={esf(0.068, 20)} color={PELO} position={[0, 0.15, 0]} scale={[1, 1.55, 0.85]} />
      <P geo={esf(0.07, 18)} color={MANTO} position={[0, 0.245, 0]} scale={[1.05, 0.75, 0.95]} />
      {/* alas abiertas */}
      {a > 0.02 &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * 0.045, 0.235, 0]} rotation={[0, s * flap, s * (0.15 - 0.1 * a)]} scale={[s * a, lerp(0.6, 1, a), 1]}>
            <P geo={geoAla()} color={ALA} doble linea={1.2} silueta={0} umbral={10} />
            {DEDOS.map(([x, y], i) => (
              <P key={i} geo={G(`dedo${i}`, () => new THREE.CylinderGeometry(0.005, 0.004, 1, 5))} color="#1e1614" position={[(0.42 + x) / 2, (0.07 + y) / 2, 0.003]} rotation={[0, 0, Math.atan2(x - 0.42, -(y - 0.07)) * -1]} scale={[1, Math.hypot(x - 0.42, y - 0.07), 1]} linea={0} silueta={0} sombra={false} />
            ))}
            <P geo={esf(0.012, 6)} color="#1a1210" position={[0.42, 0.075, 0.004]} linea={0} silueta={0} />
          </group>
        ))}
      {/* alas cerradas: paraguas */}
      {capa > 0.02 && (
        <group scale={[lerp(0.6, 1, capa), 1, lerp(0.6, 1, capa)]}>
          <P geo={geoCapa()} color={ALA} position={[0, 0.0, 0]} umbral={20} linea={1.4} />
          {/* pulgares asomando arriba */}
          {[-1, 1].map((s) => (
            <P key={s} geo={esf(0.012, 6)} color="#1a1210" position={[s * 0.06, 0.27, 0.04]} linea={0} silueta={0.5} />
          ))}
        </group>
      )}
      {/* cabeza de perrito */}
      <group position={[0, 0.315, 0.01]} rotation={[come * 0.4, 0, 0]}>
        <P geo={esf(0.052, 18)} color={MANTO} scale={[1, 0.95, 0.95]} />
        <P geo={esf(0.035, 14)} color={CARA} position={[0, -0.005, 0.03]} scale={[0.9, 0.85, 1]} />
        <P geo={capsula(0.022, 0.035, 10)} color={CARA} position={[0, -0.012, 0.07]} rotation={[Math.PI / 2, 0, 0]} />
        <P geo={esf(0.013, 8)} color="#141010" position={[0, -0.008, 0.1]} linea={0} silueta={0.5} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P geo={G('orejaZ', () => new THREE.ConeGeometry(0.018, 0.045, 8))} color={PELO} position={[s * 0.03, 0.05, -0.005]} rotation={[0, 0, -s * 0.35]} />
            {duerme < 0.5 ? (
              <>
                <P geo={esf(0.014, 10)} color="#120c0a" position={[s * 0.022, 0.012, 0.045]} linea={0} silueta={0.4} />
                <P geo={esf(0.0045 + ojos * 0.004, 6)} color="#ffffff" position={[s * 0.022 + 0.004, 0.017, 0.057]} linea={0} silueta={0} sombra={false} />
              </>
            ) : (
              <P geo={capsula(0.003, 0.016, 4)} color="#120c0a" position={[s * 0.022, 0.012, 0.047]} rotation={[0, 0, Math.PI / 2]} linea={0} silueta={0} />
            )}
          </group>
        ))}
        {come > 0.05 && <P geo={esf(0.03, 12)} color="#f2a43a" position={[0, -0.03, 0.11]} />}
      </group>
    </group>
  );
};

/** Pose de vuelo: cabeza hacia +X girada por `rumbo` (Y), panza abajo, alabeo para que se vean las alas. */
const BASE_VUELO = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
const Vuela: React.FC<{pos: [number, number, number]; rumbo: number; alabeo?: number; children: React.ReactNode}> = ({pos, rumbo, alabeo = 0.55, children}) => (
  <group position={pos} rotation={[0, rumbo, 0]}>
    <group rotation={[-alabeo * Math.sign(Math.cos(rumbo) || 1), 0, 0]}>
      <group rotation={[BASE_VUELO.x, BASE_VUELO.y, BASE_VUELO.z]}>{children}</group>
    </group>
  </group>
);

/** Colgado de una barra en `pos`: vuelta=0 cabeza abajo (de los pies), 1 cabeza arriba (de los pulgares). */
const Colgado: React.FC<{pos: [number, number, number]; vuelta?: number; ry?: number; children: React.ReactNode}> = ({pos, vuelta = 0, ry = 0, children}) => (
  <group position={pos} rotation={[0, ry, 0]}>
    <group position={[0, -0.27 * vuelta, 0]} rotation={[0, 0, Math.PI * (1 - vuelta)]}>
      {children}
    </group>
  </group>
);

// ---------- utilería ----------
/** Jaula alta con percha arriba (para el viaje). */
const Jaula: React.FC = () => (
  <group>
    <P geo={cil(0.2, 0.22, 0.04, 28)} color="#3a8a6a" position={[0, 0.02, 0]} />
    {Array.from({length: 14}, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return <P key={i} geo={cil(0.005, 0.005, 0.5, 5)} color="#d8dce2" position={[Math.cos(a) * 0.195, 0.29, Math.sin(a) * 0.195]} linea={0} silueta={0.6} />;
    })}
    <P geo={toro(0.195, 0.01)} color="#c8ccd4" position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
    <P geo={G('cupulaJ', () => new THREE.SphereGeometry(0.205, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2))} color="#3a8a6a" position={[0, 0.54, 0]} scale={[1, 0.45, 1]} />
    <P geo={toro(0.05, 0.012)} color="#3a8a6a" position={[0, 0.66, 0]} />
    {/* percha */}
    <P geo={cil(0.008, 0.008, 0.36, 8)} color="#8a5a32" position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} linea={0} />
  </group>
);
const PERCHA_J: [number, number, number] = [0, 0.5, 0];

// sala: cortina, mesa y ventana
const BARRA: [number, number, number] = [0.6, 2.42, -1.72];
const MESA: [number, number, number] = [0.6, 0, -1.48];
const Cortina: React.FC<{t: number; viento: number}> = ({t, viento}) => (
  <group>
    <P geo={cil(0.022, 0.022, 2.0, 10)} color="#7a5232" position={[BARRA[0], BARRA[1] + 0.02, BARRA[2]]} rotation={[0, 0, Math.PI / 2]} />
    {[-1, 1].map((s) => (
      <P key={s} geo={esf(0.04, 10)} color="#7a5232" position={[BARRA[0] + s * 1.0, BARRA[1] + 0.02, BARRA[2]]} />
    ))}
    {[-1, 1].map((s) => (
      <group key={s} position={[BARRA[0] + s * 0.82, BARRA[1], BARRA[2] - 0.02]} rotation={[viento * (0.25 + 0.1 * Math.sin(t * 9 + s)), 0, 0]}>
        {Array.from({length: 4}, (_, k) => (
          <P key={k} geo={capsula(0.05, 1.9, 8)} color="#ffffff" mapa={texTela('#e8a24a', '#f6dca0', 'rayas', [1, 4])} position={[(k - 1.5) * 0.085, -1.05, Math.sin(k * 1.9) * 0.02]} scale={[1, 1, 0.5]} linea={0} />
        ))}
      </group>
    ))}
  </group>
);
/** Mesa con cosas: `tumba` 0..1 las tira al piso (el florero queda roto). */
const Mesa: React.FC<{t: number; tumba: number; fruta: number}> = ({t, tumba, fruta}) => {
  const k = cl(tumba);
  // cada cosa: [x, z, retraso, dx, dz]
  const cae = (d: number) => cl((k - d) / 0.55);
  const tray = (x0: number, z0: number, y0: number, dx: number, dz: number, d: number): [number, number, number] => {
    const u = cae(d);
    const y = u < 0.45 ? y0 + Math.sin((u / 0.45) * Math.PI * 0.5) * 0.08 : lerp(y0 + 0.08, 0.02, ((u - 0.45) / 0.55) ** 2);
    return [x0 + dx * u, u >= 1 ? 0.02 : y, z0 + dz * u];
  };
  const v = tray(-0.25, 0, 0.78, -0.35, 0.55, 0.0);
  const c1 = tray(0.05, 0.1, 0.78, 0.15, 0.7, 0.1);
  const c2 = tray(0.25, -0.05, 0.78, 0.55, 0.45, 0.18);
  const lb = tray(0.0, -0.12, 0.78, -0.1, 0.85, 0.05);
  const roto = cae(0.0) >= 1;
  return (
    <group position={MESA}>
      <P geo={cajaR(0.95, 0.05, 0.55, 0.02)} color="#c08a5a" position={[0, 0.75, 0]} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <P key={`${sx}${sz}`} geo={cajaR(0.05, 0.73, 0.05, 0.015)} color="#a8744a" position={[sx * 0.42, 0.365, sz * 0.22]} />))}
      {/* florero */}
      {!roto ? (
        <group position={v} rotation={[cae(0) * 1.4, 0, cae(0) * 0.8]}>
          <P geo={cil(0.05, 0.07, 0.2, 18)} color="#4a8ad8" position={[0, 0.1, 0]} />
          <P geo={capsula(0.006, 0.18, 4)} color="#4f8a3a" position={[0, 0.28, 0]} />
          <P geo={esf(0.04, 10)} color="#f25a7a" position={[0, 0.38, 0]} />
        </group>
      ) : (
        <group position={[v[0], 0.0, v[2]]}>
          {Array.from({length: 6}, (_, i) => (
            <P key={i} geo={esf(0.035, 6)} color="#4a8ad8" position={[(rnd(i) - 0.5) * 0.3, 0.012, (rnd(i + 3) - 0.5) * 0.25]} scale={[1, 0.3, 0.7]} rotation={[0, rnd(i + 5) * 3, 0]} />
          ))}
          <P geo={capsula(0.006, 0.18, 4)} color="#4f8a3a" position={[0.12, 0.012, 0.05]} rotation={[0, 0, Math.PI / 2]} />
          <P geo={esf(0.04, 10)} color="#f25a7a" position={[0.24, 0.03, 0.05]} />
        </group>
      )}
      {/* tazas */}
      <group position={c1} rotation={[0, 0, cae(0.1) * 1.57]}>
        <P geo={cil(0.035, 0.03, 0.07, 14)} color="#ffffff" position={[0, 0.035, 0]} />
      </group>
      <group position={c2} rotation={[cae(0.18) * 1.57, 0, 0]}>
        <P geo={cil(0.035, 0.03, 0.07, 14)} color="#f2c832" position={[0, 0.035, 0]} />
      </group>
      {/* libro */}
      <group position={lb} rotation={[0, cae(0.05) * 0.8, 0]}>
        <P geo={cajaR(0.2, 0.035, 0.14, 0.008)} color="#d8402e" position={[0, 0.018, 0]} />
      </group>
      {/* plato con fruta (se lo da el tío) */}
      {fruta > 0.01 && (
        <group position={[0.3, 0.78, 0.12]} scale={fruta}>
          <P geo={cil(0.1, 0.08, 0.025, 20)} color="#f4efe6" />
          <P geo={esf(0.035, 12)} color="#f2a43a" position={[-0.03, 0.035, 0]} scale={[1.2, 0.9, 0.9]} />
          <P geo={capsula(0.016, 0.07, 8)} color="#f6d32a" position={[0.035, 0.03, 0.02]} rotation={[0, 0.4, Math.PI / 2 + 0.2]} />
          <P geo={esf(0.025, 10)} color="#c83a5a" position={[0.0, 0.03, -0.045]} />
        </group>
      )}
    </group>
  );
};
/** Hojas de diario debajo (para el pis). */
const Diario: React.FC = () => (
  <group position={[BARRA[0] - 0.05, 0.783, BARRA[2] + 0.1]}>
    <mesh rotation={[-Math.PI / 2, 0, 0.2]}>
      <planeGeometry args={[0.55, 0.4]} />
      <meshBasicMaterial map={texDiario()} />
    </mesh>
  </group>
);
let _diario: THREE.CanvasTexture | null = null;
const texDiario = () =>
  (_diario ??= canvasTex(256, 192, (g) => {
    g.fillStyle = '#f2eee4';
    g.fillRect(0, 0, 256, 192);
    g.fillStyle = '#3a3a3a';
    g.fillRect(16, 14, 224, 22);
    g.fillStyle = '#9a9a9a';
    for (let i = 0; i < 9; i++) g.fillRect(16 + (i % 2) * 118, 48 + Math.floor(i / 2) * 26, 106, 8);
  }));
/** Ventana que se abre hacia adentro. */
const HojasVentana: React.FC<{abre: number}> = ({abre}) => (
  <group position={[0.6, 1.75, -1.9]}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.56, 0, 0]} rotation={[0, s * abre * 1.3, 0]}>
        <mesh position={[-s * 0.28, 0, 0.01]}>
          <planeGeometry args={[0.56, 0.92]} />
          <meshBasicMaterial color="#cfe8f6" transparent opacity={0.35} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <P geo={cajaR(0.56, 0.04, 0.03, 0.01)} color="#f6f2ea" position={[-s * 0.28, 0.46, 0]} linea={0} />
        <P geo={cajaR(0.56, 0.04, 0.03, 0.01)} color="#f6f2ea" position={[-s * 0.28, -0.46, 0]} linea={0} />
        <P geo={cajaR(0.04, 0.92, 0.03, 0.01)} color="#f6f2ea" position={[-s * 0.54, 0, 0]} linea={0} />
      </group>
    ))}
  </group>
);

// ---------- selva de noche: árbol de mango y brotes ----------
const MANGO: [number, number, number] = [SEL - 2.4, 0, 0.3];
const RAMA_M: [number, number, number] = [MANGO[0] + 0.6, 1.95, MANGO[2] + 0.5];
const RAMA_Q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.6, -0.1, 0.5).normalize()));
const Mango: React.FC<{comida: number}> = ({comida}) => (
  <group position={MANGO}>
    <P geo={cil(0.12, 0.17, 2.2, 16)} color="#6e4a30" position={[0, 1.1, 0]} />
    <P geo={capsula(0.04, 0.75, 8)} color="#6e4a30" position={[0.3, 2.0, 0.25]} rotation={[RAMA_Q.x, RAMA_Q.y, RAMA_Q.z]} />
    {[
      [0, 2.7, 0, 0.9],
      [0.6, 2.4, 0.1, 0.6],
      [-0.55, 2.55, -0.2, 0.65],
    ].map(([x, y, z, rr], i) => (
      <P key={i} geo={esf(rr, 24)} color={i % 2 ? '#3e7a34' : '#4a8a3c'} position={[x, y, z]} />
    ))}
    {Array.from({length: 9}, (_, i) => {
      const comido = i === 0 ? comida : 0;
      return (
        <group key={i} position={i === 0 ? [RAMA_M[0] - MANGO[0] - 0.12, RAMA_M[1] - 0.12, RAMA_M[2] - MANGO[2] - 0.05] : [Math.cos(i * 2.3) * 0.75, 2.1 + rnd(i) * 0.4, 0.45 + Math.sin(i * 2.3) * 0.3]}>
          <P geo={capsula(0.004, 0.05, 4)} color="#4f6a2a" position={[0, 0.06, 0]} linea={0} />
          <P geo={esf(0.06, 12)} color="#f2a43a" scale={[0.85 * (1 - comido * 0.5), 1.15 * (1 - comido * 0.4), 0.85]} />
        </group>
      );
    })}
  </group>
);
const Arbolito: React.FC<{k: number}> = ({k}) =>
  k <= 0.01 ? null : (
    <group scale={k}>
      <P geo={cil(0.02, 0.03, 0.5, 8)} color="#6e4a30" position={[0, 0.25, 0]} />
      <P geo={esf(0.2, 16)} color="#5fa048" position={[0, 0.55, 0]} scale={[1, 0.85, 1]} />
      <P geo={esf(0.13, 14)} color="#6aab50" position={[0.1, 0.65, 0.05]} />
    </group>
  );
/** Posición del zorro volando de noche por la selva (recorrido en arco). */
const vueloLargo = (tt: number): [number, number, number] => [SEL - 2.8 + (tt - (T('vuela', 1) - 0.3)) * 0.45, 1.9 + Math.sin(tt * 2) * 0.06, 1.5];
const RUTA = (u: number): [number, number, number] => [SEL - 2.4 + u * 4.0, 1.6 + Math.sin(u * Math.PI) * 0.35, 1.6 - Math.sin(u * Math.PI) * 0.3];

// ---------- tío de Filipinas (salakot, camisa floreada, shorts y sandalias) ----------
const TioFilipinas: React.FC<{t: number; anda: number; brazos: number; saluda: number; mira?: number}> = ({t, anda, brazos, saluda, mira = 0}) => {
  const paso = Math.sin(t * 9) * 0.5 * anda;
  const PIEL = '#f0b694';
  const resp = Math.sin(t * 2.2) * 0.008;
  const camisa = texTela('#3aa0c8', '#f6e27a', 'lunares', [2, 2]);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.95, 0]} rotation={[s * paso, 0, 0]}>
          <P geo={capsula(0.115, 0.2)} color="#e8dcc0" position={[0, -0.15, 0]} />
          <P geo={capsula(0.068, 0.42)} color={PIEL} position={[0, -0.58, 0]} />
          <P geo={cajaR(0.17, 0.04, 0.32, 0.02)} color="#2a6ab8" position={[0, -0.93, 0.06]} />
          <P geo={cajaR(0.15, 0.06, 0.24, 0.03)} color={PIEL} position={[0, -0.89, 0.07]} />
        </group>
      ))}
      <group position={[0, resp, 0]}>
        <P geo={capsula(0.31, 0.42, 24)} color="#ffffff" mapa={camisa} position={[0, 1.38, 0]} scale={[1, 1, 0.86]} />
        {[-1, 1].map((s) => (
          <P key={s} geo={cajaR(0.14, 0.03, 0.1, 0.012)} color="#2a88b0" position={[s * 0.08, 1.74, 0.2]} rotation={[-0.6, 0, s * -0.5]} />
        ))}
        {[-1, 1].map((s) => {
          const ox = s > 0 && saluda > 0 ? -2.6 * saluda : -1.25 * brazos;
          const oz = s > 0 && saluda > 0 ? -0.35 * saluda + Math.sin(t * 10) * 0.25 * saluda : s * paso * 0.4 * (1 - brazos);
          return (
            <group key={s} position={[s * 0.37, 1.64, 0]} rotation={[ox, 0, s * 0.12 + oz * s]}>
              <P geo={capsula(0.09, 0.16)} color="#ffffff" mapa={camisa} position={[0, -0.1, 0]} />
              <P geo={capsula(0.065, 0.36)} color={PIEL} position={[0, -0.45, 0]} />
              <P geo={esf(0.085, 18)} color={PIEL} position={[0, -0.72, 0.01]} scale={[1, 1.1, 0.8]} />
            </group>
          );
        })}
        <group position={[0, 2.04, 0]} rotation={[0, mira, 0]}>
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
              <P geo={esf(0.05, 16)} color="#ffffff" position={[s * 0.1, 0.07, 0.255]} scale={[1, 1.15, 0.7]} silueta={1.2} />
              <P geo={esf(0.026, 12)} color="#1c1614" position={[s * 0.1, 0.065, 0.292]} linea={0} silueta={0} />
              <P geo={capsula(0.012, 0.06)} color="#5a3e2a" position={[s * 0.1, 0.15, 0.27]} rotation={[0, 0, Math.PI / 2 + s * 0.15]} linea={0} silueta={0} />
            </group>
          ))}
          {/* salakot: sombrero cónico */}
          <P geo={G('salakot', () => new THREE.ConeGeometry(0.62, 0.32, 36, 1, true))} color="#c8a060" position={[0, 0.3, 0]} doble umbral={60} />
          <P geo={esf(0.035, 10)} color="#8a6a3a" position={[0, 0.47, 0]} />
          <P geo={toro(0.6, 0.015)} color="#8a6a3a" position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} linea={0} />
        </group>
      </group>
    </group>
  );
};

// ---------- cámaras ----------
type V3 = [number, number, number];
type Cam = {pos: THREE.Vector3; obj: THREE.Vector3; fov: number};
const orb = (o: V3, d: number, az: number, el: number, fov: number): Cam => ({
  pos: new THREE.Vector3(o[0] + Math.sin(az) * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + Math.cos(az) * Math.cos(el) * d),
  obj: new THREE.Vector3(...o),
  fov,
});
const orbP = (t: number, o: V3, d: number, az: number, el: number, fov: number): Pose => {
  const c = orb(o, d, az, el, fov);
  return [t, [c.pos.x, c.pos.y, c.pos.z], o, fov];
};
const mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mezclaCam = (a: Cam, b: Cam, k: number): Cam => ({pos: a.pos.clone().lerp(b.pos, k), obj: a.obj.clone().lerp(b.obj, k), fov: lerp(a.fov, b.fov, k)});

type Tramo = 'tio' | 'cortina' | 'abre' | 'tamano' | 'ventana' | 'vuelo' | 'vuelta' | 'bano' | 'atras' | 'semillas' | 'finalSala' | 'finalSelva';
const tramo = (t: number): Tramo => {
  if (t < B[1]) return 'tio';
  if (t < B[2]) return 'cortina';
  if (t < B[3]) return 'abre';
  if (t < B[4]) return 'tamano';
  if (t < B[5]) return 'ventana';
  if (t < B[6]) return 'vuelo';
  if (t < B[7]) return 'vuelta';
  if (t < B[8]) return 'bano';
  if (t < B[9]) return 'atras';
  if (t < B[10]) return 'semillas';
  if (t < ev.jardinero - 0.45) return 'finalSala';
  return 'finalSelva';
};
const enSelva = (tr: Tramo) => tr === 'vuelo' || tr === 'atras' || tr === 'semillas' || tr === 'finalSelva';

// semillas que suelta al volar y los árboles que crecen
const T_SEM = (i: number) => ev.suelta + i * 0.3;
const U_VUELO = (tt: number) => r(tt, B[8] - 0.2, B[10] - B[8] + 0.3);
const SEMS: V3[] = Array.from({length: 6}, (_, i) => {
  const p = RUTA(U_VUELO(T_SEM(i)));
  return [p[0], 0, p[2] + 0.2 + (rnd(i) - 0.5) * 0.4];
});

const Escena: React.FC<{t: number}> = ({t}) => {
  const tr = tramo(t);
  let cam: Cam;
  let cosas: React.ReactNode = null;
  let luz: React.ReactNode = <LucesSuaves area={4} centro={[0.4, 0.9, -1.2]} dir={[0.5, 1, 0.7]} sol={1.25} cielo={2.3} tono="#fff4e2" />;
  // estado de la sala (lo que se cayó queda en el piso)
  const tumba = t >= B[2] ? r(t, ev.tumba - 0.25, 0.9) : 0;
  const fruta = t >= B[1] ? r(t, ev.fruta1 - 0.25, 0.3) : 0;
  let noche = 0;
  let viento = 0;
  let ventanaAbre = 0;
  let diario = t >= B[6];

  if (tr === 'tio') {
    const camina = r(t, 0, 2.6);
    const x = lerp(-2.8, -0.1, camina);
    const giro = lerp(Math.PI / 2, 0, r(t, 2.3, 0.7));
    const saluda = ventana(t, ev.felicidades - 0.1, B[1], 0.3);
    const vaiven = (camina < 1 ? Math.sin(t * 9) * 0.06 : Math.sin(t * 3) * 0.02) * (1 - r(t, ev.cara - 0.6, 0.5));
    cosas = (
      <group position={[x, 0, 0.4]} rotation={[0, giro, 0]}>
        <TioFilipinas t={t} anda={camina < 1 ? 1 : 0} brazos={1} saluda={saluda} />
        <group position={[0, 0.82, 0.6]}>
          <Jaula />
          <Colgado pos={PERCHA_J} ry={0.3}>
            <group rotation={[vaiven, 0, 0]}>
              <ZorroVolador t={t} abre={0} ojos={ventana(t, ev.cara - 0.3, ev.felicidades, 0.3)} />
            </group>
          </Colgado>
        </group>
      </group>
    );
    const jaula: V3 = [-0.1, 1.1, 1.0];
    cam = poseCamara(
      t,
      [
        [0, [-0.8, 1.7, 7.2], [-1.3, 1.2, 0.4], 40],
        orbP(ev.animal - 0.6, mas(jaula, [0, 0.0, 0]), 2.8, 0.25, 0.1, 34),
        orbP(ev.paraguas - 0.4, mas(jaula, [0, 0.05, 0]), 2.1, 0.45, 0.05, 32),
        orbP(ev.cara - 0.3, mas(jaula, [0, 0.03, 0]), 2.5, 0.3, 0.0, 30),
        [ev.felicidades - 0.25, [0.0, 1.6, 6.6], [-0.1, 1.25, 0.4], 40],
      ],
      0.7,
    );
    return (
      <ConAcabado ilustrado>
        <Camara {...tele(cam, 1.9)} />
        {luz}
        <PostAO radio={0.4} fuerza={0.35} />
        <Sala t={t} noche={0} e={{ventana: 'dia'}} sinCama sinComida />
        <Cortina t={t} viento={0} />
        <Mesa t={t} tumba={0} fruta={0} />
        {cosas}
        <Efectos3D t={t} tr={tr} />
      </ConAcabado>
    );
  }

  if (!enSelva(tr)) {
    let vuelta = 0;
    let abre = 0;
    let aletea = 0;
    let ojos = 0;
    let duerme = 0;
    let come = 0;
    let pos: V3 = [BARRA[0], BARRA[1], BARRA[2]];
    let volando = false;
    let extra: React.ReactNode = null;
    if (tr === 'cortina') {
      come = ventana(t, ev.listo - 0.3, B[2], 0.2);
      cam = poseCamara(t, [orbP(B[1], [BARRA[0], 1.75, BARRA[2] + 0.2], 3.6, 0.2, 0.08, 40), orbP(ev.fruta1 - 0.5, [BARRA[0], 1.55, BARRA[2] + 0.3], 4.0, 0.3, 0.1, 40)], 0.8);
    } else if (tr === 'abre') {
      abre = r(t, ev.abre - 0.1, 0.5);
      aletea = ventana(t, ev.alas2, ev.mesa + 0.4, 0.2);
      viento = aletea;
      cam = poseCamara(t, [orbP(B[2], [BARRA[0], 1.55, BARRA[2] + 0.3], 4.3, 0.25, 0.1, 40), orbP(ev.tumba - 0.3, [BARRA[0] - 0.05, 1.4, BARRA[2] + 0.45], 5.0, 0.3, 0.1, 40)], 0.8);
    } else if (tr === 'tamano') {
      abre = 1;
      aletea = ventana(t, ev.alas3 - 0.2, ev.metro, 0.3) * 0.4;
      ojos = 0.5;
      // murciélago común chiquito, para comparar
      const u = (t - B[3]) * 0.6;
      extra =
        t > ev.murcielago - 0.4 && t < ev.alas3 ? (
          <group position={[BARRA[0] + Math.cos(u * 3) * 0.45, 1.7 + Math.sin(u * 5) * 0.08, BARRA[2] + 0.6 + Math.sin(u * 3) * 0.15]} rotation={[Math.PI / 2 - 0.5, 0, Math.cos(u * 3) * 0.6]} scale={0.3}>
            <ZorroVolador t={t} abre={1} aletea={1} />
          </group>
        ) : null;
      cam = poseCamara(t, [orbP(B[3], [BARRA[0], 2.05, BARRA[2] + 0.1], 4.4, 0.2, 0.05, 40), orbP(ev.alas3 - 0.5, [BARRA[0], 2.1, BARRA[2] + 0.1], 4.8, 0.05, 0.02, 40)], 0.8);
    } else if (tr === 'ventana') {
      noche = 1;
      ventanaAbre = r(t, B[4] - 0.2, 0.5);
      const u = r(t, ev.desaparece - 0.3, 1.0);
      volando = u > 0;
      abre = r(t, ev.desaparece - 0.35, 0.25);
      aletea = volando ? 1 : 0;
      pos = [lerp(BARRA[0], 0.6, u), lerp(BARRA[1] - 0.15, 1.75, u) + Math.sin(u * Math.PI) * 0.35, lerp(BARRA[2] + 0.2, -2.6, u * u)];
      luz = <LucesSuaves area={4} centro={[0.4, 0.9, -1.2]} dir={[0.4, 1, 0.8]} sol={0.7} cielo={0.95} tono="#9fb4ff" />;
      cam = poseCamara(t, [orbP(B[4], [BARRA[0], 1.75, BARRA[2] + 0.2], 4.0, 0.25, 0.05, 40), orbP(ev.desaparece - 0.2, [0.6, 1.7, -1.6], 4.6, 0.15, 0.05, 40)], 0.8);
    } else if (tr === 'vuelta') {
      vuelta = r(t, ev.vuelta1 - 0.3, 1.0);
      abre = ventana(t, ev.vuelta1 - 0.4, ev.cortina2 + 0.4, 0.25) * 0.5;
      cam = poseCamara(t, [orbP(B[6], [BARRA[0], 2.0, BARRA[2] + 0.2], 3.3, 0.25, 0.05, 36), orbP(ev.cabeza1 - 0.3, [BARRA[0], 2.05, BARRA[2] + 0.2], 3.0, 0.3, 0.05, 34)], 0.8);
    } else if (tr === 'bano') {
      // duerme de cabeza; para el pis se da vuelta
      vuelta = ventana(t, ev.vuelta2 - 0.5, ev.bano - 0.2, 0.45);
      duerme = t < ev.pis - 0.4 ? 1 : 0;
      abre = 0;
      const gota = r(t, ev.mojaria - 0.35, 0.55);
      extra =
        gota > 0 && gota < 1 ? (
          <mesh position={[BARRA[0], lerp(BARRA[1] - 0.45, 0.8, gota * gota), BARRA[2] + 0.02]} scale={[1, 1.4, 1]}>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshToonMaterial color="#f2d23a" />
          </mesh>
        ) : null;
      cam = poseCamara(t, [orbP(B[7], [BARRA[0], 2.05, BARRA[2] + 0.2], 2.4, 0.3, 0.05, 34), orbP(ev.mojaria - 0.6, [BARRA[0], 1.55, BARRA[2] + 0.3], 3.8, 0.3, 0.12, 40)], 0.8);
    } else {
      // finalSala: no es un vampiro (come fruta, muy tranquilo)
      come = ventana(t, ev.zorro4, 99, 0.3) * (0.7 + 0.3 * Math.sin(t * 8));
      ojos = 1;
      cam = poseCamara(t, [orbP(B[10], [BARRA[0], 1.75, BARRA[2] + 0.2], 3.8, 0.3, 0.05, 40), orbP(ev.vampiro - 0.6, [BARRA[0], 2.02, BARRA[2] + 0.2], 1.6, 0.35, 0.05, 32)], 0.8);
    }
    const zorro = <ZorroVolador t={t} abre={abre} aletea={aletea} ojos={ojos} duerme={duerme} come={come} />;
    return (
      <ConAcabado ilustrado>
        <Camara {...tele(cam, 1.9)} />
        {luz}
        <PostAO radio={0.4} fuerza={0.35} />
        <Sala t={t} noche={noche} e={{ventana: noche ? 'noche' : 'dia'}} sinCama sinComida />
        <HojasVentana abre={ventanaAbre} />
        <Cortina t={t} viento={viento} />
        <Mesa t={t} tumba={tumba} fruta={fruta} />
        {diario && <Diario />}
        {volando ? (
          <group position={pos} rotation={[Math.PI / 2 - 0.3, Math.PI, 0]} scale={lerp(1, 0.6, r(t, ev.ventana - 0.3, 0.4))}>
            {zorro}
          </group>
        ) : (
          <Colgado pos={BARRA} vuelta={vuelta}>
            {zorro}
          </Colgado>
        )}
        {extra}
        <Efectos3D t={t} tr={tr} />
      </ConAcabado>
    );
  }

  // ---------- selva de noche ----------
  luz = <LucesSuaves area={7} centro={[SEL, 1.2, 0.5]} dir={[-0.4, 1, 0.7]} sol={0.95} cielo={1.3} tono="#b4c2ff" />;
  let zorro: React.ReactNode = null;
  let arbolitos = 0;
  if (tr === 'vuelo') {
    // come fruta y néctar, vuela kilómetros, ve de noche y huele de lejos
    const enFlor = t < ev.vuela1 - 0.3;
    if (t < ev.fruta2 - 0.4) {
      // pasa de largo junto a los bichos
      const u = r(t, B[5], ev.fruta2 - B[5]);
      const p: V3 = [lerp(SEL + 0.6, RAMA_M[0] + 0.25, u), 1.9 + Math.sin(u * 6) * 0.08, lerp(1.2, RAMA_M[2] + 0.1, u)];
      zorro = (
        <Vuela pos={p} rumbo={Math.PI - 0.2} alabeo={0}>
          <ZorroVolador t={t} abre={1} aletea={1} />
        </Vuela>
      );
      cam = orb(mas(p, [0, 0.1, 0]), 3.4, -Math.PI / 2 + 0.6, -0.1, 38);
    } else if (enFlor) {
      // colgado de la rama del mango comiendo, luego néctar de la flor
      const enNectar = t > ev.nectar - 0.5;
      const pos: V3 = enNectar ? [FLOR[0] + 0.02, FLOR[1] + 0.32, FLOR[2]] : [RAMA_M[0], RAMA_M[1], RAMA_M[2]];
      zorro = (
        <Colgado pos={pos} vuelta={0} ry={enNectar ? 0.4 : -0.3}>
          <ZorroVolador t={t} abre={0.25} come={enNectar ? 0 : 1} ojos={0.5} />
        </Colgado>
      );
      cam = enNectar ? orb([FLOR[0], FLOR[1] + 0.12, FLOR[2]], 2.6, -0.3, 0.05, 34) : orb([RAMA_M[0], RAMA_M[1] - 0.2, RAMA_M[2]], 2.8, 0.2, 0.05, 34);
    } else {
      // vuela decenas de kilómetros (ve y huele)
      const u = (t - (ev.vuela1 - 0.3)) * 0.35;
      const p = vueloLargo(t);
      const kVe = ventana(t, ev.ve - 0.5, ev.huele - 0.1, 0.35);
      zorro = (
        <Vuela pos={p} rumbo={0} alabeo={0}>
          <ZorroVolador t={t} abre={1} aletea={1 - kVe * 0.6} ojos={ventana(t, ev.ve - 0.3, ev.huele, 0.2)} />
        </Vuela>
      );
      const lejosC = orb(mas(p, [0, 0.1, 0]), 3.8, Math.PI / 2 - 0.5, -0.12, 40);
      const cerca = orb(mas(p, [0.05, 0.0, 0]), 2.1, Math.PI / 2 - 0.35, 0.1, 34);
      cam = mezclaCam(lejosC, cerca, ventana(t, ev.ve - 0.4, ev.huele - 0.2, 0.35));
    }
  } else if (tr === 'atras' || tr === 'semillas' || tr === 'finalSelva') {
    const u = tr === 'finalSelva' ? r(t, ev.jardinero - 0.45, DURACION_ZORRO_VOLADOR - ev.jardinero + 0.5) : U_VUELO(t);
    const p = tr === 'finalSelva' ? RUTA(lerp(0.15, 0.85, u)) : RUTA(u);
    zorro = (
      <Vuela pos={p} rumbo={0} alabeo={0}>
        <ZorroVolador t={t} abre={1} aletea={1} come={tr === 'semillas' && t < ev.suelta ? 1 : 0} />
      </Vuela>
    );
    arbolitos = tr === 'finalSelva' ? 1 : r(t, ev.arboles2 - 0.3, 1.6);
    const ver = tr === 'semillas' && t > ev.arboles2 - 0.6;
    cam = ver ? orb([SEL - 0.4, 0.8, 1.4], 5.6, 0.1, 0.2, 40) : orb(mas(p, [0, 0.05, 0]), 3.4, Math.PI / 2 - 0.5, -0.1, 40);
    if (tr === 'finalSelva') cam = orb([p[0], 1.25, p[2]], 4.6, Math.PI / 2 - 0.6, -0.05, 40);
  } else {
    cam = orb([SEL, 1.5, 0], 5, 0, 0.1, 40);
  }
  return (
    <ConAcabado ilustrado>
      <Camara {...tele(cam!, 1.25)} />
      {luz}
      <PostAO radio={0.4} fuerza={0.35} />
      <Selva t={t} noche={1} flor={1} colmena={0} />
      <Mango comida={tr === 'vuelo' ? r(t, ev.fruta2, 0.8) : 1} />
      {(tr === 'semillas' || tr === 'finalSelva') &&
        SEMS.map((s, i) => (
          <group key={i} position={s}>
            <Arbolito k={arbolitos * (0.9 + rnd(i) * 0.6)} />
          </group>
        ))}
      {zorro}
      <Efectos3D t={t} tr={tr} />
    </ConAcabado>
  );
};

// ---------- efectos 3D por frase ----------
const Efectos3D: React.FC<{t: number; tr: Tramo}> = ({t, tr}) => {
  if (tr === 'tio')
    return (
      <>
        {[0.35, 0.8, 1.25, 1.7, 2.15].map((s, i) => (
          <Polvo key={i} t={t} t0={s} pos={[lerp(-2.8, -0.1, r(s, 0, 2.6)) + (i % 2 ? 0.12 : -0.12), 0, 0.45]} n={4} radio={0.12} color="#f0e6d8" />
        ))}
      </>
    );
  if (tr === 'cortina') return <Polvo t={t} t0={ev.fruta1 - 0.1} pos={[MESA[0] + 0.3, 0.8, MESA[2] + 0.12]} n={6} radio={0.15} color="#fff2c8" />;
  if (tr === 'abre')
    return (
      <>
        <Polvo t={t} t0={ev.alas2} pos={[BARRA[0], 1.9, BARRA[2] + 0.2]} n={10} radio={0.7} color="#f0ece4" />
        <Polvo t={t} t0={ev.mesa - 0.3} pos={[MESA[0], 0.05, MESA[2] + 0.5]} n={12} radio={0.6} color="#efe2cc" />
        {[0, 1, 2].map((i) => (
          <Sprite key={i} tex={texEstrella()} pos={[MESA[0] - 0.5 + i * 0.3, 0.25 + (i % 2) * 0.1, MESA[2] + 0.6]} escala={[0.12, 0.12]} o={ventana(t, ev.mesa - 0.1, B[3], 0.2)} rot={t * 5 + i} />
        ))}
      </>
    );
  if (tr === 'tamano') return <Polvo t={t} t0={ev.alas3 - 0.1} pos={[BARRA[0], 1.8, BARRA[2] + 0.2]} n={10} radio={0.8} color="#f0ece4" />;
  if (tr === 'vuelta') return <Polvo t={t} t0={ev.vuelta1} pos={[BARRA[0], 2.2, BARRA[2] + 0.2]} n={7} radio={0.3} color="#f0ece4" />;
  if (tr === 'bano') return <Polvo t={t} t0={ev.mojaria + 0.15} pos={[BARRA[0], 0.78, BARRA[2] + 0.05]} n={6} radio={0.12} color="#f8eaa0" />;
  if (tr === 'vuelo') {
    const out: React.ReactNode[] = [];
    // bichos que pasan (no se los come)
    if (t < ev.fruta2)
      for (let i = 0; i < 6; i++) {
        const a = t * 3 + i * 1.1;
        out.push(<P key={`b${i}`} geo={esf(0.018, 6)} color="#2a3a1a" position={[SEL - 0.3 + Math.cos(a) * 0.35 + i * 0.12, 1.95 + Math.sin(a * 1.3) * 0.2, 1.1 + Math.sin(a) * 0.2]} scale={[1.6, 1, 1]} linea={0} silueta={0.8} />);
      }
    // aroma de la fruta que viaja lejos
    if (t > ev.huele - 0.4)
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.7 + i / 5) % 1;
        out.push(
          <sprite key={`o${i}`} position={[vueloLargo(t)[0] + lerp(2.2, 0.25, u), 1.98 + Math.sin(u * 9 + i) * 0.1, 1.5 + (i - 2) * 0.12]} scale={[0.12, 0.4, 1]}>
            <spriteMaterial map={texOnda()} transparent opacity={Math.sin(Math.PI * u) * 0.9 * r(t, ev.huele - 0.4, 0.3)} depthWrite={false} rotation={Math.PI / 2} />
          </sprite>,
        );
      }
    return <>{out}</>;
  }
  if (tr === 'atras' || tr === 'semillas' || tr === 'finalSelva') {
    const out: React.ReactNode[] = [];
    const uNow = tr === 'finalSelva' ? lerp(0.15, 0.85, r(t, ev.jardinero - 0.45, DURACION_ZORRO_VOLADOR - ev.jardinero + 0.5)) : U_VUELO(t);
    const p = RUTA(uNow);
    // estela de polen detrás
    for (let i = 0; i < 8; i++) {
      const k = (t * 1.5 + i / 8) % 1;
      out.push(<Sprite key={`p${i}`} tex={texEstrella()} pos={[p[0] - 0.15 - k * 0.9, p[1] - 0.05 - k * 0.3 + Math.sin(i * 3) * 0.06, p[2] + Math.cos(i * 2) * 0.1]} escala={[0.06, 0.06]} o={(1 - k) * (tr === 'atras' && t < ev.deja ? 0 : 1)} rot={t * 2 + i} />);
    }
    // semillas que caen
    if (tr !== 'atras')
      SEMS.forEach((s, i) => {
        const t0 = tr === 'finalSelva' ? 1e9 : T_SEM(i);
        const k = (t - t0) / 0.8;
        if (k < 0 || k > 1) return;
        const p0 = RUTA(U_VUELO(t0));
        out.push(<P key={`s${i}`} geo={esf(0.025, 8)} color="#5a3a1e" position={[s[0], lerp(p0[1] - 0.05, 0.02, k * k), lerp(p0[2], s[2], k)]} scale={[1.4, 0.8, 1]} linea={0} silueta={0.8} />);
      });
    if (tr === 'semillas') SEMS.forEach((s, i) => out.push(<Polvo key={`v${i}`} t={t} t0={ev.arboles2 - 0.3 + i * 0.05} pos={s} n={4} radio={0.15} color="#c8e8a0" />));
    return <>{out}</>;
  }
  return null;
};

// ---------- capa 2D ----------
/** Ícono tachado (o con visto) que salta. */
const Icono: React.FC<{t: number; t0: number; t1: number; x: number; y: number; tipo: 'zorro' | 'sangre' | 'bicho' | 'murcielago'; marca: 'no' | 'ok'}> = ({t, t0, t1, x, y, tipo, marca}) => {
  if (t < t0 || t > t1 + 0.3) return null;
  const k = cl((t - t0) / 0.35);
  const s = 1 + Math.sin(k * Math.PI * 2) * Math.exp(-k * 4) * 0.35 - (1 - k) * 0.7;
  const o = 1 - cl((t - t1) / 0.3);
  const m = cl((t - t0 - 0.3) / 0.25);
  return (
    <svg style={{position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, opacity: o, transform: `scale(${Math.max(0, s)})`}} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={44} fill="#fffaf0" stroke="#16171c" strokeWidth={5} />
      {tipo === 'zorro' && (
        <g>
          <path d="M24 30 L32 58 L50 74 L68 58 L76 30 L60 44 L40 44Z" fill="#e8782e" stroke="#16171c" strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M38 60 L50 72 L62 60 L50 64Z" fill="#ffffff" />
          <circle cx={42} cy={52} r={3} fill="#16171c" />
          <circle cx={58} cy={52} r={3} fill="#16171c" />
          <circle cx={50} cy={70} r={3} fill="#16171c" />
        </g>
      )}
      {tipo === 'murcielago' && <path d="M14 46 C24 40 30 44 34 50 C38 42 44 40 50 46 C56 40 62 42 66 50 C70 44 76 40 86 46 C80 56 70 64 58 64 L50 70 L42 64 C30 64 20 56 14 46Z" fill="#3a2a22" stroke="#16171c" strokeWidth={3} strokeLinejoin="round" />}
      {tipo === 'sangre' && <path d="M50 18 C62 38 70 48 70 60 C70 72 60 80 50 80 C40 80 30 72 30 60 C30 48 38 38 50 18Z" fill="#c8202a" stroke="#16171c" strokeWidth={3.5} />}
      {tipo === 'bicho' && (
        <g stroke="#16171c" strokeWidth={3}>
          <ellipse cx={50} cy={56} rx={14} ry={18} fill="#4a6a2a" />
          <circle cx={50} cy={34} r={8} fill="#2a3a1a" />
          <path d="M36 50 L24 44 M36 60 L22 62 M36 70 L26 78 M64 50 L76 44 M64 60 L78 62 M64 70 L74 78 M46 28 L40 18 M54 28 L60 18" fill="none" />
        </g>
      )}
      {marca === 'no' ? (
        <g opacity={m}>
          <path d="M18 18 L82 82 M82 18 L18 82" stroke="#16171c" strokeWidth={14} strokeLinecap="round" />
          <path d="M18 18 L82 82 M82 18 L18 82" stroke="#e0302a" strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : (
        <g opacity={m}>
          <path d="M26 54 L44 72 L78 30" fill="none" stroke="#16171c" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26 54 L44 72 L78 30" fill="none" stroke="#2aa84a" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

const SubChico = crearSubtituloChico(datos);

export const ZorroVoladorVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const tr = tramo(t);
  const deNoche = enSelva(tr) || tr === 'ventana';
  const fondo = deNoche ? 'linear-gradient(#1c2350, #3a4a80 70%)' : 'linear-gradient(#d4dcdc, #ece6d8 75%)';
  return (
    <AbsoluteFill style={{background: fondo}}>
      <AbsoluteFill style={{filter: FILTRO_ILUSTRADO}}>
        <ThreeCanvas width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} flat camera={{fov: 40, near: 0.03, far: 120, position: [0, 1.6, 4]}} gl={{antialias: true, alpha: true}}>
          <Escena t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {deNoche && <Tinte o={0.35} color="rgba(20,30,90,0.9)" />}
      <Papel />
      <LineasVel t={t} t0={ev.alas2 - 0.1} t1={ev.mesa + 0.4} y={1000} alto={520} dir={1} />
      <LineasVel t={t} t0={ev.vuela1 - 0.2} t1={ev.ve - 0.4} y={900} alto={520} dir={-1} />
      <LineasVel t={t} t0={ev.desaparece - 0.1} t1={ev.ventana + 0.3} y={850} alto={400} dir={1} />
      <Impacto t={t} t0={ev.tumba - 0.05} x={540} y={1050} r={150} />
      <Impacto t={t} t0={ev.mesa} x={420} y={1120} r={120} color="#fff4a0" />
      <Impacto t={t} t0={ev.vuelta1 + 0.1} x={540} y={760} r={110} />
      <Impacto t={t} t0={ev.mojaria + 0.15} x={540} y={1140} r={90} color="#fff4a0" />
      <Icono t={t} t0={ev.zorro3 - 0.25} t1={ev.murcielago - 0.1} x={540} y={360} tipo="zorro" marca="no" />
      <Icono t={t} t0={ev.murcielago - 0.05} t1={ev.alas3 - 0.4} x={540} y={360} tipo="murcielago" marca="ok" />
      <Icono t={t} t0={ev.sangre - 0.1} t1={ev.fruta2 - 0.3} x={330} y={360} tipo="sangre" marca="no" />
      <Icono t={t} t0={ev.sangre + 0.3} t1={ev.fruta2 - 0.3} x={750} y={360} tipo="bicho" marca="no" />
      <Cota t={t} t0={ev.alas3 - 0.1} t1={ev.tamano + 0.45} x1={95} y1={620} x2={985} y2={620} texto="1,5 m" />
      <SubChico t={t} />
      <Rotulo t={t} t0={ev.zorro1 - 0.05} t1={B[1] - 0.2} chico="un" grande="zorro volador" />
      <Rotulo t={t} t0={ev.tamano - 0.3} t1={B[4] - 0.15} chico="su" grande="tamaño" />
      <Rotulo t={t} t0={ev.vuelo - 0.3} t1={B[6] - 0.15} chico="su" grande="vuelo" />
      <Rotulo t={t} t0={ev.bano - 0.25} t1={B[8] - 0.1} chico="su" grande="baño" />
      <Rotulo t={t} t0={ev.vampiro - 0.2} t1={ev.jardinero - 0.5} chico="no es un" grande="vampiro" color="#d8402e" />
      <Rotulo t={t} t0={ev.noche4 - 0.35} t1={DURACION_ZORRO_VOLADOR} chico="un jardinero" grande="de noche" color="#d8402e" />
      <Audio src={staticFile('zorro_volador/voz.wav')} />
      <Audio src={staticFile('zorro_volador/musica.wav')} />
      <Audio src={staticFile('zorro_volador/efectos.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};

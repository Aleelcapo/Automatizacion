// Escenarios con modelos y texturas reales (Poly Haven, CC0) para el estilo "ilustrado".
import React from 'react';
import {P, rnd} from './kit';
import {cajaR} from './acabado';
import {Modelo, PlanoTex} from './modelos';

/** Sala del tío: piso de parquet, paredes beige, ventana, sofá, sillón, biblioteca y plantas.
 *  Mismas medidas que la Sala vieja: piso en y=0, pared del fondo en z=-2, pared izquierda en x=-3.4. */
export const SalaReal: React.FC<{noche?: number; ventana?: 'dia' | 'noche' | 'nieve'}> = ({ventana = 'dia'}) => {
  const cielo = ventana === 'noche' ? '#22305a' : ventana === 'nieve' ? '#c8d6e6' : '#a9d0ec';
  return (
    <group>
      <PlanoTex n="diagonal_parquet" w={14} h={10} rep={[5, 3.6]} rotation={[-Math.PI / 2, 0, 0]} />
      <PlanoTex n="beige_wall_001" w={14} h={4} rep={[4, 1.2]} position={[0, 2, -2]} />
      <PlanoTex n="beige_wall_001" w={10} h={4} rep={[3, 1.2]} position={[-3.4, 2, 3]} rotation={[0, Math.PI / 2, 0]} />
      {/* zócalo */}
      <P geo={cajaR(14, 0.1, 0.03, 0.01)} color="#efe9df" position={[0, 0.05, -1.98]} linea={0} />
      {/* ventana */}
      <group position={[0.75, 1.65, -1.97]}>
        <P geo={cajaR(1.25, 1.15, 0.06, 0.02)} color="#f4f0e8" />
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[1.08, 0.98]} />
          <meshBasicMaterial color={cielo} toneMapped={false} />
        </mesh>
        <P geo={cajaR(0.035, 1.0, 0.04, 0.01)} color="#f4f0e8" position={[0, 0, 0.05]} />
        <P geo={cajaR(1.1, 0.035, 0.04, 0.01)} color="#f4f0e8" position={[0, 0, 0.05]} />
        <P geo={cajaR(1.4, 0.05, 0.16, 0.02)} color="#f4f0e8" position={[0, -0.6, 0.07]} />
      </group>
      <Modelo n="sofa_02" position={[-1.5, 0, -1.55]} />
      <Modelo n="wooden_bookshelf_worn" position={[-2.75, 0, -1.65]} scale={0.9} />
      <Modelo n="modern_arm_chair_01" position={[2.3, 0, -1.25]} rotation={[0, -0.6, 0]} />
      <Modelo n="side_table_01" position={[1.7, 0, -1.65]} scale={0.9} />
      <Modelo n="potted_plant_04" position={[1.7, 0.5, -1.65]} />
      <Modelo n="potted_plant_01" position={[-0.25, 0, -1.6]} scale={0.95} tinta={0.6} />
      <Modelo n="coffee_table_round_01" position={[-1.6, 0, -0.75]} scale={0.6} />
    </group>
  );
};

/** Cerrado de Brasil: tierra roja agrietada, matas de pasto seco, arbustos, troncos y piedras. */
export const CerradoReal: React.FC<{cx: number}> = ({cx}) => (
  <group>
    <PlanoTex n="cracked_red_ground" w={60} h={60} rep={[14, 14]} position={[cx, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} tono="#f2c2a2" />
    {Array.from({length: 20}, (_, i) => {
      const x = cx + (rnd(i) - 0.5) * 10;
      const z = (rnd(i + 5) - 0.8) * 9;
      if (Math.abs(x - cx) < 1.4 && z > -1.6 && z < 1.4) return null; // deja libre el centro de la acción
      return <Modelo key={i} n="grass_medium_01" position={[x, 0, z]} rotation={[0, rnd(i + 9) * 6, 0]} scale={1.2 + rnd(i + 2) * 1.2} tinta={0} />;
    })}
    <Modelo n="wild_rooibos_bush" position={[cx - 2.2, 0, -2.6]} scale={1.8} tinta={0.5} />
    <Modelo n="wild_rooibos_bush" position={[cx + 2.6, 0, -3.2]} scale={2.2} rotation={[0, 1.4, 0]} tinta={0.5} />
    <Modelo n="shrub_03" position={[cx - 1.6, 0, 1.4]} scale={2.2} tinta={0.5} />
    <Modelo n="shrub_01" position={[cx + 1.0, 0, -5.5]} scale={1.6} tinta={0.4} />
    <Modelo n="dead_tree_trunk" position={[cx - 3.2, 0, -1.4]} rotation={[0, 0.5, 0]} />
    <Modelo n="tree_stump_01" position={[cx + 3.4, 0, -1.6]} scale={0.8} />
    <Modelo n="dry_branches_medium_01" position={[cx + 1.6, 0, 0.9]} rotation={[0, 2.2, 0]} />
    <Modelo n="namaqualand_rocks_01" position={[cx - 0.9, 0, 1.1]} scale={2.2} />
    <Modelo n="namaqualand_rocks_01" position={[cx + 2.2, 0, -0.6]} scale={3} rotation={[0, 1.2, 0]} />
  </group>
);

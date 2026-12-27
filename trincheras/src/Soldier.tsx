import React from 'react';
import {P, PAL, Pal, Shape, clamp, lerp, mixc, range, rnd, sp, useUid} from './kit';

export type SoldierProps = {t?: number; blink?: number; look?: P; moustache?: string | null; hair?: string; tilt?: number; rifle?: boolean; seed?: string; dirt?: number; gear?: 'cap' | 'bandage' | 'helmet' | 'hair' | 'sailor' | 'officer' | 'm1' | 'nurse'; mood?: Mood; face?: Face; hat?: React.ReactNode};
/** Rasgos: sc escala de cabeza, jaw ancho de mandíbula, chin mentón, nose [ancho, largo], brow grosor, stubble barba de días 0..1, beard color de barba entera, age arrugas 0..1. */
export type Face = {sc?: P; jaw?: number; chin?: number; nose?: P; eye?: number; iris?: string; brow?: number; stubble?: number; beard?: string; age?: number; freckles?: boolean; hairdo?: 'side' | 'slick' | 'curly' | 'bald' | 'bun'; fem?: boolean; skin?: Pal; glasses?: boolean; ears?: number};
/** Gesto: up cejas arriba, ang >0 preocupado / <0 enojado, open boca abierta, wide ojos abiertos, curve >0 sonrisa / <0 mueca. */
export type Mood = {up?: number; ang?: number; open?: number; wide?: number; curve?: number; red?: number; sweat?: number};

const Eye: React.FC<{x: number; s: 1 | -1; blink: number; look: P; id: string; wide?: number; red?: number; iris?: string}> = ({iris = '#4d5a55', x, s, blink, look, id, wide = 0, red = 0}) => {
  const open = (17 + wide * 15) * (1 - blink), m = (v: number) => x + s * v; // s=1: comisura externa hacia +x
  const top = `M${m(-33)} 14C${m(-20)} ${10 - open} ${m(10)} ${6 - open} ${m(34)} 11`;
  const eye = `${top}C${m(20)} ${15 + 11 * (1 - blink * .8)} ${m(-14)} ${18 + 10 * (1 - blink * .8)} ${m(-33)} 14Z`;
  return <g>
    <path d={`M${m(-44)} -8C${m(-20)} -30 ${m(26)} -30 ${m(48)} 6C${m(40)} 40 ${m(-10)} 52 ${m(-42)} 26Z`} fill="#8f5942" opacity={.42} />
    <clipPath id={id}><path d={eye} /></clipPath>
    <path d={eye} fill={red ? mixc('#ddd5c7', '#d9706a', red) : '#ddd5c7'} />
    <g clipPath={`url(#${id})`}>
      <circle cx={x + look[0]} cy={12 + look[1]} r={16.5} fill={iris} stroke="#20292a" strokeWidth={3} />
      {range(12).map(i => <path key={i} d={`M${x + look[0]} ${12 + look[1]}l${Math.cos(i * .524) * 14} ${Math.sin(i * .524) * 14}`} stroke="#8b9a8d" strokeWidth={1.4} opacity={.6} />)}
      <circle cx={x + look[0]} cy={12 + look[1]} r={7} fill="#0f1417" />
      <circle cx={x + look[0] - 6} cy={5 + look[1]} r={3.8} fill="#f4f6f2" />
      <path d={top} stroke="#5c3524" strokeWidth={14} fill="none" opacity={.38} />
    </g>
    <path d={top} stroke="#3a2015" strokeWidth={5.5} fill="none" strokeLinecap="round" />
    <path d={`M${m(-30)} ${2 - open * .8}C${m(-12)} ${-8 - open * .8} ${m(18)} ${-10 - open * .8} ${m(39)} ${4 - open * .3}`} stroke="#7a4732" strokeWidth={3} fill="none" />
    <path d={`M${m(-28)} 21C${m(-10)} 31 ${m(18)} 29 ${m(33)} 13`} stroke="#7a4732" strokeWidth={2.6} fill="none" />
    <path d={`M${m(-36)} 29C${m(-18)} 47 ${m(14)} 48 ${m(36)} 33`} stroke="#8a5540" strokeWidth={3} fill="none" opacity={.75} />
    <path d={`M${m(41)} 14l${s * 15} -5M${m(41)} 19l${s * 14} 5`} stroke="#8a5540" strokeWidth={2.4} opacity={.7} />
  </g>;
};

const Brow: React.FC<{x: number; s: 1 | -1; c: string}> = ({x, s, c}) => <g stroke={c} strokeLinecap="round" fill="none">
  <path d={`M${x - s * 40} -17C${x - s * 10} -36 ${x + s * 22} -35 ${x + s * 48} -13`} strokeWidth={11} opacity={.7} />
  {range(24).map(i => { const u = i / 23, X = x + s * (-42 + u * 90), Y = -16 - Math.sin(u * 2.75) * 17;
    return <path key={i} d={`M${X - s * 5} ${Y + 5 + (i % 3) * 3}q${s * 9} ${-5 + u * 3} ${s * 19} ${-6 + u * 11}`} strokeWidth={2.6} />; })}
</g>;

const HAIR = {side: 'M-152 -34C-176 -150 -140 -262 6 -270C146 -266 176 -150 152 -34C146 -70 140 -108 118 -142C84 -152 50 -164 26 -186C-10 -156 -70 -140 -122 -142C-138 -110 -146 -70 -152 -34Z', slick: 'M-150 -40C-172 -160 -136 -262 0 -268C136 -262 172 -160 150 -40C146 -90 136 -130 104 -164C60 -190 -60 -190 -104 -164C-136 -130 -146 -90 -150 -40Z', curly: 'M-150 -46C-172 -150 -130 -250 0 -254C130 -250 172 -150 150 -46C146 -80 134 -112 112 -128C90 -120 78 -146 50 -136C26 -128 10 -150 -16 -138C-40 -126 -60 -146 -84 -130C-106 -124 -140 -100 -150 -46Z', bald: 'M-150 -20C-178 -80 -172 -140 -142 -172C-140 -130 -138 -80 -134 -30ZM150 -20C178 -80 172 -140 142 -172C140 -130 138 -80 134 -30Z', bun: 'M-156 40C-190 -120 -150 -280 0 -284C150 -280 190 -120 156 40C154 -30 136 -100 70 -150C36 -172 10 -180 -30 -196C-60 -130 -128 -100 -138 -20Z'};
/** Pelo y venda limpia en la cabeza. */
const Bandage: React.FC<{seed: string; hair: string; bare?: boolean; f?: Face}> = ({seed, hair, bare, f = {}}) => <g>
  {bare && <><path d="M-137 -60V-120C-134 -214 -80 -248 0 -248C80 -248 134 -214 137 -120V-60C100 -80 -100 -80 -137 -60Z" fill={(f.skin ?? PAL.skin).fill} />{f.hairdo === 'bald' && <path d="M-137 -60V-120C-134 -214 -80 -248 0 -248C80 -248 134 -214 137 -120V-60" fill="none" stroke={(f.skin ?? PAL.skin).line} strokeWidth={5} />}</>}
  {bare && <path d="M93 -62C97 -110 86 -190 56 -238C110 -220 136 -172 137 -120V-60C124 -66 108 -66 93 -62Z" fill={(f.skin ?? PAL.skin).shade} />}{bare && f.hairdo === 'curly' && [1, 0].map(q => range(15).map(i => { const a = 2.98 + i * .236, r = 136 + (i % 2) * 12; return <circle key={q + '-' + i} cx={Math.cos(a) * r} cy={-126 + Math.sin(a) * r * .95} r={36 + (i % 3) * 7 + q * 6} fill={q ? '#1c110a' : hair} />; }))}<Shape d={bare ? HAIR[f.hairdo ?? 'side'] : 'M-146 -60C-170 -160 -120 -250 0 -256C120 -250 170 -160 146 -60C130 -92 80 -104 0 -104C-80 -104 -130 -92 -146 -60Z'} p={{fill: hair, shade: mixc(hair, '#120a06', .5), hi: mixc(hair, '#ffffff', .22), line: '#1c110a'}} dx={40}>{range(46).map(i => <path key={i} d={`M${rnd(seed + 'pa' + i, -130, 130)} ${rnd(seed + 'pb' + i, -250, -130)}q10 24 ${rnd(seed + 'pc' + i, -16, 16)} 60`} stroke={i % 3 ? '#26180f' : '#6e4d33'} strokeWidth={3.5} fill="none" opacity={.8} />)}</Shape>
  {!bare && <Shape d="M-152 -74C-160 -120 -160 -150 -150 -176C-70 -206 70 -206 150 -176C160 -150 160 -120 152 -74C80 -100 -80 -100 -152 -74Z" p={{fill: '#d9d2c0', shade: '#aca48f', hi: '#f6f1e3', line: '#5f5846'}} dx={50}>
    <path d="M-160 -96C-60 -150 60 -124 160 -160M-160 -140C-60 -112 60 -168 160 -118M-160 -168C-70 -196 60 -186 160 -150" stroke="#9a917a" strokeWidth={4} fill="none" /></Shape>}</g>;
/** Casco de acero alemán, sin insignias, con escarcha. */
const Helmet: React.FC<{seed: string}> = ({seed}) => { const p = {fill: '#6a736f', shade: '#474f4d', hi: '#a9b3ae', line: '#1f2524'}; return <g>
  <Shape d="M-186 34C-196 -10 -176 -60 -166 -110C-160 -230 -90 -300 0 -300C90 -300 160 -230 166 -110C176 -60 196 -10 186 34C164 24 156 -20 146 -52C90 -84 -90 -84 -146 -52C-156 -20 -164 24 -186 34Z" p={p} dx={64} dy={0} hx={14} hy={12} hw={5} sw={6}>
    <path d="M-170 -76C-90 -124 90 -124 170 -76" stroke="#363d3b" strokeWidth={5} fill="none" /><path d="M-140 -250C-90 -300 60 -316 130 -250C90 -270 60 -250 20 -262C-30 -276 -90 -244 -140 -250Z" fill="#e9eff2" opacity={.85} />
    {range(50).map(i => <circle key={i} cx={rnd(seed + 'ha' + i, -170, 170)} cy={rnd(seed + 'hb' + i, -290, 10)} r={rnd(seed + 'hc' + i, 1.5, 5)} fill="#eef4f6" opacity={.6} />)}</Shape>
  {[-1, 1].map(s => <circle key={s} cx={s * 138} cy={-128} r={8} fill="#474f4d" stroke="#1f2524" strokeWidth={3} />)}
  {range(60).map(i => <circle key={i} cx={rnd(seed + 'ic' + i, -96, 96)} cy={rnd(seed + 'id' + i, 118, 212)} r={rnd(seed + 'ie' + i, 1.5, 4.5)} fill="#eef6fa" opacity={.55} />)}{[-62, 62].map(x => <path key={x} d={`M${x - 34} -22q34 -16 68 0`} stroke="#eef6fa" strokeWidth={6} strokeDasharray="5 9" strokeLinecap="round" fill="none" opacity={.7} />)}</g>; };

/** Cabeza con gorra de servicio británica (1914). Centro en la línea de los ojos. */
export const Head: React.FC<SoldierProps> = ({t = 0, blink = 0, look = [0, 0], moustache = '#5b3b22', hair = '#3b281a', tilt = 0, seed = 'h', dirt = 1, gear = 'cap', mood, face: F = {}, hat}) => {
  const sk = F.skin ?? PAL.skin, jx = (y: number) => lerp(1, F.jaw ?? 1, clamp((y + 10) / 190)), cy = (y: number) => y + (F.chin ?? 0) * clamp((y - 60) / 160), ns = F.nose ?? [1, 1], my = (F.chin ?? 0) * .4 + (ns[1] - 1) * 70;
  const M = {up: 0, ang: 0, open: 0, wide: 0, curve: 0, red: 0, sweat: 0, ...mood}, mo = clamp(M.open), cv = M.curve * 16, jaw = mo * 34;
  const u = useUid();
  const face: P[] = ([[-138, -110], [-147, -30], [-143, 45], [-128, 118 + jaw * .2], [-88, 184 + jaw * .7], [-36, 217 + jaw], [0, 221 + jaw], [36, 217 + jaw], [88, 184 + jaw * .7], [128, 118 + jaw * .2], [143, 45], [147, -30], [138, -110]] as P[]).map(([x, y]): P => [x * jx(y), cy(y)]);
  const fd = sp(face) + 'Z';
  const peak = 'M-151 -106C-95 -128 95 -128 151 -106C152 -80 92 -45 0 -43C-92 -45 -152 -80 -151 -106Z';
  return <g transform={`rotate(${tilt} 0 220) scale(${(F.sc ?? [1, 1]).join(' ')})`}>{F.hairdo === 'bun' && <path d="M-160 70C-206 -60 -180 -270 0 -276C180 -270 206 -60 160 70C140 130 100 120 90 60H-90C-100 120 -140 130 -160 70Z" fill={mixc(hair, '#120a06', .4)} stroke="#1c110a" strokeWidth={6} />}
    {[-1, 1].map(s => <g key={s} transform={`translate(${s * 136} 20) scale(${s * (F.ears ?? 1)} ${F.ears ?? 1}) translate(-136 -20)`}>
      <Shape d="M136 -18C158 -42 182 -30 178 6C175 40 164 72 146 78C134 74 134 10 136 -18Z" p={sk} sw={4.5} dx={s * 10} />
      <path d="M150 -10C166 -22 172 -4 166 18C162 36 158 48 150 54M152 14C160 12 160 24 153 32" stroke="#7a4732" strokeWidth={3.4} fill="none" />
    </g>)}
    <Shape d={fd} p={sk} dx={46} dy={2} hx={12} hy={2}>
      <radialGradient id={u + "b"}><stop offset="0" stopColor="#b9523e" stopOpacity=".5" /><stop offset="1" stopColor="#b9523e" stopOpacity="0" /></radialGradient><ellipse cx={-84} cy={78} rx={72} ry={48} fill={`url(#${u}b)`} /><ellipse cx={82} cy={78} rx={66} ry={46} fill={`url(#${u}b)`} />
      {/* sombra de la visera */}
      {(gear === 'cap' || gear === 'helmet' || gear === 'm1') && <path d="M-160 -120H160V-50C90 -8 -90 -8 -160 -50Z" fill="#6e4230" opacity={.6} />}
      <path d="M-124 96C-108 150 -58 206 0 208C58 206 108 150 124 96C132 170 80 240 0 240C-80 240 -132 170 -124 96Z" fill="#6f4a38" opacity={.32} />
      {range(Math.round(150 * (F.fem || F.beard ? 0 : F.stubble ?? 1))).map(i => { const a = rnd(seed + 'a' + i, .12, 3.02), r = rnd(seed + 'r' + i, .74, 1);
        return <circle key={i} cx={Math.cos(a) * 128 * r} cy={cy(96 + Math.sin(a) * 118 * r)} r={1.9} fill="#40291c" opacity={.5} />; })}
      <path d="M-104 60C-86 92 -78 128 -86 152M104 60C88 92 80 128 88 152" stroke="#8a5540" strokeWidth={4} fill="none" opacity={.5} />
      {dirt > 0 && <g fill="#54412c" opacity={.3 * dirt}>
        <path d="M-128 38C-108 30 -92 46 -100 62C-84 70 -96 92 -114 84C-126 82 -134 54 -128 38Z" /><path d="M78 126C96 112 116 118 112 136C100 156 80 152 78 126Z" /><path d="M-52 -28C-32 -36 -10 -30 -14 -18C-30 -10 -52 -14 -52 -28Z" />
        {range(16).map(i => <circle key={i} cx={rnd(seed + 'dx' + i, -125, 125)} cy={rnd(seed + 'dy' + i, 30, 190)} r={rnd(seed + 'dr' + i, 1.5, 5)} />)}
      </g>}
    </Shape>
    {F.freckles && range(34).map(i => <circle key={i} cx={(i % 2 ? 1 : -1) * rnd(seed + 'fx' + i, 14, 112)} cy={rnd(seed + 'fy' + i, 44, 104)} r={rnd(seed + 'fr' + i, 2, 4.4)} fill="#9c5a38" opacity={.6} />)}
    {(F.age ?? 0) > 0 && <g stroke={sk.line} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={.6 * F.age!}><path d="M-78 -92Q0 -106 78 -92M-66 -118Q0 -132 66 -118M-46 104C-70 118 -82 142 -80 166M46 104C70 118 82 142 80 166M-108 6l-22 -10M-110 18l-24 4M108 6l22 -10M110 18l24 4M-88 50Q-62 62 -38 48M88 50Q62 62 38 48" /></g>}
    {F.beard && <Shape d={`M-146 0C-152 90 -146 ${cy(150)} -96 ${cy(212) + jaw * .8}C-50 ${cy(250) + jaw} 50 ${cy(250) + jaw} 96 ${cy(212) + jaw * .8}C146 ${cy(150)} 152 90 146 0C132 50 122 86 96 104C60 100 30 108 0 116C-30 108 -60 100 -96 104C-122 86 -132 50 -146 0Z`} p={{fill: F.beard, shade: mixc(F.beard, '#120a06', .45), hi: mixc(F.beard, '#ffffff', .25), line: mixc(F.beard, '#0c0806', .75)}} dx={36} sw={5}>{range(40).map(i => { const v = rnd(seed + 'bx' + i, -110, 110); return <path key={i} d={`M${v} ${rnd(seed + 'by' + i, 120, 210)}q${v * .08} 16 ${v * .04} 34`} stroke={i % 2 ? '#120a06' : '#ffffff'} strokeOpacity={.3} strokeWidth={4} fill="none" />; })}</Shape>}
    {/* patillas */}
    {!F.fem && [-1, 1].map(s => <path key={s} d={`M${s * 147} -60L${s * 126} -60C${s * 130} -20 ${s * 131} 10 ${s * 136} 26L${s * 146} 10Z`} fill={hair} />)}
    <Eye x={-63} s={-1} blink={blink} look={look} id={u + 'l'} wide={M.wide} red={M.red} iris={F.iris} /><Eye x={63} s={1} blink={blink} look={look} id={u + 'r'} wide={M.wide} red={M.red} iris={F.iris} />{F.fem && [-1, 1].map(s => <path key={s} d={`M${s * 92} ${12 - 10 * (1 - blink)}l${s * 18} -10M${s * 82} ${4 - 14 * (1 - blink)}l${s * 14} -13`} stroke="#2a1710" strokeWidth={5} strokeLinecap="round" />)}
    {[-1, 1].map(b => <g key={b} transform={`translate(0 ${-M.up * 26}) rotate(${b * M.ang * 17} ${b * 62} -20) translate(0 ${-24 * (1 - (F.brow ?? 1))}) scale(1 ${F.brow ?? 1})`}><Brow x={b * 62} s={b as 1 | -1} c={hair} /></g>)}{(M.up > .3 || M.ang > .3) && <path d="M-60 -78Q0 -94 60 -78M-48 -98Q0 -112 48 -98" stroke="#7a4732" strokeWidth={4} fill="none" opacity={.6 * Math.max(M.up, M.ang)} />}{M.ang < -.2 && <path d="M-12 -34Q-6 -16 -12 0M12 -34Q6 -16 12 0" stroke="#7a4732" strokeWidth={4.5} fill="none" opacity={-M.ang} />}{M.sweat > 0 && [[-112, -40, 0], [104, -62, .4], [122, 50, .7]].map(([x, y, q], i) => { const c = (t * .8 + q) % 1; return <path key={i} d={`M${x} ${y + c * 70}c-9 13 -8 24 0 24c8 0 9 -11 0 -24Z`} fill="#d6ecf2" stroke="#5f8794" strokeWidth={2} opacity={M.sweat * Math.sin(c * 3.14)} />; })}
    {/* nariz */}<g transform={`translate(0 -14) scale(${ns[0]} ${ns[1]}) translate(0 14)`}>
    <path d="M17 -14C20 28 30 60 38 84C42 100 28 106 12 104C20 70 14 26 17 -14Z" fill={F.skin ? sk.shade : '#a0664b'} opacity={.8} />
    <path d="M-30 98C-44 92 -40 72 -29 74M31 98C46 92 41 72 30 74M-30 98C-20 94 -15 101 -7 105C-2 108 4 108 9 105C16 101 22 94 31 98" stroke="#6d3d2a" strokeWidth={4.4} fill="none" strokeLinecap="round" />
    <path d="M-26 96C-20 90 -12 94 -9 101ZM27 96C21 90 13 94 10 101Z" fill="#4a261a" />
    <ellipse cx={-2} cy={82} rx={20} ry={17} fill="#c35f4c" opacity={.32} /><path d="M-6 6C-8 34 -9 52 -10 68" stroke={sk.hi} strokeWidth={5} strokeLinecap="round" opacity={.7} fill="none" />
    </g>
    {/* boca */}<g transform={`translate(0 ${my}) scale(${F.fem ? .84 : 1} 1)`}>
    {mood ? <g><path d={`M-50 ${150 - cv}C-24 ${138 - mo * 6} 24 ${138 - mo * 6} 50 ${150 - cv}C${40 - mo * 4} ${156 + mo * 74 + cv * .5} ${-40 + mo * 4} ${156 + mo * 74 + cv * .5} -50 ${150 - cv}Z`} fill={mo > .08 ? '#3a1114' : '#91584c'} stroke={F.fem ? '#b4483f' : F.skin ? mixc(sk.shade, '#a04a44', .5) : '#a96f62'} strokeWidth={9} strokeLinejoin="round" />{mo > .2 && <><path d={`M-34 ${150 - cv * .6}C-16 ${146 - mo * 4} 16 ${146 - mo * 4} 34 ${150 - cv * .6}L30 ${158 - cv * .4 + mo * 5}C14 ${156 + mo * 6} -14 ${156 + mo * 6} -30 ${158 - cv * .4 + mo * 5}Z`} fill="#e9e2d2" /><path d={`M-24 ${162 + mo * 46}Q0 ${146 + mo * 40} 24 ${162 + mo * 46}Q0 ${172 + mo * 50} -24 ${162 + mo * 46}Z`} fill="#b5565a" /></>}<path d={`M-50 ${150 - cv}Q0 ${150 + cv * .5 - mo * 12} 50 ${150 - cv}`} stroke="#4a2219" strokeWidth={mo > .1 ? 0 : 5} fill="none" strokeLinecap="round" /><path d={`M-58 ${140 - cv}q-10 ${8 + cv * .3} -4 20M58 ${140 - cv}q10 ${8 + cv * .3} 4 20`} stroke="#8a5540" strokeWidth={4} fill="none" opacity={.7} /></g> : <g>    <path d="M-45 148C-24 139 -9 137 0 141C9 137 24 139 45 148C24 151 -24 151 -45 148Z" fill="#91584c" /><path d="M-36 151C-14 154 14 154 36 151C24 169 -24 169 -36 151Z" fill="#a96f62" />
    <path d={`M-49 149C-24 ${152 + Math.sin(t * 38) * 1.5} 24 ${152 + Math.sin(t * 38) * 1.5} 49 150`} stroke="#4a2219" strokeWidth={4.4} fill="none" strokeLinecap="round" /><path d="M-26 179C-10 186 12 186 26 179" stroke="#8a5540" strokeWidth={3.5} fill="none" />
</g>}
    {moustache && <g><path d="M0 113C-26 106 -58 120 -72 146C-52 150 -20 147 0 138C20 147 52 150 72 146C58 120 26 106 0 113Z" fill={moustache} />
      {range(44).map(i => { const v = i / 43 * 2 - 1, X = v * 58; return <path key={i} d={`M${X * .8} ${115 + Math.abs(v) * 10}q${v * 8} 12 ${v * 15 + rnd(seed + 'm' + i, -3, 3)} ${27 + rnd(seed + 'n' + i, -5, 4)}`} stroke={i % 3 ? '#33200f' : '#8a6440'} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={.85} />; })}</g>}
    </g>{F.glasses && <g fill="#dcecf0" fillOpacity={.14} stroke="#2a2320" strokeWidth={7}><circle cx={-64} cy={12} r={47} /><circle cx={64} cy={12} r={47} /><path d="M-17 6Q0 -8 17 6M-111 6L-146 -4M111 6L146 -4" fill="none" /><path d="M-92 -8L-74 -24M36 -8L54 -24" stroke="#fff" strokeOpacity={.7} /></g>}
    {(gear === 'nurse' || gear === 'bandage' || gear === 'hair' || gear === 'sailor' || gear === 'officer') && <Bandage seed={seed} hair={hair} bare={gear !== 'bandage'} f={F} />}{gear === 'helmet' && <Helmet seed={seed} />}
    {gear === 'm1' && <g><path d="M-140 -90C-150 20 -120 150 -40 232M140 -90C150 20 120 150 40 232" stroke="#4a4028" strokeWidth={11} fill="none" /><Shape d="M-172 -62C-178 -100 -164 -120 -160 -150C-150 -250 -80 -296 0 -296C80 -296 150 -250 160 -150C164 -120 178 -100 172 -62C100 -96 -100 -96 -172 -62Z" p={{fill: '#626b48', shade: '#434a2f', hi: '#9aa37a', line: '#1f2413'}} dx={60} hx={14} hy={12} hw={5} sw={7}><path d="M-176 -84C-100 -116 100 -116 176 -84" stroke="#363c25" strokeWidth={5} fill="none" /></Shape></g>}
    {gear === 'nurse' && <g transform="translate(0 -14)"><Shape d="M-128 -196C-150 -270 -110 -326 0 -330C110 -326 150 -270 128 -196C60 -232 -60 -232 -128 -196Z" p={{fill: '#eceeea', shade: '#b4bdbe', hi: '#ffffff', line: '#3c474c'}} dx={30} sw={6} /><path d="M0 -304V-252M-26 -278H26" stroke="#c8352c" strokeWidth={17} /></g>}
    {gear === 'sailor' && <g transform="rotate(-6)"><Shape d="M-150 -150C-140 -250 -60 -276 0 -276C70 -276 140 -250 150 -150Z" p={{fill: '#e4e6e2', shade: '#aeb7b8', hi: '#ffffff', line: '#3c474c'}} dx={44} sw={6} /><Shape d="M-164 -136C-170 -180 -160 -206 -150 -214C-60 -186 60 -186 150 -214C160 -206 170 -180 164 -136C80 -112 -80 -112 -164 -136Z" p={{fill: '#eceeea', shade: '#b4bdbe', hi: '#ffffff', line: '#3c474c'}} dx={44} sw={6}><path d="M-160 -176C-60 -150 60 -150 160 -176" stroke="#9aa5a7" strokeWidth={4} fill="none" strokeDasharray="12 7" /></Shape></g>}
    {gear === 'officer' && <g><Shape d="M-150 -118C-160 -170 -206 -190 -214 -218C-190 -272 -90 -296 0 -296C90 -296 190 -272 214 -218C206 -190 160 -170 150 -118Z" p={{fill: '#6c6a48', shade: '#4a4930', hi: '#a09d74', line: '#24230f'}} dx={54} sw={6} /><Shape d="M-153 -172C-80 -196 80 -196 153 -172L150 -112C80 -134 -80 -134 -150 -112Z" p={{fill: '#5a5a3c', shade: '#3e3e28', hi: '#8f8d66', line: '#24230f'}} dx={40} sw={5} /><Shape d="M-150 -112C-80 -136 80 -136 150 -112C140 -74 70 -56 0 -56C-70 -56 -140 -74 -150 -112Z" p={PAL.leather} dx={40} dy={6} sw={6} /><circle cy={-208} r={24} fill="#b9913f" stroke="#443112" strokeWidth={5} /></g>}
    {gear === 'cap' && <>
    {/* gorra */}
    <Shape d="M-150 -100C-158 -132 -160 -150 -156 -164C-186 -178 -214 -196 -216 -218C-206 -258 -110 -288 4 -290C116 -288 208 -258 218 -216C214 -194 186 -178 156 -164C160 -150 158 -132 150 -100C95 -122 -95 -122 -150 -100Z" p={PAL.cap} dx={54} dy={0} hx={12} hy={10}>
      <path d="M-160 -164C-90 -192 90 -192 160 -164L152 -92C95 -122 -95 -122 -152 -92Z" fill="#3d3a25" opacity={.35} />
      <path d="M-206 -206C-130 -176 -70 -196 0 -196C80 -196 140 -178 206 -206" stroke="#4b462d" strokeWidth={4} fill="none" />
      <path d="M-120 -262C-96 -240 -80 -220 -76 -198M-30 -284C-24 -262 -30 -230 -22 -204M90 -274C78 -250 92 -226 84 -200M150 -250C140 -232 146 -214 138 -196" stroke="#5a5437" strokeWidth={4} fill="none" />
      {range(40).map(i => <path key={i} d={`M${rnd(seed + 'cx' + i, -200, 200)} ${rnd(seed + 'cy' + i, -285, -120)}l7 5`} stroke="#4b462d" strokeWidth={2} opacity={.45} />)}
    </Shape>
    <path d="M-156 -164C-90 -190 90 -190 156 -164" stroke={PAL.cap.line} strokeWidth={4} fill="none" />
    <Shape d={peak} p={{fill: '#5f5939', shade: '#433f29', hi: '#a9a079', line: PAL.cap.line}} dx={40} dy={8} />
    <path d="M-138 -88C-96 -60 -50 -54 0 -54C50 -54 96 -60 138 -88" stroke="#3a3621" strokeWidth={2.5} strokeDasharray="9 6" fill="none" />
    <Shape d="M-153 -122C-95 -146 95 -146 153 -122L151 -102C95 -124 -95 -124 -151 -102Z" p={PAL.leather} sw={3.5} dx={0} dy={5} hy={4} hx={0} />
    <circle cx={-147} cy={-113} r={8} fill="#b9913f" stroke="#443112" strokeWidth={3} /><circle cx={147} cy={-113} r={8} fill="#b9913f" stroke="#443112" strokeWidth={3} />
    {/* insignia genérica: granada en llamas */}
    <g transform="translate(0 -170)"><path d="M-14 -8C-24 -26 -8 -30 -10 -44C0 -36 2 -40 4 -50C12 -38 24 -28 14 -8Z" fill="#dcb65f" stroke="#443112" strokeWidth={3} /><circle r={15} cy={6} fill="#b9913f" stroke="#443112" strokeWidth={3} /><path d="M-8 1A11 11 0 0 1 2 -4" stroke="#f7e2a6" strokeWidth={3} fill="none" /></g>
    {/* gotas en la visera */}
    {range(5).map(i => { const c = ((t * .7 + i * .37) % 1), X = -112 + i * 56, Y = -46 - Math.abs(i - 2) ** 2 * 7; return <path key={i} d={`M${X} ${Y + (c > .8 ? (c - .8) * 260 : 0)}c-7 ${8 + clamp(c) * 6} -6 18 0 18c6 0 7 -10 0 -18Z`} fill="#dbe6e6" stroke="#6b7c80" strokeWidth={1.5} opacity={c > .8 ? (1 - c) * 4 : .85} />; })}
    </>}{hat}
  </g>;
};

const Pouch: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => <g>
  <Shape d={`M${x} ${y}h${w}v${h - 10}q0 10 -10 10h${-w + 20}q-10 0 -10 -10Z`} p={PAL.web} dx={12} sw={4} />
  <Shape d={`M${x - 2} ${y}h${w + 4}v${h * .44}L${x + w / 2} ${y + h * .6}L${x - 2} ${y + h * .44}Z`} p={PAL.web} dx={12} sw={3.5} /><circle cx={x + w / 2} cy={y + h * .46} r={5.5} fill="#b9913f" stroke="#443112" strokeWidth={2} />
</g>;

/** Soldado de frente, cuerpo entero (~3050 u de alto, ojos en y=0). */
export const Soldier: React.FC<SoldierProps> = (pr) => {
  const {t = 0, rifle = true, seed = 's'} = pr, br = Math.sin(t * 1.7) * 5;
  const fold = (d: string, w = 5) => <path d={d} stroke="#4a4630" strokeWidth={w} fill="none" strokeLinecap="round" opacity={.8} />;
  return <g>
    {rifle && <g transform="rotate(-7 -270 600)">
      <Shape d="M-292 1300L-296 -210H-250L-240 1300Z" p={PAL.wood} dx={14} />
      <Shape d="M-300 -254H-246V-196H-300Z" p={PAL.steel} dx={14} sw={4} /><path d="M-286 -254v-26h26v26" fill="#3f474c" stroke="#1d2225" strokeWidth={4} /><path d="M-303 40H-243M-302 20H-243" stroke="#3f474c" strokeWidth={12} />
    </g>}
    {/* piernas con vendas */}
    {[-1, 1].map(s => <g key={s}><Shape d={`M${s * 40} 1850L${s * 200} 1850C${s * 206} 2200 ${s * 186} 2500 ${s * 168} 2720L${s * 66} 2720C${s * 60} 2400 ${s * 40} 2200 ${s * 40} 1850Z`} p={PAL.puttee} dx={26}>
      {range(12).map(i => <path key={i} d={`M${s > 0 ? 20 : -220} ${2120 + i * 52}l200 34`} stroke="#3a3321" strokeWidth={6} />)}</Shape>
      <Shape d={`M${s * 50} 2690H${s * 180}C${s * 200} 2780 ${s * 230} 2830 ${s * 216} 2880H${s * 44}C${s * 34} 2820 ${s * 48} 2750 ${s * 50} 2690Z`} p={PAL.leather} /></g>)}
    <g transform={`translate(0 ${br})`}>
      {/* brazo derecho de la imagen: mano en el bolsillo */}
      <Shape d={sp([[250, 330], [345, 370], [400, 520], [430, 760], [446, 980], [400, 1190], [318, 1290], [240, 1270], [262, 1120], [300, 960], [270, 700]], true)} p={PAL.coat} dx={42} />
      {/* cuerpo del capote */}
      <Shape d="M-120 236C-230 270 -318 300 -342 380C-356 560 -306 800 -292 1010C-300 1300 -330 1650 -356 2010C-200 2050 200 2050 356 2010C336 1650 306 1300 296 1010C306 800 352 560 340 380C318 300 230 270 120 236Z" p={PAL.coat} dx={70} dy={0} hx={14}>
        <path d="M34 250C44 700 40 1200 50 2060" stroke="#2e2b1a" strokeWidth={5} fill="none" /><path d="M46 250C56 700 52 1200 62 2060" stroke="#a9a079" strokeWidth={3} opacity={.5} fill="none" />
        {fold('M-300 430C-260 470 -230 520 -220 580')}{fold('M-280 1060C-250 1200 -262 1400 -240 1600')}{fold('M-150 1040C-120 1200 -150 1500 -130 1900')}{fold('M180 1040C160 1200 190 1500 170 1900')}{fold('M290 420C240 480 226 540 214 600')}{fold('M-120 660C-90 700 -80 760 -84 820')}{fold('M130 640C110 700 116 760 100 830')}
        <path d="M-360 400C-300 520 -250 470 -214 600C-196 700 -150 560 -120 470L-110 240H-360ZM360 400C310 560 262 480 226 640C200 720 160 560 124 480L110 240H360Z" fill="#3f3c26" opacity={.34} />
        {range(150).map(i => <path key={'w' + i} d={`M${rnd(seed + 'wx' + i, -330, 330)} ${rnd(seed + 'wy' + i, 280, 1500)}l9 -4`} stroke={i % 2 ? '#4a4630' : '#98906a'} strokeWidth={2.6} opacity={.5} />)}
        <g fill="#4b3c26" opacity={.55}>{range(46).map(i => <ellipse key={i} cx={rnd(seed + 'mx' + i, -330, 330)} cy={rnd(seed + 'my' + i, 780, 2000)} rx={rnd(seed + 'mr' + i, 3, 22)} ry={rnd(seed + 'mq' + i, 3, 14)} />)}</g>
        <path d="M-400 1560C-300 1500 -240 1620 -150 1540C-60 1500 0 1620 90 1550C180 1500 260 1620 400 1540V2100H-400Z" fill="#4b3c26" opacity={.5} />
      </Shape>
      <Shape d="M196 1130L330 1150L322 1206L190 1186Z" p={PAL.coat} sw={4} dx={8} />
      {/* correaje 1908 */}
      <Shape d="M-206 268L-142 250C-128 500 -132 760 -138 1000H-206C-196 760 -204 500 -206 268Z" p={PAL.web} dx={14} sw={4} /><Shape d="M206 268L142 250C128 500 132 760 138 1000H206C196 760 204 500 206 268Z" p={PAL.web} dx={14} sw={4} />
      <Shape d="M-304 968C-150 1006 150 1006 306 968V1048C150 1088 -150 1088 -304 1048Z" p={PAL.web} dx={0} dy={14} sw={4.5} />
      <Shape d="M-52 990H52V1082H-52Z" p={PAL.brass} dx={12} sw={4.5} /><path d="M-30 1010H30V1062H-30Z" fill="#7b7350" stroke="#443112" strokeWidth={4} />
      {[0, 1, 2].map(i => <React.Fragment key={i}><Pouch x={-292 + i * 74} y={904 + i * 7} w={68} h={98} /><Pouch x={76 + i * 74} y={918 - i * 7} w={68} h={98} /></React.Fragment>)}
      {[0, 1].map(i => <React.Fragment key={i}><Pouch x={-256 + i * 74} y={808 + i * 6} w={68} h={96} /><Pouch x={112 + i * 74} y={814 - i * 6} w={68} h={96} /></React.Fragment>)}
      {[430, 590, 750, 900].map(y => <g key={y}><circle cx={-4} cy={y} r={19} fill="#b9913f" stroke="#443112" strokeWidth={4} /><path d={`M-14 ${y - 5}A12 12 0 0 1 2 ${y - 13}`} stroke="#f7e2a6" strokeWidth={4} fill="none" strokeLinecap="round" /></g>)}
      {/* bufanda */}
      <Shape d="M-140 176C-90 232 90 232 140 176C176 206 178 268 150 300C80 356 -80 356 -150 300C-178 268 -176 206 -140 176Z" p={PAL.wool} dx={40} dy={0}>
        {range(30).map(i => <path key={i} d={`M${-168 + i * 11.6} 180q${(i - 15) * -1.2} 80 ${(i - 15) * -2.4} 170`} stroke="#53575b" strokeWidth={3.2} fill="none" opacity={.7} />)}<path d="M-170 236C-90 296 90 296 170 236" stroke="#3f4347" strokeWidth={6} fill="none" /></Shape>
      {/* solapas */}
      <Shape d="M-134 214C-206 240 -246 280 -252 330C-190 380 -110 392 -34 398C-66 340 -120 300 -134 214Z" p={PAL.coat} dx={14} /><Shape d="M134 214C206 240 246 280 252 330C190 380 110 392 26 398C66 340 120 300 134 214Z" p={PAL.coat} dx={34} />
      {rifle && <><Shape d="M-318 318L-262 300C-240 420 -238 560 -252 700L-300 690C-296 560 -304 430 -318 318Z" p={PAL.web} dx={12} sw={4} />
        {/* brazo que sostiene la correa */}
        <Shape d={sp([[-262, 340], [-350, 372], [-404, 500], [-440, 720], [-446, 880], [-400, 950], [-320, 930], [-262, 800], [-204, 650], [-250, 596], [-318, 612], [-326, 520]], true)} p={PAL.coat} dx={30}>{fold('M-430 760C-390 780 -340 780 -316 740')}{fold('M-430 830C-390 850 -340 840 -300 800')}{fold('M-390 600C-360 640 -350 680 -354 720')}</Shape>
        <Shape d="M-322 316L-268 300C-244 380 -236 460 -236 560L-288 566C-290 470 -300 390 -322 316Z" p={PAL.web} dx={12} sw={4} />
        <Shape d="M-338 588C-300 560 -230 574 -190 622L-216 690C-256 640 -300 628 -346 650Z" p={PAL.coat} dx={14} sw={4.5} />
        <Fist /></>}
    </g>
    <g transform={`translate(${Math.sin(t * 34) * 1.6} ${br * .6})`}><Head {...pr} /></g>
  </g>;
};

/** Puño cerrado sobre la correa del fusil. */
export const Fist = () => { const sk = PAL.skin; return <g transform="translate(-268 536) rotate(-10)">
  <Shape d="M-66 62C-80 10 -78 -50 -50 -78C-10 -96 40 -86 60 -62C76 -20 72 40 54 74C20 92 -40 90 -66 62Z" p={sk} dx={22} sw={4.5} />
  {[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${i === 3 ? 6 : i === 0 ? 4 : 0} ${-70 + i * 35})`}>
    <Shape d="M-52 2C-54 -10 -40 -17 -20 -17H36C56 -17 66 -8 66 2C66 14 56 20 36 20H-22C-42 20 -52 14 -52 2Z" p={sk} dx={10} dy={9} hx={4} hy={5} sw={4} />
    <path d="M-20 -8C-15 0 -15 6 -20 13M-13 -8C-8 0 -8 6 -13 13" stroke="#7a4732" strokeWidth={2.6} fill="none" /><ellipse cx={-36} cy={1} rx={15} ry={12} fill="#c0594a" opacity={.38} /></g>)}
  <Shape d="M-60 -52C-58 -86 -30 -106 6 -104C34 -102 48 -88 42 -74C36 -62 10 -68 -8 -64C-26 -58 -30 -36 -44 -30C-56 -32 -60 -42 -60 -52Z" p={sk} dx={8} dy={10} hx={4} hy={5} sw={4} />
  <path d="M14 -99C32 -99 40 -88 34 -81C26 -76 14 -80 10 -84Z" fill="#e6c0a4" stroke="#7a4732" strokeWidth={2.6} /><path d="M-32 -84C-26 -80 -24 -74 -26 -68" stroke="#7a4732" strokeWidth={2.6} fill="none" />
</g>; };

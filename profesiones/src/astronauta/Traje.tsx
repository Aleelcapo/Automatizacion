import React from 'react';
import {C, P, PAL, Pal, Shape, clamp, ease, lerp, mix, range, rnd, sp, useUid} from '../kit';
import {Cabeza, Look, PersonaProps} from '../Persona';
import {tubo} from '../buzo/Buzo';

export const ASTRO: Look = {skin: PAL.skinA, hair: '#33211f', hairHi: '#8a6458', iris: '#5a6b52', pelo: 'corto', edad: 1, barba: .5, seed: 'ast'};
export const COLEGA: Look = {skin: PAL.skinB, hair: '#241616', hairHi: '#7d5148', iris: '#5b4128', pelo: 'corto', seed: 'col'};
export const TELA: Pal = {fill: '#d9cdca', shade: '#8d7b83', hi: '#fff6ee', line: '#33212b'};
const GRIS: Pal = {fill: '#9d8f97', shade: '#5f5059', hi: '#e8dfe0', line: '#2a1a23'}, FR: Pal = {fill: '#d8604f', shade: '#8f3a33', hi: '#ffb3a4', line: '#3a1512'}, FT: Pal = {fill: '#3f9d92', shade: '#256159', hi: '#a5f0e4', line: '#10302b'};
export const AGUA = {base: '#7fdcf0', borde: '#d8fbff'};

export const Guante: React.FC<{en: P; de: P; s: 1 | -1}> = ({en, de, s}) => { const r = Math.atan2(en[1] - de[1], en[0] - de[0]) * 57.3 - 90; return <g transform={`translate(${en}) rotate(${r}) scale(${s * 1.2} 1.2)`}>
  {([[-58, 146, -10, 104], [-20, 176, -4, 128], [20, 174, 4, 124], [57, 144, 10, 98]] as number[][]).map(([x, y, a, l], i) => <Shape key={i} d={`M${x - 21} ${y - l + 24}C${x - 23} ${y - 20} ${x - 18 + a * .5} ${y + 18} ${x + a * .5} ${y + 20}C${x + 20 + a * .5} ${y + 18} ${x + 23} ${y - 20} ${x + 21} ${y - l + 24}Z`} p={TELA} dx={9} sw={4.5}><path d={`M${x - 30} ${y - 14}h70v50h-70z`} fill="#8d7b83" opacity={.35} /></Shape>)}
  <Shape d="M-70 30C-116 44 -138 84 -124 116C-112 134 -90 126 -84 102L-58 82Z" p={TELA} dx={8} sw={4.5} />
  <Shape d="M-76 -14C-90 30 -90 66 -78 92C-40 110 40 110 78 92C90 66 90 30 76 -14Z" p={TELA} dx={18} sw={5}><path d="M-60 60C-20 78 20 78 62 60M-50 34C-20 44 20 44 50 34" stroke={TELA.line} strokeWidth={3.5} fill="none" opacity={.5} /></Shape>
  <Shape d="M-88 -52C-50 -36 50 -36 88 -52L84 -8C40 10 -40 10 -84 -8Z" p={GRIS} dx={16} sw={5} />
</g>; };

const pliegues = (p: P[], w: number[], c: string) => p.slice(0, -1).flatMap((a, i) => { const b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], m = Math.floor(l / 78); return range(m).map(j => { const u = (j + .6) / m, W = lerp(w[i], w[i + 1], u), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), k = j % 2 ? .95 : .5; return <path key={i + '.' + j} d={`M${x + n[0] * W} ${y + n[1] * W}Q${x + (b[0] - a[0]) / l * 20} ${y + (b[1] - a[1]) / l * 20} ${x + n[0] * W * (1 - k * 1.6)} ${y + n[1] * W * (1 - k * 1.6)}`} stroke={c} strokeWidth={4} fill="none" opacity={.5} strokeLinecap="round" />; }); });
export const Miembro: React.FC<{p: P[]; w: number[]; banda?: Pal; en?: number}> = ({p, w, banda, en = .5}) => { const u = en, a = p[0], b = p[1], q: P[] = [[lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(a[0], b[0], u + .2), lerp(a[1], b[1], u + .2)]]; return <Shape d={tubo(p, w)} p={TELA} dx={26} dy={4} sw={6}>
  {pliegues(p, w, TELA.line)}{banda && <path d={`M${q[0]}L${q[1]}`} stroke={banda.fill} strokeWidth={300} />}</Shape>; };

/** Agua pegada a la cara, vista de frente. a: 0 nada · .35 orejas · .7 ojos · 1 nariz. */
export const AguaCara: React.FC<{a: number; t: number}> = ({a, t}) => {
  const id = useUid(), w = (i: number, k = 7) => Math.sin(t * 2.1 + i * 1.7) * k; if (a <= .01) return null;
  const A = ease(a / .4), B = ease((a - .3) / .42), D = ease((a - .68) / .32), x = lerp(lerp(236, 112, A), 30, B), une = B > .62;
  // cuando los dos lados se tocan, el agua se junta en una sola masa
  const v = ease((B - .62) / .38), todo = (): string => { const arr: P[] = [[-196, 6], [-176, -92], [-138, -128], [-92, -122], [-48, -92], [-6, lerp(-24, -58, v)], [44, -84], [92, -112], [138, -132], [180, -80], [192, 8], [170, 92], [132, 124], [96, 112], [62, 82 + D * 40], [16, lerp(34, 74, v) + D * 62], [-34, 96 + D * 44], [-78, 96], [-114, 122], [-150, 134], [-182, 88]]; return sp(arr.map(([X, Y], i) => [X + w(i, 6), Y + w(i + 5, 8)] as P), true); };
  const lado = (s: 1 | -1) => sp([[s * 208, -30 + w(1)], [s * 198, -118 + w(2)], [s * lerp(176, 130, B), -110 + w(3)], [s * lerp(x + 30, 66, B), -84 + w(4)], [s * x, -26 + w(5, 4)], [s * (x + 8), 36 + w(6)], [s * lerp(x + 40, 90, B), 90 + w(7)], [s * 156, 120 + w(8)], [s * 200, 70 + w(9)]], true);
  return <g><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6fbff" stopOpacity=".62" /><stop offset=".45" stopColor={AGUA.base} stopOpacity=".40" /><stop offset="1" stopColor="#3aa5c4" stopOpacity=".62" /></linearGradient></defs>
    {(une ? [0] : [-1, 1]).map(q => { const s = (q || 1) as 1 | -1, d = une ? todo() : lado(s); return <g key={q}><path d={d} fill={`url(#${id})`} /><path d={d} fill="none" stroke={AGUA.borde} strokeWidth={5} opacity={.85} /><path d={d} fill="none" stroke="#1d5f73" strokeWidth={5} opacity={.4} transform="translate(5 7)" />
      {(une ? [-1, 1] : [s]).map(e => <path key={e} d={`M${e * 186} ${-52 + w(2)}Q${e * 184} ${-98 + w(2)} ${e * lerp(168, 118, B)} ${-92 + w(4)}`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={.75} />)}</g>; })}
    {([[-232, -150, 17], [214, 176, 21], [-196, 214, 13], [96, 176, 12], [-46, -176, 11], [226, -64, 13], [-118, 236, 9]] as number[][]).map(([x, y, r], i) => <g key={'g' + i} opacity={ease((a - .12 - i * .06) / .12)}><ellipse cx={x + w(i, 9)} cy={y + w(i + 2, 11)} rx={r + w(i, 1.5)} ry={r - w(i, 1.5)} fill={AGUA.base} fillOpacity={.6} stroke={AGUA.borde} strokeWidth={4} /><circle cx={x + w(i, 9) - r * .35} cy={y + w(i + 2, 11) - r * .35} r={r * .22} fill="#fff" /></g>)}
    {range(9).map(i => <circle key={i} cx={(i % 2 ? 1 : -1) * rnd('ac' + i, lerp(150, 30, B), 188) + w(i, 5)} cy={rnd('ad' + i, -80, 90) + w(i + 3, 6)} r={rnd('ae' + i, 4, 13)} fill="#eaffff" fillOpacity={.25} stroke="#fff" strokeWidth={2.5} opacity={.8 * A} />)}
  </g>;
};

export type AstroProps = PersonaProps & {agua?: number; banda?: 'coral' | 'teal'; brazoI?: P[]; brazoD?: P[]; piernas?: number; luz?: number; vaho?: number; gota?: [number, number, number]; vidrio?: number; casco?: boolean};
/** Casco con la cabeza adentro; origen en la línea de los ojos. */
export const Casco: React.FC<AstroProps> = ({agua = 0, luz = 1, vaho = 0, gota, vidrio = 0, casco = true, ...pr}) => { const id = useUid(), t = pr.t ?? 0;
  const gorro = <g transform={`rotate(${pr.tilt ?? 0} 0 220) translate(${(pr.giro ?? 0) * 8} 0)`}><Shape d="M-152 128C-210 60 -214 -120 -160 -200C-100 -276 100 -276 160 -200C214 -120 210 60 152 128C140 110 134 70 136 30C146 -60 130 -128 92 -150C40 -172 -40 -172 -92 -150C-130 -128 -146 -60 -136 30C-134 70 -140 110 -152 128Z" p={TELA} dx={26} sw={5}><path d="M-60 -290C-74 -230 -78 -200 -80 -150H80C78 -200 74 -230 60 -290Z" fill="#5a3d3c" /></Shape>
      {[-1, 1].map(s => <Shape key={s} d={`M${s * 142} -34C${s * 160} -58 ${s * 204} -50 ${s * 208} -10C${s * 210} 30 ${s * 196} 66 ${s * 168} 70C${s * 142} 66 ${s * 134} 0 ${s * 142} -34Z`} p={PAL.dark} dx={8} sw={4} />)}
      <path d="M-172 62C-166 140 -132 178 -80 176" stroke="#140b10" strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M-172 62C-166 140 -132 178 -80 176" stroke="#8a7382" strokeWidth={4} fill="none" /><circle cx={-78} cy={176} r={11} fill="#140b10" /></g>;
  if (!casco) return <g><Shape d="M-88 150H88V360H-88Z" p={pr.look.skin} dx={30}><path d="M-90 170C-40 262 50 262 90 170V270H-90Z" fill={pr.look.skin.shade} opacity={.85} /></Shape><Cabeza {...pr} />{gorro}<AguaCara a={agua} t={t} /></g>;
  return <g>
  <Shape d={sp([[0, -420], [-210, -376], [-352, -210], [-384, 0], [-346, 190], [-250, 306], [0, 340], [250, 306], [346, 190], [384, 0], [352, -210], [210, -376]], true)} p={TELA} dx={46} sw={7}><path d="M-420 -150C-300 -260 300 -260 420 -150" stroke={TELA.line} strokeWidth={4} fill="none" opacity={.4} /></Shape>
  {[-1, 1].map(s => <g key={s}><Shape d={`M${s * 318} -236L${s * 420} -214C${s * 440} -180 ${s * 440} -110 ${s * 424} -70L${s * 340} -84Z`} p={GRIS} dx={12} sw={5} /><circle cx={s * 398} cy={-146} r={24} fill="#fff3d0" stroke={GRIS.line} strokeWidth={5} /><circle cx={s * 398} cy={-146} r={70} fill="#ffe9b0" opacity={.22 * luz} /></g>)}
  <clipPath id={id}><path d={sp([[0, -330], [-190, -292], [-292, -140], [-306, 20], [-262, 176], [-150, 268], [0, 290], [150, 268], [262, 176], [306, 20], [292, -140], [190, -292]], true)} /></clipPath>
  <g clipPath={`url(#${id})`}><rect x={-400} y={-400} width={800} height={800} fill="#1c1118" /><ellipse cx={0} cy={-60} rx={300} ry={260} fill="#3d2935" />
    <Shape d="M-88 150H88V360H-88Z" p={pr.look.skin} dx={30}><path d="M-90 170C-40 262 50 262 90 170V270H-90Z" fill={pr.look.skin.shade} opacity={.85} /></Shape>
    <Cabeza {...pr} />
    {gorro}
    {gota && <g transform={`translate(${gota[0]} ${gota[1]}) scale(${gota[2] * (1 + Math.sin(t * 5) * .05)} ${gota[2] * (1 - Math.sin(t * 5) * .05)})`}><circle r={30} fill={AGUA.base} fillOpacity={.62} stroke={AGUA.borde} strokeWidth={5} /><circle cx={-10} cy={-11} r={7} fill="#fff" /><path d="M6 20Q20 14 21 0" stroke="#fff" strokeWidth={4} fill="none" opacity={.6} strokeLinecap="round" /></g>}
    <AguaCara a={agua} t={t} />
    {vaho > 0 && <ellipse cx={0} cy={190} rx={150} ry={80} fill="#eafcff" opacity={vaho * .3} style={{filter: 'blur(26px)'}} />}
    <path d="M-270 40C-290 -120 -210 -262 -70 -300L-20 -300C-150 -250 -230 -130 -226 40Z" fill="#fff" opacity={.13} /><path d="M236 150C274 90 284 -40 262 -120" stroke="#fff" strokeWidth={12} strokeLinecap="round" fill="none" opacity={.34} /><path d="M-150 260C-60 292 60 292 160 256" stroke="#ff9a72" strokeWidth={14} fill="none" opacity={.4} />
  </g>
  <path d={sp([[0, -330], [-190, -292], [-292, -140], [-306, 20], [-262, 176], [-150, 268], [0, 290], [150, 268], [262, 176], [306, 20], [292, -140], [190, -292]], true)} fill="none" stroke="#33212b" strokeWidth={9} /><path d={sp([[-190, -300], [-300, -140], [-316, 20], [-270, 184]])} fill="none" stroke="#fff6ee" strokeWidth={5} opacity={.7} />
  {/* visera dorada levantada */}
  <Shape d="M-300 -150C-262 -300 -130 -400 0 -402C130 -400 262 -300 300 -150C210 -250 110 -290 0 -292C-110 -290 -210 -250 -300 -150Z" p={PAL.gold} dx={20} dy={-12} sw={6}><path d="M-230 -240C-150 -330 -60 -356 40 -356" stroke="#fff6d8" strokeWidth={14} fill="none" opacity={.6} strokeLinecap="round" /></Shape>
  {vidrio > 0 && <g><path d={tubo([[640, 940], [470, 620], [lerp(420, 190, vidrio), lerp(420, 190, vidrio)]], [120, 104, 86])} fill={TELA.fill} stroke={TELA.line} strokeWidth={6} /><path d={tubo([[640, 940], [470, 620], [lerp(420, 190, vidrio), lerp(420, 190, vidrio)]].map(([x, y]) => [x + 40, y + 12] as P), [70, 60, 46])} fill={TELA.shade} opacity={.6} /><Guante en={[lerp(420, 176, vidrio), lerp(420, 176, vidrio)]} de={[470, 620]} s={1} /></g>}
</g>; };

const BI: P[] = [[-352, 520], [-470, 800], [-330, 1040]], BD: P[] = [[352, 520], [470, 800], [330, 1040]];
/** Astronauta entero, de frente. Los brazos son [hombro, codo, muñeca]. piernas 0..1 las recoge. */
export const Astronauta: React.FC<AstroProps> = pr => {
  const {t = 0, brazoI = BI, brazoD = BD, piernas = 0, banda = 'coral'} = pr, b = banda === 'coral' ? FR : FT, f = Math.sin(t * .8) * 14, cap = clamp(piernas);
  const pi = mix([[-150, 1090], [-196, 1500], [-178, 1900]], [[-150, 1090], [-270, 1400], [-190, 1740]], cap).map(([x, y], i) => [x - i * f * .6, y] as P), pd = mix([[150, 1090], [196, 1500], [178, 1900]], [[150, 1090], [300, 1380], [330, 1720]], cap).map(([x, y], i) => [x - i * f * .6, y] as P);
  const bota = (q: P, s: 1 | -1) => <g transform={`translate(${q}) rotate(${s * -6})`}><Shape d="M-104 -30C-112 40 -126 90 -122 130C-112 172 112 172 122 130C126 90 112 40 104 -30Z" p={GRIS} dx={24} sw={6}><path d="M-140 124H140V190H-140Z" fill="#4d3b46" /></Shape></g>;
  const ext = (a: P, q: P, l: number): P => { const h = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; return [q[0] + (q[0] - a[0]) / h * l, q[1] + (q[1] - a[1]) / h * l]; };
  const brazo = (p: P[], s: 1 | -1) => <g><Miembro p={[p[0], p[1], ext(p[0], p[1], 46)]} w={[128, 106, 78]} banda={b} en={.34} /><Miembro p={[ext(p[2], p[1], 40), p[1], p[2]]} w={[70, 104, 82]} /><Guante en={p[2]} de={p[1]} s={s} /></g>;
  return <g>
    <Shape d="M-330 330C-350 240 -300 190 -220 180H220C300 190 350 240 330 330L346 1010C300 1070 -300 1070 -346 1010Z" p={GRIS} dx={40} sw={7} />
    {bota(pi[2], -1)}{bota(pd[2], 1)}<Miembro p={pi} w={[170, 140, 112]} banda={b} en={.52} /><Miembro p={pd} w={[170, 140, 112]} banda={b} en={.52} />
    <Shape d="M-150 330C-290 340 -392 400 -404 520C-380 700 -330 860 -318 1010C-320 1120 -300 1180 -250 1200C-120 1230 -60 1180 0 1190C60 1180 120 1230 250 1200C300 1180 320 1120 318 1010C330 860 380 700 404 520C392 400 290 340 150 330Z" p={TELA} dx={70} sw={7}>
      <path d="M-330 1010C-150 1050 150 1050 330 1010M-322 1050C-150 1092 150 1092 322 1050" stroke={GRIS.line} strokeWidth={5} fill="none" opacity={.7} /><path d="M-280 620C-262 760 -250 860 -256 980M286 600C262 760 250 860 262 980M-190 420C-160 470 -200 540 -250 560" stroke={TELA.line} strokeWidth={5} fill="none" opacity={.45} />
    </Shape>
    {/* caja de controles */}
    <Shape d="M-176 610H176C190 616 196 630 194 650L180 880C176 896 164 902 150 902H-150C-164 902 -176 896 -180 880L-194 650C-196 630 -190 616 -176 610Z" p={GRIS} dx={20} sw={6}><rect x={-136} y={650} width={150} height={62} rx={8} fill="#0d1a17" stroke={GRIS.line} strokeWidth={5} /><text x={-61} y={694} textAnchor="middle" fontSize={40} fontWeight={700} fill={(pr.agua ?? 0) > .1 ? C.coral : C.teal} fontFamily='"Saira Semi Condensed"'>{(pr.agua ?? 0) > .1 ? 'ALERTA' : 'O₂ OK'}</text>
      {range(3).map(i => <g key={i}><circle cx={60 + i * 44} cy={682} r={16} fill={i ? '#5a4853' : '#d8604f'} stroke={GRIS.line} strokeWidth={4} /></g>)}{range(4).map(i => <rect key={i} x={-140 + i * 74} y={760} width={50} height={86} rx={8} fill="#6b5a65" stroke={GRIS.line} strokeWidth={4} />)}</Shape>
    <path d="M-170 830C-300 860 -340 700 -300 560M176 820C300 850 330 700 296 560" stroke="#2a1a23" strokeWidth={30} fill="none" /><path d="M-170 830C-300 860 -340 700 -300 560M176 820C300 850 330 700 296 560" stroke="#a5929c" strokeWidth={18} fill="none" />
    {brazo(brazoI, -1)}{brazo(brazoD, 1)}
    <Shape d="M-268 300C-290 330 -290 372 -262 396C-120 446 120 446 262 396C290 372 290 330 268 300Z" p={PAL.metal} dx={30} sw={6}><path d="M-280 350C-120 400 120 400 280 350" stroke="#2f2029" strokeWidth={6} fill="none" /></Shape>
    <Casco {...pr} />
  </g>; };

import React from 'react';
import {Glow, Label, P, fade, mixc, Svg, Tactical, ease, mix, range, rnd, sp, useUid, lerp, H, W} from './kit';

// Pie de perfil, dedos a la derecha. Orden: gemelo → talón → planta → dedo gordo → empeine → canilla
const NORMAL: P[] = [[262, 380], [246, 640], [268, 860], [282, 1000], [262, 1090], [226, 1180], [226, 1268], [276, 1322], [380, 1330], [500, 1304], [640, 1312], [770, 1334], [876, 1332], [930, 1300], [934, 1252], [890, 1216], [800, 1190], [700, 1138], [610, 1068], [548, 990], [518, 900], [520, 700], [540, 520], [548, 380]];
const SWOLLEN: P[] = [[258, 380], [240, 640], [254, 860], [258, 1000], [234, 1090], [198, 1180], [198, 1280], [264, 1345], [380, 1352], [500, 1342], [640, 1346], [770, 1356], [886, 1356], [958, 1318], [966, 1240], [918, 1184], [822, 1140], [724, 1084], [640, 1014], [578, 944], [544, 870], [534, 700], [546, 520], [552, 380]];
const BONE = {fill: '#c9c4a8', shade: '#8f8c78', line: '#4a493f'};
const Bone: React.FC<{p: P[]}> = ({p}) => { const d = sp(p, true), id = useUid(); return <g><clipPath id={id}><path d={d} /></clipPath><path d={d} fill={BONE.shade} /><path d={d} fill={BONE.fill} transform="translate(-9 -9)" clipPath={`url(#${id})`} /><path d={d} fill={BONE.shade} opacity={0} /><path d={d} fill="none" stroke={BONE.line} strokeWidth={4} /></g>; };
/** hueso largo entre dos puntos con extremos ensanchados */
const Long: React.FC<{a: P; b: P; w: number; e?: number}> = ({a, b, w, e = 1.5}) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n: P = [-dy / l, dx / l]; const q = (u: number, v: number): P => [a[0] + dx * u + n[0] * v, a[1] + dy * u + n[1] * v];
  return <Bone p={[q(0, -w * e * .7), q(.12, -w * e), q(.3, -w * .8), q(.7, -w * .8), q(.88, -w * e), q(1, -w * e * .7), q(1, w * e * .7), q(.88, w * e), q(.7, w * .8), q(.3, w * .8), q(.12, w * e), q(0, w * e * .7)]} />; };

const DORSAL: P[] = [[470, 300], [462, 600], [474, 880], [520, 1000], [600, 1082], [690, 1146], [790, 1202], [880, 1240]];
const PLANTAR: P[] = [[330, 300], [322, 620], [324, 900], [330, 1060], [350, 1180], [430, 1276], [560, 1286], [700, 1300], [860, 1312]];
const NERVE: P[] = [[400, 300], [388, 640], [372, 920], [368, 1080], [396, 1200], [470, 1258], [600, 1268], [740, 1284], [900, 1290]];
const along = (p: P[], u: number): P => { const s = Math.min(p.length - 1.0001, Math.max(0, u * (p.length - 1))), i = Math.floor(s), f = s - i; return [lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)]; };

export type CutProps = {t: number; swell?: number; cold?: number; press?: number; numb?: number; label?: React.ReactNode; over?: React.ReactNode; inside?: React.ReactNode; arrows?: boolean; cam?: string; scan?: number};
export const NORMAL_D = sp(NORMAL, true);
/** Bota y pie en corte. swell: hinchazón, cold: color frío, press: flujo cortado, numb: nervio apagado (0 a 1). */
export const FootCut: React.FC<CutProps> = ({t, swell = 0, cold = 1, press = swell, numb = .6, label, over, inside, arrows: showArrows = true, cam, scan}) => {
  const k = swell, foot = sp(mix(NORMAL, SWOLLEN, k), true), last = sp(NORMAL, true), u = useUid();
  const pulse = .5 + .5 * Math.sin(t * 4.2), z = 1 + t * .012, warm = (c: string, w: string) => mixc(w, c, cold), dead = (c: string, w: string) => mixc(w, c, press), nd = (c: string, w: string) => mixc(w, c, numb);
  const arrows: {p: P; a: number}[] = [{p: [596, 912], a: 145}, {p: [712, 1016], a: 130}, {p: [846, 1086], a: 112}, {p: [984, 1168], a: 140}, {p: [170, 1140], a: 5}, {p: [560, 1500], a: -90}, {p: [800, 1512], a: -90}];
  return <Svg>
    <Tactical t={t} seed="s9" />
    <defs>
      <linearGradient id="skin9" gradientUnits="userSpaceOnUse" x1="380" y1="700" x2="960" y2="1330"><stop offset="0" stopColor="#c08a70" /><stop offset=".42" stopColor={warm('#a98284', '#c78e70')} /><stop offset=".72" stopColor={warm('#8d85a8', '#c98f72')} /><stop offset="1" stopColor={warm('#6f7bb0', '#c48770')} /></linearGradient>
      <linearGradient id="skin9s" gradientUnits="userSpaceOnUse" x1="380" y1="700" x2="960" y2="1330"><stop offset="0" stopColor="#8f5f4c" /><stop offset=".45" stopColor={warm('#7b5a66', '#96634c')} /><stop offset="1" stopColor={warm('#4a5488', '#96604c')} /></linearGradient>
      <linearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1"><stop offset=".17" stopColor="#fff" stopOpacity="0" /><stop offset=".29" stopColor="#fff" /></linearGradient>
      <mask id="mT"><rect width={W} height={H} fill="url(#fadeT)" /></mask>
      <linearGradient id="art" gradientUnits="userSpaceOnUse" x1="400" y1="850" x2="900" y2="1290"><stop offset="0" stopColor="#ff4b45" /><stop offset=".55" stopColor={dead('#b8323f', '#f0443f')} /><stop offset="1" stopColor={dead('#5b3050', '#d63a3c')} /></linearGradient>
      <linearGradient id="ner" gradientUnits="userSpaceOnUse" x1="380" y1="850" x2="900" y2="1290"><stop offset="0" stopColor={nd('#a87a34', '#ffc04d')} /><stop offset=".5" stopColor={nd('#6b5540', '#ffc04d')} /><stop offset="1" stopColor={nd('#3f3b42', '#ffc04d')} /></linearGradient>
      <clipPath id={u + 'f'}><path d={foot} /></clipPath>
      <clipPath id={u + 'b'}><path d="M0 770C200 748 600 748 1080 770V1920H0Z" /></clipPath>
      <clipPath id={u + 'p'}><path d="M0 0H1080V790H0Z" /></clipPath>
      <clipPath id={u + 'w'}><path d="M0 0H1080V1392H0Z" /></clipPath>
    </defs>
    <g transform={`translate(540 1080) scale(${z}) translate(-560 -1060) ${cam ?? ''}`}>
      {scan !== undefined && <clipPath id="scanL"><path d={`M-400 -400H${scan}V2200H-400Z`} /></clipPath>}
      <g clipPath={scan === undefined ? undefined : 'url(#scanL)'}><g mask="url(#mT)">
        {/* venda de lana sobre la caña */}
        <g clipPath={`url(#${u}p)`} strokeLinejoin="round">
          <path d={last} stroke="#8d8055" strokeWidth={104} fill="none" /><path d={last} stroke="#4f4931" strokeWidth={96} fill="none" />
          <mask id={u + 'v'}><path d={last} stroke="#fff" strokeWidth={96} fill="none" /></mask>{range(9).map(i => <g key={i} mask={`url(#${u}v)`}><path d={`M160 ${330 + i * 62}C300 ${372 + i * 62} 480 ${372 + i * 62} 640 ${318 + i * 62}`} stroke="#8d8055" strokeWidth={3.5} fill="none" /></g>)}
        </g>
        {/* bota: corte del cuero */}
        <g clipPath={`url(#${u}b)`}><g clipPath={`url(#${u}w)`} strokeLinejoin="round" fill="none">
          <path d={last} stroke="#ffae57" strokeWidth={136} opacity={.12} /><path d={last} stroke="#e0954a" strokeWidth={121} /><path d={last} stroke="#3b2618" strokeWidth={114} /><path d={last} stroke="#6b4629" strokeWidth={98} /><path d={last} stroke="#4b301d" strokeWidth={78} />
          <path d={last} stroke="#a57143" strokeWidth={106} strokeDasharray="3 15" opacity={.5} />
        </g></g>
        {/* media empapada */}
        <g strokeLinejoin="round" fill="none" clipPath={`url(#${u}w)`}><path d={last} stroke="#86a2ad" strokeWidth={62} /><path d={last} stroke="#3e5661" strokeWidth={56} /><path d={last} stroke="#6f909c" strokeWidth={52} strokeDasharray="5 9" opacity={.75} /></g>
        {/* pie */}
        <path d={foot} fill="url(#skin9s)" />
        <g clipPath={`url(#${u}f)`}>
          <path d={foot} fill="url(#skin9)" transform="translate(-14 -26)" />
          <path d={foot} fill="none" stroke="#f0cdbd" strokeWidth={4} opacity={.55} transform="translate(12 10)" />
          <g opacity={.72}>
            <Long a={[430, 300]} b={[420, 1000]} w={40} e={1.35} /><Long a={[338, 300]} b={[338, 1020]} w={15} e={1.7} />
            <Bone p={[[372, 1040], [420, 1022], [486, 1034], [530, 1084], [518, 1126], [452, 1134], [388, 1122], [362, 1080]]} />
            <Bone p={[[262, 1190], [288, 1142], [350, 1124], [420, 1144], [500, 1150], [512, 1200], [440, 1222], [370, 1250], [300, 1284], [262, 1254]]} />
            <Bone p={[[544, 1096], [582, 1108], [588, 1160], [562, 1200], [530, 1190], [528, 1130]]} /><Bone p={[[602, 1122], [648, 1146], [648, 1206], [612, 1222], [584, 1204], [594, 1160]]} />
            <Long a={[664, 1186]} b={[784, 1252]} w={19} e={1.35} /><Long a={[800, 1258]} b={[862, 1280]} w={16} e={1.25} /><Long a={[876, 1284]} b={[916, 1290]} w={12} e={1.2} />
          </g>
          {/* edema */}
          {range(34).map(i => { const X = rnd('e' + i, 560, 950), Y = rnd('f' + i, 1040, 1350); return <circle key={i} cx={X} cy={Y + Math.sin(t * 2 + i) * 5} r={rnd('g' + i, 4, 13) * k} fill="#a9c4ee" stroke="#dbe8ff" strokeWidth={1.5} opacity={.3} />; })}
          {/* vasos y nervio */}
          {[DORSAL, PLANTAR].map((p, i) => <g key={i} fill="none" stroke="url(#art)" strokeLinecap="round"><path d={sp(p)} strokeWidth={34} opacity={.2} /><path d={sp(p)} strokeWidth={15} stroke="#3c0f1a" /><path d={sp(p)} strokeWidth={10} /></g>)}
          {([[[560, 1044], [600, 1160], [640, 1230]], [[690, 1146], [760, 1230], [830, 1262]], [[790, 1202], [850, 1212], [910, 1222]], [[350, 1180], [300, 1230], [270, 1280]], [[700, 1300], [760, 1322], [830, 1330]], [[474, 880], [420, 960], [380, 1010]], [[322, 700], [380, 760], [420, 840]]] as P[][]).map((p, i) => <path key={i} d={sp(p)} fill="none" stroke="url(#art)" strokeWidth={5} strokeLinecap="round" />)}
          <g fill="none" stroke="url(#ner)" strokeLinecap="round"><path d={sp(NERVE)} strokeWidth={26} opacity={.18} /><path d={sp(NERVE)} strokeWidth={7} />{([[[600, 1268], [680, 1236], [760, 1216]], [[740, 1284], [820, 1300], [890, 1322]], [[396, 1200], [340, 1260], [290, 1300]]] as P[][]).map((p, i) => <path key={i} d={sp(p)} strokeWidth={4} />)}</g>
          {[DORSAL, PLANTAR].flatMap((p, j) => range(22).map(i => { const f = (i / 22 + t * .1) % 1, e = f * lerp(1, .74, press), [x, y] = along(p, e); return <circle key={j + '-' + i} cx={x} cy={y} r={6.5} fill="#ff8d80" stroke="#7d1522" strokeWidth={2} opacity={e > .6 ? 1 - (e - .6) * 4 * press : 1} />; }))}
          {range(5).map(i => { const e = ((i / 5 + t * .18) % 1) * lerp(1, .3, numb), [x, y] = along(NERVE, e); return <g key={i} opacity={(1 - e * lerp(.2, 3, numb)) * (1 - numb * .5)}><circle cx={x} cy={y} r={20} fill="#ffc04d" opacity={.25} /><circle cx={x} cy={y} r={8} fill="#fff0c4" /></g>; })}
        </g>
        {inside && <g clipPath={`url(#${u}f)`}>{inside}</g>}
        <Glow d={foot} c="#d9a7b4" w={3.5} />
      </g>
      {/* suela, vira, taco y tachuelas */}
      <path d="M176 1386C300 1398 420 1392 520 1384C640 1384 800 1400 976 1392C996 1396 996 1418 978 1424C800 1436 640 1420 520 1420C420 1424 300 1430 178 1424C160 1416 160 1394 176 1386Z" fill="#6b4629" stroke="#e0954a" strokeWidth={4} />
      <path d="M186 1426C300 1432 420 1426 520 1422C640 1422 800 1438 960 1428C966 1442 956 1454 936 1456C800 1464 640 1450 440 1452H190C180 1446 180 1434 186 1426Z" fill="#4b301d" stroke="#e0954a" strokeWidth={4} /><path d="M190 1454H436V1506H194Z" fill="#5b3b25" stroke="#e0954a" strokeWidth={4} /><path d="M196 1480H434" stroke="#2b1a10" strokeWidth={4} />
      {range(11).map(i => <path key={i} d={`M${476 + i * 43} ${1455 + Math.sin(i * .5) * 4}h22v8q-11 10 -22 0Z`} fill="#8d989d" stroke="#cfd9dd" strokeWidth={2} />)}<path d="M194 1506H436V1520H196Z" fill="#7a858a" stroke="#cfd9dd" strokeWidth={2.5} />
      {range(28).map(i => <path key={i} d={`M${200 + i * 27} 1406h13`} stroke="#d9b07a" strokeWidth={4} opacity={.75} />)}
      {/* costura de la bota */}
      {/* zona de peligro */}
      <Glow d={sp([[548, 990], [610, 1068], [700, 1138], [800, 1190], [890, 1216], [934, 1252], [930, 1300]].map(([x, y]) => [x + 22, y - 24] as P))} c="#ff4038" w={5} o={k * (.55 + .45 * pulse)} />
      {showArrows && arrows.map(({p, a}, i) => { const push = (1 - pulse) * 16; return <g key={i} transform={`translate(${p[0]} ${p[1]}) rotate(${a}) translate(${-push} 0)`} opacity={ease((k - .55) * 5 - i * .15)}>
        <path d="M-62 -9H-6V-26L36 0L-6 26V9H-62Z" fill="#ff4038" opacity={.22} stroke="#ff4038" strokeWidth={20} strokeLinejoin="round" strokeOpacity={.25} /><path d="M-62 -9H-6V-26L36 0L-6 26V9H-62Z" fill="#ff5a4c" stroke="#ffd0c6" strokeWidth={2.5} strokeLinejoin="round" /></g>; })}
      </g>{over}
    </g>
    {label}
  </Svg>;
};
/** "Pero el pie se hincha y la bota no cede. Aprieta, y frena la sangre." */
export const S09: React.FC<{t: number}> = ({t}) => <FootCut t={t} swell={ease((t - .35) / 2)} cold={ease((t + .5) / 3)} press={ease((t - 2.2) / 1.4)} numb={.85} arrows={t > 1.2}
  label={<Label x={800} y={560} t="PRESIÓN" c="#ff6a5c" o={fade(t, 2.2, 9, .25)} to={[800, 1140]} />} />;

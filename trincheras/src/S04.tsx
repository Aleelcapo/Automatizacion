import React from 'react';
import {Glow, fade, H, Label, P, PAL, Pal, Rain, Shape, Svg, Tactical, W, ease, lerp, range, rnd, sp} from './kit';

const dim = (p: Pal): Pal => p;
const CY = '#5fd4e6';
/** Soldado de perfil mirando a la izquierda. Pies en (0,0), ~800 de alto. */
export const SideSoldier: React.FC<{t: number}> = ({t}) => {
  const sh = Math.sin(t * 34) * 1.2, br = Math.sin(t * 1.7) * 2;
  const leg = (x: number, p = PAL.puttee) => <g transform={`translate(${x} 0)`}>
    <Shape d="M-34 -330C-40 -260 -34 -220 -30 -190C-34 -140 -26 -90 -22 -52H22C32 -100 40 -150 34 -200C38 -240 44 -290 44 -330Z" p={p} dx={14} sw={3.5}>{range(9).map(i => <path key={i} d={`M-44 ${-196 + i * 18}l90 14`} stroke="#3a3321" strokeWidth={3} />)}<path d="M-50 -340H60V-206H-50Z" fill="#716a49" /><path d="M-30 -210C-10 -200 20 -200 40 -212" stroke="#3a3321" strokeWidth={4} fill="none" /></Shape>
    <Shape d="M-24 -66H24C28 -40 34 -20 32 0H-88C-96 -18 -84 -32 -58 -38C-40 -44 -28 -52 -24 -66Z" p={PAL.leather} dx={6} dy={8} sw={3.5} hx={4} hy={4} /><path d="M-90 -3H34" stroke="#1f130b" strokeWidth={8} /></g>;
  return <g>
    {leg(26, {...PAL.puttee, fill: '#5b5438'})}{leg(-14)}
    <g transform={`translate(${sh} ${br})`}>
      {/* mochila */}
      <Shape d="M64 -650C108 -652 122 -630 122 -600L120 -480C118 -462 100 -458 72 -460Z" p={PAL.web} dx={12} sw={3.5}><path d="M88 -660V-450M64 -560H130" stroke="#5c5538" strokeWidth={5} /></Shape>
      <Shape d={sp([[-32, -676], [-62, -640], [-72, -570], [-64, -480], [-68, -400], [-84, -300], [-92, -236], [-20, -226], [60, -228], [92, -240], [84, -330], [70, -430], [84, -540], [78, -620], [46, -676], [10, -690]], true)} p={PAL.coat} dx={26} sw={4}>
        <path d="M-20 -440C-30 -380 -26 -300 -36 -230M30 -440C36 -380 28 -300 40 -230" stroke="#4a4630" strokeWidth={4} fill="none" /><path d="M-100 -286C-60 -310 -30 -270 10 -296C50 -310 70 -276 110 -296V-210H-100Z" fill="#4b3c26" opacity={.6} /></Shape>
      <path d="M-68 -456C-20 -442 40 -442 74 -456L74 -434C40 -420 -20 -420 -68 -434Z" fill="#a39a70" stroke="#423d27" strokeWidth={3} />
      <path d="M-22 -684C6 -600 10 -520 0 -444" stroke="#a39a70" strokeWidth={14} fill="none" /><path d="M-29 -684C-1 -600 3 -520 -7 -444M-15 -684C13 -600 17 -520 7 -444" stroke="#423d27" strokeWidth={2.5} fill="none" />
      {[-66, -36].map(x => <Shape key={x} d={`M${x} -490h26v40h-26Z`} p={PAL.web} dx={5} sw={2.5} hx={3} hy={3} hw={2} />)}
      <Shape d="M34 -440C62 -444 78 -420 74 -388C68 -362 40 -360 28 -384C22 -410 24 -434 34 -440Z" p={{...PAL.puttee, fill: '#6d6a4a'}} dx={8} sw={3} />
      {/* cabeza de perfil */}
      <g transform={`translate(-14 -738) rotate(${-7 + Math.sin(t * .9) * 1.5})`}>
        <Shape d="M-14 34C-10 62 -16 76 -24 84L44 84C40 62 42 40 44 20Z" p={PAL.skin} dx={16} sw={3} />
        <Shape d="M-44 -38C-50 -26 -50 -16 -48 -8C-54 2 -64 12 -64 18C-62 23 -54 22 -51 24C-54 29 -53 32 -56 35C-54 39 -54 42 -50 44C-53 52 -48 62 -34 62C-16 60 4 50 16 38L50 24C62 -4 58 -40 40 -50Z" p={PAL.skin} dx={18} dy={-2} hx={5} hy={3} hw={2} sw={3}><path d="M-50 40C-40 44 -10 40 10 20V70H-60Z" fill="#6f4a38" opacity={.35} /><path d="M-60 -50H60V-24C20 -30 -20 -28 -60 -20Z" fill="#6e4230" opacity={.5} /><ellipse cx={-28} cy={16} rx={15} ry={9} fill="#c0594a" opacity={.4} /></Shape>
        <path d="M-41 -8C-35 -13 -28 -12 -24 -7C-30 -3 -37 -3 -41 -8Z" fill="#e8dfd0" /><circle cx={-36} cy={-8} r={3.6} fill="#1e2b31" /><path d="M-43 -9C-36 -14 -28 -13 -23 -7" stroke="#3a2015" strokeWidth={2.6} fill="none" /><path d="M-47 -20C-38 -26 -28 -24 -21 -19" stroke="#3b281a" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        <path d="M-55 26C-46 22 -34 26 -30 36C-38 36 -48 34 -55 35Z" fill="#5b3b22" /><path d="M-54 37C-46 40 -42 40 -36 38" stroke="#4a2219" strokeWidth={2.4} fill="none" /><path d="M-55 20C-52 14 -47 16 -47 21" stroke="#6d3d2a" strokeWidth={2.4} fill="none" />
        <path d="M22 -30C34 -34 46 -30 54 -20C58 4 52 24 44 34C36 30 34 24 34 14L22 12C16 0 18 -16 22 -30Z" fill="#3b281a" /><Shape d="M8 -14C16 -24 30 -20 28 -4C26 10 20 20 12 20C6 12 4 -2 8 -14Z" p={PAL.skin} dx={5} sw={2.8} hx={3} hy={3} hw={2} />
        <Shape d="M-48 -42C-50 -56 -52 -60 -58 -66C-66 -78 -54 -94 -20 -102C24 -110 66 -96 76 -76C78 -64 66 -56 58 -50L58 -28C24 -36 -14 -36 -48 -42Z" p={PAL.cap} dx={22} dy={0} sw={3.2} hx={5} hy={5} hw={2}><path d="M-60 -64C-20 -52 30 -56 70 -58" stroke="#4b462d" strokeWidth={3} fill="none" /></Shape>
        <Shape d="M-46 -44C-62 -42 -78 -32 -84 -22C-70 -26 -50 -28 -38 -30Z" p={PAL.cap} dx={4} sw={3} hw={2} hx={3} hy={3} />
      </g>
      <Shape d="M-46 -676C-20 -662 20 -660 46 -682C56 -668 54 -650 44 -642C10 -630 -30 -634 -52 -650C-54 -660 -52 -670 -46 -676Z" p={PAL.wool} dx={14} sw={3}>{range(14).map(i => <path key={i} d={`M${-50 + i * 8} -690v60`} stroke="#53575b" strokeWidth={2} />)}</Shape>
      {/* brazo: manos juntas frente a la boca */}
      <Shape d={sp([[14, -640], [44, -616], [40, -550], [6, -506], [-40, -512], [-92, -588], [-112, -650], [-84, -664], [-58, -620], [-24, -576], [-18, -620]], true)} p={PAL.coat} dx={12} dy={10} sw={4}><path d="M-10 -530C6 -546 16 -560 20 -580M-30 -540C-14 -552 -6 -560 0 -576" stroke="#4a4630" strokeWidth={3.5} fill="none" /></Shape>
      <Shape d="M-118 -648C-128 -672 -124 -702 -106 -712C-92 -718 -80 -708 -78 -694C-72 -680 -78 -660 -84 -650Z" p={PAL.skin} dx={8} sw={3} hx={3} hy={3} hw={2} />{range(4).map(i => <Shape key={i} d={`M-124 ${-700 + i * 14}c0 -9 8 -12 16 -11l14 2c8 2 8 14 0 15l-18 2c-8 0 -12 -2 -12 -8Z`} p={PAL.skin} dx={3} dy={4} sw={2.6} hx={2} hy={2} hw={1.6} />)}<Shape d="M-84 -654C-94 -668 -104 -690 -100 -712C-92 -718 -86 -710 -86 -698C-78 -688 -74 -668 -78 -656Z" p={PAL.skin} dx={4} dy={3} sw={2.6} hx={2} hy={3} hw={1.6} />
    </g>
  </g>;
};

const Bag: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
  <Shape d="M-60 4C-66 -18 -50 -28 -20 -28C10 -31 40 -30 54 -24C68 -16 66 16 54 24C24 31 -30 31 -52 25C-60 20 -60 12 -60 4Z" p={PAL.bag} dx={8} dy={11} sw={3.5} hx={5} hy={5} hw={2}>{range(8).map(k => <path key={k} d={`M${-52 + k * 15} -32q5 32 -1 64`} stroke="#6f6649" strokeWidth={2} fill="none" />)}</Shape></g>;

const FLOOR = 1500, XL = 392, XR = 818;
export const S04: React.FC<{t: number; rise?: number}> = ({t, rise}) => {
  const push = ease((t - 3.85) / 1.4); const r = rise ?? ease((t - 2.85) / 1.2), z = 1 + t * .012 + push * .55, lvl = lerp(FLOOR - 26, FLOOR - 176, r), wob = (x: number) => Math.sin(x * .03 + t * 2.2) * 3.5;
  const surf: P[] = [[-60, 742], [40, 730], [120, 748], [190, 730], [250, 690], [310, 640], [366, 624], [398, 650]];
  const right: P[] = [[812, 640], [850, 606], [920, 610], [980, 660], [1040, 690], [1140, 684]];
  const wallL: P[] = [[398, 650], [404, 900], [396, 1180]], step = `L402 1240L506 1246L510 ${FLOOR}`;
  const ground = `${sp(surf)}L404 900L398 1240L506 1246L510 ${FLOOR}L800 ${FLOOR + 6}L812 1200L806 900L812 640${sp(right).replace(/^M[^C]*/, '')}V2000H-60Z`;
  const strata = [{y: 860, c: '#3b2c1c'}, {y: 1070, c: '#33291f'}, {y: 1290, c: '#28282a'}, {y: 1640, c: '#1d242c'}];
  const table = 1330, temp = lerp(19, 4, ease((t - .25) / 1.5));
  const ty = (v: number) => 1150 - v * 13.5;
  return <Svg>
    <Tactical t={t} seed="s4" />
    <defs><clipPath id="gr4"><path d={ground} /></clipPath><linearGradient id="w4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5f9fb8" stopOpacity=".6" /><stop offset="1" stopColor="#4c5a50" stopOpacity=".62" /></linearGradient>
      <linearGradient id="skyfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d7a8c" stopOpacity="0" /><stop offset="1" stopColor="#5d7a8c" stopOpacity=".2" /></linearGradient></defs>
    <g transform={`translate(${lerp(600, 560, push)} ${lerp(1120, 1080, push)}) scale(${z}) translate(${lerp(-600, -620, push)} ${lerp(-1120, -1330, push)})`}>
      <rect x={-60} y={250} width={W + 120} height={520} fill="url(#skyfog)" />
      <Rain t={t} n={60} seed="s4" o={.42} len={70} c="#8fc3e0" bottom={760} />
      {/* alambrada */}
      {[60, 150, 226].map((x, i) => <path key={x} d={`M${x} ${760 - i * 22}L${x + 8} ${620 - i * 18}`} stroke="#8c7a55" strokeWidth={9} strokeLinecap="round" />)}
      {[0, 1, 2].map(k => <path key={k} d={sp(range(9).map(i => [-40 + i * 35, 640 + k * 34 - i * 5 + (i % 2 ? 9 : -9)] as P))} stroke="#a9b4b8" strokeWidth={3} fill="none" />)}
      {range(18).map(i => <path key={i} d={`M${-30 + i * 16} ${640 + (i % 3) * 34 - i * 2.4 - 7}l9 13m0 -13l-9 13`} stroke="#a9b4b8" strokeWidth={2.4} />)}
      {/* pared del fondo de la trinchera */}
      <path d={`M398 650L812 640L806 900L812 1200L800 ${FLOOR + 6}H510L506 1246L398 1240L404 900Z`} fill="#1c1a18" />
      {range(15).map(i => <path key={i} d={`M400 ${690 + i * 56}H812`} stroke="#3a2f22" strokeWidth={4} />)}{range(5).map(i => <path key={i} d={`M${440 + i * 86} 650V${FLOOR}`} stroke="#33291d" strokeWidth={16} />)}
      {/* terreno */}
      <path d={ground} fill="#4a3823" />
      <g clipPath="url(#gr4)">
        {strata.map((s, i) => <g key={i}><path d={sp(range(9).map(k => [-60 + k * 150, s.y + rnd('st' + i + k, -26, 26)] as P)) + 'V2000H-60Z'} fill={s.c} /><path d={sp(range(9).map(k => [-60 + k * 150, s.y + rnd('st' + i + k, -26, 26)] as P))} stroke="#8a6d46" strokeWidth={3} fill="none" opacity={.4} /></g>)}
        {range(130).map(i => { const y = rnd('py' + i, 760, 1900), x = rnd('px' + i, -40, 1120), a = rnd('pr' + i, 4, 17); return <path key={i} d={`M${x - a} ${y}q${a * .3} ${-a} ${a} ${-a * .8}t${a} ${a * .7}q${-a * .4} ${a} ${-a * 1.1} ${a * .7}Z`} fill={i % 3 ? '#66543c' : '#7d7868'} opacity={y > table ? .28 : .5} />; })}
        {range(40).map(i => { const x = rnd('gx' + i, -40, 1100); return <path key={i} d={`M${x} ${rnd('gy' + i, 640, 800)}q${rnd('gq' + i, -20, 20)} 40 ${rnd('ge' + i, -14, 14)} ${rnd('gl' + i, 50, 110)}`} stroke="#86683f" strokeWidth={2.4} fill="none" opacity={.55} />; })}
        {/* suelo saturado */}
        <path d={`M-60 ${table}${range(12).map(i => `q50 ${i % 2 ? 9 : -9} 100 0`).join('')}V2000H-60Z`} fill="#2f6c8c" opacity={.3} />
        {range(90).map(i => <path key={i} d={`M${rnd('dx' + i, -40, 1120)} ${table + 26 + ((rnd('dy' + i, 0, 560) - t * 16) % 560 + 560) % 560}c-6 9 -5 15 0 15c5 0 6 -6 0 -15Z`} fill="#6db6d8" opacity={.45} />)}
        <path d={ground} stroke="#c69a5c" strokeWidth={26} fill="none" opacity={.16} />
      </g>
      <Glow d={ground} c="#d09a52" w={4} />
      <Glow d={`M-60 ${table}H396M826 ${table}H1140`} c="#64b9e6" w={3} dash="22 16" />
      {/* filtraciones */}
      {([[-1, 1370], [-1, 1440], [1, 1360], [1, 1430]] as P[]).map(([s, y], i) => { const o = ((t * .9 + i * .25) % 1), x = s < 0 ? 400 + o * 80 : 920 - o * 80; return <path key={i} d={`M${x} ${y}h${-s * 56}m${s * 18} -14l${-s * 18} 14l${s * 18} 14`} stroke="#7fd0f2" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.sin(o * 3.14)} />; })}
      {/* sacos y revestimiento */}
      {range(3).map(i => <Bag key={'a' + i} x={252 + i * 66} y={654 - i * 20} r={-16 + i * 7} />)}{range(3).map(i => <Bag key={'b' + i} x={270 + i * 58} y={604 - i * 10} r={-9 + i * 6} />)}<Bag x={334} y={550} r={-2} /><Bag x={860} y={594} r={3} /><Bag x={948} y={612} r={16} /><Bag x={894} y={546} r={5} />
      <Shape d="M392 640H416L414 1240H394Z" p={PAL.wood} dx={7} sw={3} /><Shape d="M796 632H822L820 1500H798Z" p={PAL.wood} dx={8} sw={3} /><Shape d="M396 1230H514V1254H396Z" p={PAL.wood} dx={0} dy={8} sw={3} /><Shape d={`M500 1254H520V${FLOOR}H502Z`} p={PAL.wood} dx={6} sw={3} />
      {/* fusil apoyado */}
      <g transform="translate(470 1232) rotate(-5)"><Shape d="M-16 0L-12 -120C-10 -150 -8 -160 -8 -180V-440H8V-180C12 -150 16 -120 18 0Z" p={PAL.wood} dx={8} sw={3} hx={4} /><path d="M0 -440V-468M-10 -200H12" stroke="#99a4a9" strokeWidth={7} /><path d="M8 -166l20 12" stroke="#5d666b" strokeWidth={7} strokeLinecap="round" /></g>
      {/* soldado */}
      <g transform={`translate(664 ${FLOOR - 8})`} style={{filter: `drop-shadow(0 0 3px ${CY}) drop-shadow(0 0 9px ${CY}88)`}}><SideSoldier t={t} /></g>
      {range(5).map(i => { const c = (t * .5 + i / 5) % 1; return <circle key={i} cx={530 - c * 74} cy={796 - c * 20} r={8 + c * 26} fill="#cfe2ea" opacity={Math.sin(c * 3.14) * .13} />; })}
      {/* agua y barro */}
      <path d={`${sp(range(9).map(i => { const x = 512 + i * 36; return [Math.min(x, 802), lvl + wob(x)] as P; }))}L802 ${FLOOR + 6}H510Z`} fill="url(#w4)" />
      <path d={`${sp(range(9).map(i => [510 + i * 36.5, FLOOR - 34 + Math.sin(i * 1.7) * 7] as P))}V${FLOOR + 6}H510Z`} fill="#3b2c1c" opacity={.55} />
      <Glow d={sp(range(9).map(i => { const x = 516 + i * 35; return [x, lvl + wob(x)] as P; }))} c="#a5e2f7" w={4} />
      {range(7).map(i => { const c = (t * 1.2 + i * .31) % 1, x = rnd('rp' + i, 540, 780); return <ellipse key={i} cx={x} cy={lvl + 12 + (i % 3) * 8} rx={5 + c * 24} ry={2 + c * 5} fill="none" stroke="#c8effb" strokeWidth={2} opacity={1 - c} />; })}
      {/* zona de los pies: peligro */}
      <g opacity={r}><circle cx={642} cy={FLOOR - 48} r={128 + Math.sin(t * 4) * 5} fill="#ff4038" opacity={.1} /><circle cx={642} cy={FLOOR - 48} r={128 + Math.sin(t * 4) * 5} fill="none" stroke="#ff5a4c" strokeWidth={4} /><path d={`M642 ${FLOOR - 194}v32M642 ${FLOOR + 66}v32M496 ${FLOOR - 48}h32M756 ${FLOOR - 48}h32`} stroke="#ff5a4c" strokeWidth={5} strokeLinecap="round" /></g>
      {/* termómetro */}
      <g>
        <path d={`M916 ${ty(25)}V1172`} stroke="#04070d" strokeWidth={66} strokeLinecap="round" opacity={.72} /><circle cx={916} cy={1190} r={52} fill="#04070d" opacity={.72} />
        <Glow d={`M898 ${ty(25)}A18 18 0 0 1 934 ${ty(25)}V1158A38 38 0 1 1 898 1158Z`} c="#ffc04d" w={3.5} />
        <path d={`M898 ${ty(15)}H934V${ty(0)}H898Z`} fill="#ff5a4c" opacity={.32} />
        <circle cx={916} cy={1190} r={25} fill="#ffb03a" /><path d={`M916 1190V${ty(temp)}`} stroke="#ffb03a" strokeWidth={15} strokeLinecap="round" />
        {[0, 5, 10, 15, 20, 25].map(v => <path key={v} d={`M944 ${ty(v)}h${v % 15 ? 14 : 28}`} stroke="#ffc04d" strokeWidth={v % 15 ? 3 : 5} />)}
        {[0, 15].map(v => <text key={v} x={984} y={ty(v) + 13} fontFamily='"Saira Semi Condensed"' fontWeight={700} fontSize={38} fill="#ffc861">{v}°</text>)}
      </g>
    </g>
    <Label x={540} y={300} t="0–15 °C" o={fade(t, 2.35, 4.45, .3)} c="#ffc861" size={74} />
  </Svg>;
};

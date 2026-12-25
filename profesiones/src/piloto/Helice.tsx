import React from 'react';
import {C, Cam, Glow, Label, Layer, P, PAL, Shape, Svg, Tactical, Vignette, clamp, ease, lerp, range, rnd, sp} from '../kit';

/** Avión visto desde arriba, en líneas luminosas. nariz hacia arriba. */
const Planta: React.FC<{t: number}> = ({t}) => {
  const f = 'M0 -330C26 -316 34 -270 34 -220V170C32 240 16 300 0 340C-16 300 -32 240 -34 170V-220C-34 -270 -26 -316 0 -330Z', ala = 'M34 -92L372 92L376 126L34 58', cola = 'M22 232L142 296L142 322L14 304';
  const hid: P[][] = [[[52, 40], [10, 40], [10, 100], [10, 270], [96, 300]], [[52, 40], [10, 40], [-10, 40], [-10, 270], [-96, 300]], [[52, 40], [150, 66], [300, 104]], [[52, 40], [-40, 40], [-150, 66], [-300, 104]]];
  const at = (q: P[], u: number): P => { const L = q.slice(1).map((b, i) => Math.hypot(b[0] - q[i][0], b[1] - q[i][1])), T = L.reduce((a, b) => a + b, 0); let d = u * T, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const k = d / L[i]; return [lerp(q[i][0], q[i + 1][0], k), lerp(q[i][1], q[i + 1][1], k)]; };
  return <g>
    <path d={f} fill="#0f2b26" />{[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}><path d={ala + 'Z'} fill="#0f2b26" /><path d={cola + 'Z'} fill="#0f2b26" /><Glow d={ala} c="#4a9c92" w={3} /><Glow d={cola} c="#4a9c92" w={3} />
      <path d="M116 -78H160V6L152 26H124L116 6Z" fill="#3a1614" /><Glow d="M116 -78C120 -90 156 -90 160 -78V6L152 26H124L116 6Z" c={C.coral} w={4} o={.75 + .25 * Math.sin(t * 6)} /><path d="M126 -50l24 34m0 -34l-24 34" stroke={C.coral} strokeWidth={6} strokeLinecap="round" /></g>)}
    <Glow d={f} c="#4a9c92" w={3} />
    {hid.map((q, i) => <g key={i}><Glow d={'M' + q.map(v => v.join(' ')).join('L')} c={C.teal} w={4} o={.9} />{range(3).map(j => { const [x, y] = at(q, (t * .5 + j / 3) % 1); return <circle key={j} cx={x} cy={y} r={7} fill="#e4fffb" />; })}</g>)}
    <circle cx={52} cy={40} r={22 + Math.sin(t * 5) * 4} fill="none" stroke={C.teal} strokeWidth={4} /><circle cx={52} cy={40} r={8} fill="#e4fffb" />
  </g>;
};

/** Plano interior: la hélice de emergencia sale del avión y el viento la mueve. */
export const Helice: React.FC<{t: number; cam?: Cam}> = ({t, cam}) => {
  const c = cam ?? {z: lerp(-.05, .12, ease(t / 6)), x: Math.sin(t * .5) * 14, y: lerp(-30, 20, t / 6), r: Math.sin(t * .4)}, sale = ease(t / .9), g = t * 560;
  const pala = 'M-15 -44C-40 -110 -50 -220 -26 -318C-16 -340 14 -340 24 -316C38 -220 30 -110 15 -44Z', HX = 420, HY = 1420;
  const turq = {fill: '#8fa8a4', shade: '#3f5b57', hi: '#dffbf6', line: '#0d2420'}, cu = {fill: '#2c4f4a', shade: '#16302c', hi: '#7fd8cc', line: '#071613'};
  return <Svg>
    <Tactical t={t} />
    <Layer cam={c} d={1.8}><g transform="translate(540 520) scale(1.08)"><Planta t={t} /></g></Layer>
    <Layer cam={c} d={1}>
      {/* línea que une el detalle con su lugar en el avión */}
      <path d="M597 564L770 960" stroke={C.teal} strokeWidth={2.5} strokeDasharray="10 10" opacity={.6} />
      {/* corte del carenado bajo el ala */}
      <Shape d="M-60 1000C200 940 700 930 1140 990V1112C900 1130 860 1132 800 1130L760 1096H560L520 1134C300 1136 100 1120 -60 1096Z" p={cu} dx={0} dy={26} sw={4}>
        {range(16).map(i => <path key={i} d={`M${-40 + i * 78} 930V1140`} stroke="#0d2420" strokeWidth={5} opacity={.7} />)}{range(60).map(i => <circle key={i} cx={-30 + i * 20} cy={1092} r={2.6} fill="#7fd8cc" opacity={.5} />)}</Shape>
      <Glow d="M-60 1000C200 940 700 930 1140 990M-60 1096C100 1120 300 1136 520 1134L560 1096H760L800 1130C860 1132 900 1130 1140 1112" c={C.teal} w={4} />
      {/* viento */}
      {range(26).map(i => { const y = 1190 + i * 19 + rnd('vy' + i, -8, 8), L = rnd('vl' + i, 120, 300), x = ((rnd('vx' + i, 0, 1500) + t * rnd('vv' + i, 900, 1500)) % 1600) - 300, tras = x > HX - 60; const w = (v: number) => tras ? Math.sin((v - HX) * .02 + t * 9 + i) * 13 : 0;
        return <path key={i} d={sp(range(7).map(k => { const X = x + k / 6 * L; return [X, y + w(X)] as P; }))} stroke={i % 4 ? '#5fe3d3' : '#dffbf6'} strokeWidth={i % 3 ? 3 : 5} fill="none" strokeLinecap="round" opacity={tras ? .28 : .62} />; })}
      {[1270, 1420, 1570].map(y => { const x = 60 + (t * 130) % 60; return <g key={y} transform={`translate(${x} ${y})`}><path d="M-40 -14H40V-36L92 0L40 36V14H-40Z" fill={C.teal} stroke="#dffbf6" strokeWidth={3} opacity={.92} /></g>; })}
      {/* brazo, góndola y conducto; giran desde el carenado al salir */}
      <g transform={`rotate(${(1 - sale) * -78} 690 1090)`}>
        <Shape d="M640 1060H742L690 1400H560Z" p={turq} dx={26} sw={5}><path d="M664 1070L588 1390" stroke="#0d2420" strokeWidth={4} /></Shape>
        <Glow d="M712 1070L650 1360" c={C.teal} w={7} />{range(4).map(j => { const u = 1 - (t * .8 + j / 4) % 1; return <circle key={j} cx={lerp(712, 650, u)} cy={lerp(1070, 1360, u)} r={9} fill="#e4fffb" />; })}
        <Shape d={`M${HX + 20} 1366C500 1340 640 1340 720 1370C770 1392 800 1410 806 1420C800 1432 770 1450 720 1470C640 1500 500 1500 ${HX + 20} 1474Z`} p={turq} dx={0} dy={26} sw={5}><path d="M520 1330V1510M700 1330V1510" stroke="#0d2420" strokeWidth={4} /></Shape>
        {/* interior: eje, engranajes y bomba */}
        <path d="M534 1376H686V1464H534Z" fill="#071613" stroke={C.teal} strokeWidth={4} /><path d={`M${HX} 1420H690`} stroke="#dffbf6" strokeWidth={11} />
        {([[580, 1, 34], [636, -1, 26]] as [number, number, number][]).map(([x, s, r]) => <g key={x} transform={`translate(${x} 1420) rotate(${g * s * .4})`}><circle r={r} fill="#16302c" stroke={C.teal} strokeWidth={5} />{range(10).map(i => <path key={i} d={`M0 ${-r}v-7`} transform={`rotate(${i * 36})`} stroke={C.teal} strokeWidth={7} />)}<circle r={7} fill="#e4fffb" /></g>)}
        {/* disco de la hélice, en tres cuartos */}
        <g transform={`translate(${HX} ${HY}) scale(.56 1)`}>
          <circle r={334} fill={C.teal} opacity={.07} /><circle r={334} fill="none" stroke={C.teal} strokeWidth={5} opacity={.5} strokeDasharray="60 26" transform={`rotate(${g * .3})`} />
          {[1, 2, 3].map(k => <g key={k} transform={`rotate(${g - k * 11})`} opacity={.2 - k * .045} fill="#bff7ef"><path d={pala} /><path d={pala} transform="rotate(180)" /></g>)}
          <g transform={`rotate(${g})`}>{[0, 180].map(a => <g key={a} transform={`rotate(${a})`}><Shape d={pala} p={turq} dx={14} dy={0} sw={5}><path d="M-60 -290H60M-60 -274H60" stroke={C.coral} strokeWidth={12} /></Shape></g>)}</g>
        </g>
        <Shape d={`M${HX + 34} 1362C${HX - 20} 1356 ${HX - 84} 1392 ${HX - 92} 1420C${HX - 84} 1448 ${HX - 20} 1484 ${HX + 34} 1478Z`} p={turq} dx={0} dy={22} sw={5} /><path d={`M${HX - 66} 1404C${HX - 40} 1382 ${HX - 10} 1376 ${HX + 20} 1376`} stroke="#f4fffd" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </Layer>
    <Vignette o={.5} />
    <Label x={840} y={1690} t="VIENTO" c={C.teal} size={62} />
    <path d="M840 1712v44m-16 -18l16 18l16 -18" stroke={C.teal} strokeWidth={5} fill="none" strokeLinecap="round" /><Label x={840} y={1822} t="ENERGÍA" c="#e4fffb" size={62} o={clamp((t - 1) * 3)} />
  </Svg>;
};

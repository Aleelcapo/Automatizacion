import React from 'react';
import {P, PAL, Shape, range, rnd, sp, useUid} from './kit';

const BOOT = sp([[204, 786], [214, 900], [226, 1000], [196, 1090], [166, 1190], [164, 1300], [178, 1388], [560, 1384], [980, 1388], [1002, 1330], [992, 1256], [930, 1196], [830, 1150], [722, 1090], [642, 1010], [594, 900], [588, 786]], true, 1 / 7);
/** Bota "ammunition" por fuera, dedos a la derecha, con venda de pierna. Misma escala que el corte del plano 9. */
export const Boot: React.FC<{seed: string; dark?: number; wet?: number; leg?: boolean}> = ({seed, dark = 0, wet = 1, leg = true}) => {
  const id = useUid();
  const eye = range(7).map(i => { const u = i / 6; return [540 + u * u * 120, 838 + u * 232] as P; });
  return <g style={dark ? {filter: `brightness(${1 - dark})`} : undefined}>
    {/* pantalón y venda */}
    {!leg && <path d="M204 790C240 750 552 750 588 790L560 860H230Z" fill="#17100a" stroke="#1c130b" strokeWidth={7} />}
    {leg && <Shape d="M196 -900H640C632 -300 606 300 598 830C470 866 320 866 196 830C176 300 188 -300 196 -900Z" p={PAL.puttee} dx={92} dy={0} hx={18} hw={5}>
      {range(24).map(i => { const y = 850 - i * 74; return <g key={i}><path d={`M160 ${y}C300 ${y + 50} 470 ${y + 24} 660 ${y - 62}`} stroke="#2b2617" strokeWidth={9} fill="none" /><path d={`M160 ${y + 11}C300 ${y + 61} 470 ${y + 35} 660 ${y - 51}`} stroke="#a89d74" strokeWidth={4} fill="none" opacity={.6} />
        {range(9).map(k => <path key={k} d={`M${200 + k * 48 + (i % 3) * 9} ${y - 24}l10 ${-26}`} stroke="#4c452d" strokeWidth={3.4} opacity={.6} />)}</g>; })}
      {range(40).map(i => <ellipse key={i} cx={rnd(seed + 'a' + i, 190, 620)} cy={860 - Math.pow(rnd(seed + 'b' + i, 0, 1), 1.6) * 700} rx={rnd(seed + 'c' + i, 5, 30)} ry={rnd(seed + 'd' + i, 4, 18)} fill="#4a3a26" opacity={.65} />)}
      <path d="M150 640C240 600 300 700 380 650C470 590 540 700 680 620V900H150Z" fill="#4a3a26" opacity={.5} />
    </Shape>}
    {/* suela y taco */}
    <path d="M176 1386C300 1398 420 1392 520 1384C640 1384 800 1400 976 1392C996 1396 996 1418 978 1424C800 1436 640 1420 520 1420C420 1424 300 1430 178 1424C160 1416 160 1394 176 1386Z" fill="#6b4a30" stroke="#1f130b" strokeWidth={6} />
    <path d="M186 1426C300 1432 420 1426 520 1422C640 1422 800 1438 960 1428C966 1442 956 1454 936 1456C800 1464 640 1450 440 1452H190Z" fill="#3e281a" stroke="#1f130b" strokeWidth={6} /><path d="M190 1452H436V1510H194Z" fill="#4a3020" stroke="#1f130b" strokeWidth={6} />
    {range(11).map(i => <path key={i} d={`M${476 + i * 43} 1456h24v9q-12 11 -24 0Z`} fill="#8b9295" stroke="#1d2225" strokeWidth={3} />)}<path d="M194 1508H436V1524H196Z" fill="#767f83" stroke="#1d2225" strokeWidth={4} />
    {/* caña y empeine */}
    <Shape d={BOOT} p={PAL.leather} sw={7} dx={0} dy={46} hx={14} hy={12} hw={5}>
      <path d="M738 1112C830 1150 930 1190 972 1262C916 1216 820 1176 738 1112Z" fill="#a08364" opacity={.7} />
      <path d="M812 1130C770 1200 770 1310 790 1400" stroke="#1f130b" strokeWidth={7} fill="none" /><path d="M826 1138C786 1210 786 1310 806 1400" stroke="#a67c58" strokeWidth={3} strokeDasharray="10 7" fill="none" />
      <path d="M210 1080C300 1090 352 1180 356 1400" stroke="#1f130b" strokeWidth={6} fill="none" /><path d="M206 1094C288 1104 338 1190 342 1400" stroke="#a67c58" strokeWidth={3} strokeDasharray="10 7" fill="none" />
      <path d="M494 780C500 900 560 1040 690 1130C640 1180 560 1200 470 1190" stroke="#1f130b" strokeWidth={6} fill="none" /><path d="M480 780C486 906 546 1050 666 1130" stroke="#a67c58" strokeWidth={3} strokeDasharray="10 7" fill="none" />
      <path d="M250 900C300 930 360 920 400 890M260 980C330 1010 400 1000 450 960M560 1210C620 1230 690 1220 740 1190M600 1270C650 1282 710 1276 750 1250" stroke="#2b1a10" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M258 912C304 940 360 932 400 902M568 1222C624 1241 690 1232 742 1203" stroke="#8a6141" strokeWidth={3} fill="none" />
      <path d="M560 786C566 900 610 1000 720 1100" stroke="#23150c" strokeWidth={26} fill="none" />
    </Shape>
    {/* cordones */}
    {eye.map(([x, y], i) => { const nx = i < 6 ? eye[i + 1] : [690, 1096]; return <g key={i}><path d={`M${x} ${y}C${x + 24} ${y - 14} ${x + 46} ${y - 8} ${nx[0] + 66} ${nx[1] - 24}`} stroke="#1c140d" strokeWidth={13} fill="none" strokeLinecap="round" /><path d={`M${x} ${y - 2}C${x + 24} ${y - 16} ${x + 46} ${y - 10} ${nx[0] + 62} ${nx[1] - 27}`} stroke="#6b5740" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={x} cy={y} r={11} fill="#7f6a3a" stroke="#1f130b" strokeWidth={4} /><circle cx={x} cy={y} r={4.5} fill="#1c140d" /></g>; })}
    {/* barro pegado */}
    <clipPath id={id}><path d={`${BOOT}M164 1384C300 1396 420 1390 520 1382C640 1382 800 1398 990 1390L984 1426L958 1444L936 1458L440 1454L437 1526H195L186 1426L166 1420Z`} /></clipPath>
    <g clipPath={`url(#${id})`} opacity={wet}>
      <path d="M140 1210C200 1170 240 1260 300 1230C360 1200 380 1290 460 1262C540 1230 570 1310 650 1290C730 1262 760 1320 840 1296C900 1270 950 1310 1020 1280V1540H140Z" fill="#574630" /><path d="M140 1210C200 1170 240 1260 300 1230C360 1200 380 1290 460 1262C540 1230 570 1310 650 1290C730 1262 760 1320 840 1296C900 1270 950 1310 1020 1280" stroke="#94805c" strokeWidth={5} fill="none" transform="translate(4 9)" />
      <path d="M140 1330C260 1300 340 1370 480 1346C620 1330 760 1390 1020 1350V1540H140Z" fill="#43351f" opacity={.75} />
      {range(34).map(i => <ellipse key={i} cx={rnd(seed + 'e' + i, 180, 980)} cy={rnd(seed + 'f' + i, 900, 1290)} rx={rnd(seed + 'g' + i, 4, 20)} ry={rnd(seed + 'h' + i, 3, 13)} fill="#574630" />)}
      {range(12).map(i => <path key={i} d={`M${210 + i * 66} ${rnd(seed + 'i' + i, 1300, 1420)}q12 -8 30 -2`} stroke="#b09b74" strokeWidth={5} fill="none" strokeLinecap="round" opacity={.8} />)}
    </g>
  </g>;
};

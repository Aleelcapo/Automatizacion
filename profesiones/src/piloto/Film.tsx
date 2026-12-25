import React from 'react';
import {C, Label, clamp, ease, fade, lerp, range} from '../kit';
import {Plano, camara, montar} from '../Montaje';
import {Cabina} from './Cabina'; import {Avion} from './Avion'; import {Helice} from './Helice';
import {Ala, Aterriza, Mapa, Motor, Pasajeros, Perfil, Pista, Planeo, Vuelta} from './Extras';
import {BOCA, DLG, FIN} from './datos';

const boca = (k: string, T: number) => { const f = (T - DLG[k][0]) * 30, i = Math.floor(f), b = BOCA[k]; return f < 0 || i >= b.length ? 0 : lerp(b[i], b[i + 1] ?? 0, f - i); };
const paso = (T: number, a: number, b: number) => ease((T - a) / (b - a)), lin = (T: number, a: number, b: number) => clamp((T - a) / (b - a));
const L: React.FC<{T: number; a: number; b: number; t: string; x?: number; y?: number; c?: string; s?: number}> = ({T, a, b, t, x = 540, y = 330, c = C.teal, s = 84}) => { const o = fade(T, a, b, .18), k = 1 + .25 * (1 - ease((T - a) / .22)); return o > 0 ? <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}><Label x={x} y={y} t={t} c={c} size={s} o={o} /></g> : null; };
const CAP: [number, number] = [176, -60], COP: [number, number] = [-375, -165];

export const PLANOS: Plano[] = [
  // gancho: el motor se frena
  {ini: 0, V: ({T}) => { const w = Math.exp(-T * 1.05); return <Motor t={T} giro={1500 * (1 - w) / 1.05 + T * 26} vel={clamp(w * 1.05 - .05)} fuego={T < .5 ? .75 + .25 * Math.sin(T * 60) : Math.max(0, 1 - (T - .5) * 1.6) * (.6 + .4 * Math.sin(T * 47))} cam={camara(T, [[0, 0, 0, .3, -7], [3, 0, 0, -.12, 3]])}><L T={T} a={1.35} b={2.95} t="SIN MOTORES" c={C.coral} y={1540} s={100} /></Motor>; }},
  {ini: 3.0, tr: 'portal', from: [540, 960], V: ({T}) => <Cabina t={T} luz={1} bocaCop={boca('a', T)} cejas={[lerp(.1, .5, lin(T, 3.6, 4.4)), 1]} ojos={[[lerp(0, -13, paso(T, 3.7, 4)), 3], [12, 0]]} cam={camara(T, [[2.7, -60, 0, -.1, 2], [5.7, COP[0] * .82, -110, .42, -2.5]])} />},
  // afuera
  {ini: 5.62, tr: 'barrido', dir: [1, 0], V: ({T}) => <Avion t={T} cam={camara(T, [[5.4, -170, -80, .42, -7], [9.1, 40, 20, -.35, 1.5]])} label={<L T={T} a={6.3} b={8.8} t="10.000 M" c={C.warm} x={310} s={92} />} />},
  {ini: 8.95, tr: 'portal', from: [610, 850], V: ({T}) => <Pasajeros t={T} boca={boca('b', T)} cam={camara(T, [[8.6, -230, -60, .02, -2], [10.6, -60, -30, .1, 1], [12.8, 170, 10, .36, 2.2]])}><L T={T} a={9.35} b={11} t="+300" c={C.warm} s={120} x={300} /></Pasajeros>},
  // no cae: planea
  {ini: 12.72, tr: 'fundido', V: ({T}) => { const av = paso(T, 15.6, 23) * .95 + lin(T, 15.7, 20) * .05, m = Math.max(0, T - 16.58); return <Planeo t={T} piedra={lin(T, 13.4, 15) * 1.12} av={av} reloj={lin(T, 18.4, 20.4)} cam={camara(T, [[12.4, -260, -300, .3, 2], [13.7, -270, -40, .08, 1], [15, -290, 240, .08, 0], [16.3, -40, -40, .06, -1.5], [20.2, 330, 110, .02, 0]])}>
    <L T={T} a={14.6} b={15.65} t="NO" c={C.coral} s={150} y={900} /><L T={T} a={15.8} b={16.7} t="PLANEA" s={104} />{T > 16.7 && <L T={T} a={16.7} b={20.4} t={(10000 - Math.floor(m * 9)).toLocaleString('de-DE') + ' M'} s={96} c={C.warm} />}
    <L T={T} a={18.5} b={20.4} t="20 MIN" x={540} y={1356} c={C.coral} s={78} /></Planeo>; }},
  // velocidad exacta
  {ini: 19.95, tr: 'barrido', dir: [0, 1], V: ({T}) => <Perfil t={T} alfa={lerp(8, -3, paso(T, 20.9, 22.2)) + Math.sin(T * 1.3) * .5} v={lerp(-52, 0, paso(T, 21.2, 22.5)) + (T < 22.5 ? Math.sin(T * 5) * 7 * lin(T, 21.2, 21.8) : Math.sin(T * 7) * 1.5)} lejos={paso(T, 23.3, 24.6)} cam={camara(T, [[19.7, 90, -60, .16, -2], [22.6, 0, 60, .02, 1], [24.8, -90, -20, -.06, 0]])}><L T={T} a={21.8} b={24.6} t="VELOCIDAD EXACTA" s={74} /></Perfil>},
  {ini: 24.62, tr: 'corte', V: ({T}) => <Cabina t={T} luz={.9} bocaCap={boca('c', T)} cejas={[.05, .5]} ojos={[[lerp(-11, 0, paso(T, 26, 26.3)), 8], [6, 6]]} cam={camara(T, [[24.5, CAP[0] - 40, -30, .12, 1.5], [27.2, CAP[0], CAP[1], .36, -1]])} />},
  // se va la electricidad: la cámara sube al panel del techo
  {ini: 27.2, tr: 'corte', V: ({T}) => { const luz = T < 28.9 ? 1 : clamp(1 - (T - 28.9) / 1.2) * (Math.sin(T * 41) > -.3 ? 1 : .45); return <Cabina t={T} luz={luz} alarma={T < 29.9 ? 1 : .35} cejas={[.6, 1]} ojos={[[0, -9], [4, -9]]} cam={camara(T, [[27, 60, 0, -.05, 0], [28.6, 0, -560, .16, -2], [30.6, 0, -610, .24, 1]])} label={<L T={T} a={29.0} b={30.6} t="SIN ENERGÍA" c={C.coral} y={1180} s={92} />} />; }},
  // hélice de emergencia
  {ini: 30.55, tr: 'portal', from: [540, 560], V: ({T}) => { const g = Math.max(0, T - 32.1), giro = 60 * g + 520 * Math.pow(Math.min(g, 2), 2) / 4 + Math.max(0, g - 2) * 520; return <Helice t={T} sale={T < 31.75 ? 0 : 1 - Math.exp(-(T - 31.75) * 6) * Math.cos((T - 31.75) * 13)} giro={giro} energia={paso(T, 34.7, 35.9)} cam={camara(T, [[30.3, 0, -430, .06, 3], [31.6, 110, 150, .16, 0], [33.6, -90, 430, .34, -2], [35.4, 40, 260, .06, 1], [36.4, 0, -330, .1, 0], [38.3, 0, -470, .3, -2]])}
    label={<><L T={T} a={33.4} b={34.8} t="VIENTO" y={1590} s={92} /><L T={T} a={34.95} b={36.1} t="ENERGÍA" y={1590} s={92} c="#e4fffb" /><L T={T} a={36.25} b={38} t="MANDOS" y={1290} s={92} /></>} />; }},
  // mayday
  {ini: 38.12, tr: 'fundido', V: ({T}) => <Cabina t={T} luz={.35} bocaCap={boca('d', T)} cejas={[.35, .8]} ojos={[[0, 2], [9, 3]]} cam={camara(T, [[37.9, CAP[0] + 90, 20, .1, -2], [40, CAP[0] - 20, -20, .3, 0], [42.9, CAP[0] - 40, 10, .47, 2]])} label={<L T={T} a={40.0} b={42.6} t="MAYDAY" c={C.coral} s={130} y={1480} />} />},
  {ini: 42.75, tr: 'fundido', V: ({T}) => <Avion t={T} av={{esc: .5, y: -60}} cam={camara(T, [[42.5, -40, 0, .3, 3], [45.4, 40, -40, -.5, -2]])} extra={<g>{range(5).map(i => { const c = (T * .55 + i / 5) % 1; return <circle key={i} cx={-420} r={60 + c * 1150} fill="none" stroke={C.teal} strokeWidth={9} opacity={(1 - c) * .55} />; })}</g>} />},
  // reencender
  {ini: 45.2, tr: 'corte', V: ({T}) => { const a = T - 45.4, on = a > 0 && T < 46.9, w = on ? Math.sin(Math.PI * clamp(a / 1.5)) : 0, ch = on ? Math.pow(Math.max(0, Math.sin(a * 24)), 3) * w : 0; return <Motor t={T} giro={T * 26 + (a > 0 ? 210 * (1 - Math.cos(Math.PI * clamp(a / 1.5))) : 0)} vel={w * .25} fuego={ch} cam={camara(T, [[45, 40, 30, -.05, 4], [47.3, 0, 0, .3, -4]])} />; }},
  {ini: 47.12, tr: 'corte', V: ({T}) => <Cabina t={T} luz={.35} bocaCop={boca('e', T)} cejas={[.3, 1]} ojos={[[-9, 4], [lerp(0, 12, paso(T, 47.7, 47.9)), 6]]} cam={camara(T, [[47, COP[0] * .8, -120, .32, -1], [48.4, COP[0], COP[1], .54, -3]])} />},
  // la pista
  {ini: 48.3, tr: 'barrido', dir: [0, -1], V: ({T}) => <Pista t={T} u={lin(T, 48, 52.2) * .55} cam={camara(T, [[48, 0, 330, -.02, -4], [49.6, 0, -40, .12, 1], [51.9, 0, 0, .3, 0]])}><L T={T} a={50.55} b={51.75} t="1 INTENTO" c={C.warm} s={112} /></Pista>},
  {ini: 51.7, tr: 'corte', V: ({T}) => <Cabina t={T} luz={.4} bocaCap={boca('f', T)} cejas={[0, .3]} ojos={[[0, -1], [0, 0]]} cam={camara(T, [[51.6, CAP[0] + 30, -20, .16, 1], [53.9, CAP[0], CAP[1], .4, -1.5]])} />},
  // el error
  {ini: 53.78, tr: 'barrido', dir: [1, 0], V: ({T}) => <Perfil t={T} alfa={lerp(-3, 17, paso(T, 54.5, 56.6))} mal={lin(T, 54.6, 55.1)} v={lerp(0, -24, lin(T, 55, 57))} cam={camara(T, [[53.5, -60, 0, -.05, 0], [56.9, 110, -90, .2, -3]])}><L T={T} a={53.95} b={56.7} t="EL ERROR" c={C.coral} s={112} /></Perfil>},
  {ini: 56.78, tr: 'corte', V: ({T}) => <Cabina t={T} luz={.4} bocaCop={boca('g', T)} cejas={[.4, 1.25]} ojos={[[-10, 2], [12, 1]]} cam={camara(T, [[56.7, COP[0] * .85, -130, .36, 3], [58.7, COP[0], COP[1], .57, -3]], 1.8)} />},
  {ini: 58.65, tr: 'portal', from: [270, 1500], V: ({T}) => <Ala t={T} alfa={lerp(4, 19, paso(T, 58.8, 62))} sep={paso(T, 60.9, 62.4)} v={lerp(-10, -80, paso(T, 59.4, 62.4))} cam={camara(T, [[58.3, -60, 40, .1, 2], [60.6, -40, 120, .02, 0], [62.9, 120, -110, .34, -3]], 1 + 2 * lin(T, 61, 62.6))}><L T={T} a={59.8} b={61.05} t="SE FRENA" c={C.coral} s={104} /><L T={T} a={61.55} b={62.9} t="SIN SUSTENTACIÓN" c={C.coral} s={76} /></Ala>},
  {ini: 62.78, tr: 'corte', V: ({T}) => { const u = lin(T, 62.7, 64.5); return <Avion t={T} av={{rot: lerp(20, -58, ease(u * 1.15)), y: u * u * 620 - 120, esc: .8}} cam={camara(T, [[62.6, 0, -160, .12, 5], [64.6, 30, 420, -.1, -9]], 3)} />; }},
  {ini: 64.3, tr: 'corte', V: ({T}) => <Cabina t={T} luz={.4} bocaCap={boca('h', T)} cejas={[-.1, .9]} ojos={[[lerp(-13, -2, paso(T, 65.3, 65.6)), 2], [11, 1]]} cam={camara(T, [[64.2, CAP[0] + 40, -30, .24, -2], [66.9, CAP[0], CAP[1], .48, 1]])} />},
  // muy alto: una vuelta
  {ini: 66.82, tr: 'portal', from: [540, 1000], V: ({T}) => <Vuelta t={T} u={lin(T, 66.9, 70.6) * .8 + paso(T, 66.9, 70.6) * .12} cam={camara(T, [[66.5, 130, -150, .22, 9], [68.6, 0, -60, .02, 0], [70.6, -70, 60, .1, -7]])}><L T={T} a={67.2} b={68.5} t="MUY ALTO" c={C.coral} s={100} y={270} /></Vuelta>},
  {ini: 70.3, tr: 'fundido', V: ({T}) => <Avion t={T} foco={[792, 440, lerp(2.5, 2.9, lin(T, 70, 71.7))]} silueta={1} av={{esc: .2, x: lerp(400, 130, lin(T, 70, 71.7)), y: -430}} cam={{}} label={<L T={T} a={70.48} b={71.4} t="¿IMPOSIBLE?" c={C.warm} s={110} y={1500} />} />},
  // el caso real
  {ini: 71.5, tr: 'portal', from: [540, 960], V: ({T}) => <Mapa t={T} u={paso(T, 71.3, 75.1)} pl={lin(T, 75.3, 77.9) * .97} z={paso(T, 74.1, 76)}><L T={T} a={71.8} b={73} t="2001" c={C.warm} s={150} y={360} /><L T={T} a={73.25} b={74.6} t="306 PERSONAS" c={C.warm} s={94} y={360} /><L T={T} a={75.5} b={77.8} t="19 MINUTOS" s={104} y={360} /></Mapa>},
  // aterrizaje, amanecer y alejamiento final
  {ini: 77.85, tr: 'fundido', V: ({T}) => <Final T={T} />},
  {ini: 80.75, tr: 'corte', V: ({T}) => <Cabina t={T} luz={.5} alarma={0} alba={1} feliz={paso(T, 81.6, 82.3)} bocaCap={boca('i', T)} cejas={[.3, .15]} ojos={[[lerp(0, -9, paso(T, 82, 82.3)), lerp(9, 2, paso(T, 80.9, 81.3))], [9, 1]]} cam={camara(T, [[80.6, CAP[0], CAP[1], .34, -1], [82.8, 60, -20, .04, 1]])} />},
  {ini: 82.55, tr: 'barrido', dir: [-1, 0], V: ({T}) => <Final T={T} />},
];
const Final: React.FC<{T: number}> = ({T}) => { const TD = 78.75, h = Math.max(0, TD - T), v = T < TD ? 1500 : 1500 * Math.exp(-(T - TD) * .75), rec = T < TD ? (T - 77) * 1500 : (TD - 77) * 1500 + 2000 * (1 - Math.exp(-(T - TD) * .75));
  const reb = T > TD && T < TD + .5 ? Math.sin((T - TD) / .5 * Math.PI) * 26 : 0;
  return <Aterriza t={T} alto={h * 260 + reb} rot={(T < TD ? 5 : 5 * (1 - paso(T, TD + .3, TD + 1.6))) + (v > 100 && T > TD ? Math.sin(T * 40) * .35 * Math.exp(-(T - TD)) : 0)} vx={rec} humo={T > TD ? T - TD : 0} autos={lin(T, 82.4, 85.4)}
    cam={T < 81.5 ? camara(T, [[77.5, 0, -200, -.1, -3], [78.8, 0, 60, .22, 1], [81, 60, 40, .06, 0]], T > TD && T < TD + .7 ? 3 : 1) : camara(T, [[82.3, 0, 40, .1, 1], [83.2, 0, 30, -.1, 0], [FIN, 60, 560, -2.5, -2]])}>
    <L T={T} a={79.55} b={80.8} t="TODOS VIVOS" s={104} y={360} c={C.warm} /><L T={T} a={82.75} b={FIN + 1} t="¿Y TÚ?" s={150} y={400} c={C.warm} /><rect width={1080} height={1920} fill="#0b0709" opacity={lin(T, FIN - .35, FIN)} /></Aterriza>; };
export const Piloto = montar(PLANOS, FIN);
export const CUADROS = Math.round(FIN * 30);

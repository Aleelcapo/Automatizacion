import React from 'react';
import {continueRender, delayRender, getInputProps} from 'remotion';
import '@fontsource/permanent-marker/400.css';
import '@fontsource/anton/400.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import {lerp, rnd} from '../kit';
import {lin} from '../film';
import {resorte} from '../vida';
/** Letras propias de la serie. 1 = papel cortado, 2 = pincel, 3 = limpio. */
export const ESTILO = Number((getInputProps() as {letras?: number}).letras ?? 3);
// las letras se miden para dibujar la línea y el papel: hay que esperar a que estén cargadas
const espera = delayRender('letras'); Promise.all(['700 99px "Barlow Condensed"', '99px Anton', '99px "Permanent Marker"'].map(f => document.fonts.load(f, 'AÑ¿1'))).then(() => continueRender(espera));
type P = {claro?: boolean; T: number; a: number; b: number; t: string; y?: number; x?: number; s?: number; c?: string; sub?: string; fijo?: boolean};
const ENF = '#ffd23c', PEL = '#ff4a42';
const ancho = (() => { let c: CanvasRenderingContext2D | null = null; return (l: string, f: string, e = 0) => { c ??= document.createElement('canvas').getContext('2d')!; c.font = f; return c.measureText(l).width + e * l.length; }; })();
/** tira de papel con los bordes cortados a mano */
const tira = (w: number, h: number, id: string) => { const n = Math.max(4, Math.round(w / 90)), q: string[] = []; for (let i = 0; i <= n; i++) q.push(`${-w / 2 + w * i / n} ${-h / 2 + rnd(id + 'a' + i, -6, 6)}`); for (let i = n; i >= 0; i--) q.push(`${-w / 2 + w * i / n + (i === n ? 12 : i === 0 ? -10 : 0)} ${h / 2 + rnd(id + 'b' + i, -6, 6)}`); return `M${q.join('L')}Z`; };
type M = {x?: number; y?: number; r?: number; s?: number; o?: number; c?: string};
const resorteo = (q: number) => q < .5 ? 0 : 1 - Math.exp(-(q - .5) * 9) * Math.cos((q - .5) * 22);
type Gesto = {g?: string; l?: (n: number, largo: number, renglon: number, total: number) => M; linea?: string; flecha?: number; sinLinea?: boolean};
const sal = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
/** cada palabra hace lo que dice. q = segundos desde que entra, d = cuánto dura */
const gesto = (t: string, q: number, T: number, d: number): Gesto => {
  const flota = (n: number): M => ({y: Math.sin(T * 4.2 - n * .75) * 13 * sal(q / .3), r: Math.cos(T * 4.2 - n * .75) * 5}), cae = (u: number) => 1 - resorte(u, 0, 9, 16);
  switch (t) {
    case '¿QUÉ HACES?': case 'DOS EN\nEL AGUA': return {l: n => flota(n)};
    case 'NO SE\nDETIENE': return {g: `translate(${lerp(-26, 26, q / d)} 0)`, l: (n, N, i) => i ? {x: n * 5 * q, r: 0} : {}};
    case 'UN PUNTO': return {g: `scale(${lerp(1.16, .74, sal(q / d * 1.1))})`};
    case 'cuenta': { const u = lin(q, 0, 2); return {g: `scale(${1 + .1 * Math.abs(Math.sin(q * Math.PI * 2.2)) ** 6 + u * .16})`, linea: u > .6 ? '#ff5a4a' : undefined, l: () => ({c: `rgb(255,${Math.round(lerp(255, 120, u * u))},${Math.round(lerp(255, 104, u * u))})`})}; }
    case '1 MINUTO': return d < 1 ? {g: `scale(${1 + .25 * (1 - sal(q / .3))})`, linea: '#ff5a4a', l: () => ({c: '#ff7868'})} : {g: `scale(${1 + .05 * Math.sin(T * 13)})`};
    case '¡GRITA!': return {g: `scale(${1 + .2 * sal(q / .2) * Math.exp(-q * 1.2)})`, l: n => ({x: rnd('gx' + n + Math.floor(T * 30), -5, 5), y: rnd('gy' + n + Math.floor(T * 30), -6, 6), s: 1 + .12 * Math.sin(T * 26 - n)})};
    case 'SALVAVIDAS': return {l: (n, N) => { const u = Math.min(1, Math.max(0, (q - n * .03) / .34)); return {x: (1 - u) * -260, y: -Math.sin(u * Math.PI) * 120, r: (1 - u) * -200, o: u > 0 ? 1 : 0}; }};
    case '¿INÚTIL?': return {l: (n, N) => ({r: Math.sin(q * 5 - n * .3) * 5 * Math.exp(-q), y: n === N - 1 ? -Math.abs(Math.sin(q * 7)) * 20 * Math.exp(-q * .8) : 0})};
    case 'SEÑÁLALO': return {flecha: 150 * sal((q - .25) / .35)};
    case '¿SEÑALAR?': return {flecha: 90 * sal((q - .25) / .35)};
    case 'NO DEJES\nDE MIRAR': return {g: `scale(${lerp(1, 1.07, q / d)})`};
    case 'PASE LO\nQUE PASE': { const g = q > .17 ? Math.exp(-(q - .17) * 5) : 0; return {g: `rotate(${g * Math.sin(q * 46) * 5}) translate(${g * 34} 0)`}; }
    case '¡GIRA!': return {g: `rotate(${lerp(-34, 9, resorte(q, 0, 4.2, 7))})`};
    case 'TU BRAZO\nES LA BRÚJULA': return {l: (n, N, i) => i && n >= 6 ? {c: '#ffd76a', r: Math.sin(q * 9 - n * .2) * 9 * Math.exp(-q * 1.6)} : {}, linea: '#ffd76a'};
    case 'VUELVE SOBRE\nSU RUTA': return {l: (n, N, i, k) => { const u = sal((q - k * .03) / .3); return {y: (1 - u) * -60, r: (1 - u) * 90, o: u}; }};
    case 'EL FRÍO': return {linea: '#bfeaff', l: n => ({c: n > 2 ? '#bfeaff' : '#fff', x: Math.sin(T * 74 + n * 2) * 3.4, y: Math.cos(T * 67 + n * 3) * 2})};
    case '10 MINUTOS': return {l: (n, N, i) => { const u = i ? 0 : sal((q - .75 - rnd('dm' + n, 0, .6)) / .9); return {r: u * rnd('dr' + n, 8, 24) * (n % 2 ? 1 : -1), y: u * rnd('dy' + n, 4, 20)}; }};
    case '1 HORA': { const u = lin(q, .5, d); return {g: `translate(0 ${u * u * 46}) rotate(${u * u * 9})`, l: () => ({o: 1 - u * u * .3, c: '#dbe9f5'})}; }
    case 'EL ERROR': return {l: n => ({y: -90 * cae(Math.max(0, q - n * .025))})};
    case 'SALTAR': return {l: n => { const u = Math.max(0, Math.min(1, (q - .06 - n * .045) / .36)); return {y: -Math.sin(u * Math.PI) * 120, r: Math.sin(u * Math.PI) * 16}; }};
    case '¡QUIETO!': return {g: `scale(${lerp(1.9, 1.08, sal(q / .12))})`};
    case 'NADIE\nSEÑALA': return {l: (n, N, i) => i ? {o: 1 - .8 * sal((q - .35 - n * .05) / .25)} : {}};
    case 'VUELVE': return {g: `scale(${lerp(.3, 1.08, sal(q / .6))})`};
    case 'ENTRE TRES': { const u = [0, .2, .4].reduce((h, t0) => h + sal((q - t0) / .16) / 3, 0); return {g: `translate(0 ${(1 - u) * 130})`}; }
    case '¿O SALTAR?': return {g: `rotate(${lin(q, .1, 1.4) * 5 + Math.sin(q * 5) * 1.2})`, l: (n, N) => n >= N - 2 ? {y: lin(q, .3, 1.3) * 14, r: lin(q, .3, 1.3) * 11} : {}};
    // buzo
    case 'DEMASIADO\nRÁPIDO': return {l: (n, N, i, k) => { const u = sal((q - k * .02) / .22); return {y: (1 - u) * 330 - q * 16 * (i ? 1 : .4), s: 1}; }};
    case '30 METROS': return {g: `translate(0 ${lerp(-120, 0, resorte(q, 0, 7, 9))})`, l: n => ({y: Math.sin(T * 3 - n * .6) * 5})};
    case 'MÁS DE\n3 MINUTOS': return {l: (n, N, i, k) => { const u = sal((q - k * .075) / .5); return {y: (1 - u) * 70, o: u}; }};
    case 'MENOS\nDE 1': return {linea: '#ff5a4a', l: (n, N, i, k) => { const u = sal((q - k * .012) / .13); return {y: (1 - u) * 620, o: u, c: '#ff8a78'}; }};
    case 'NO CONTENGAS\nEL AIRE': { const u = lin(q, .1, d); return {g: `scale(${1 + .13 * u + .012 * Math.sin(T * 30) * u})`, linea: '#ff5a4a', l: () => ({c: `rgb(255,${Math.round(255 - 110 * u)},${Math.round(255 - 130 * u)})`})}; }
    case 'SE EXPANDE': { const u = sal(q / d * 1.15); return {l: (n, N) => ({x: (n - (N - 1) / 2) * lerp(-10, 7, u), s: lerp(.72, 1.07, u)})}; }
    case 'SE ROMPEN': return {linea: '#ff5a4a', l: n => { const u = sal((q - .16) / .5); return {x: rnd('rx' + n, -46, 46) * u, y: rnd('ry' + n, -30, 90) * u, r: rnd('rr' + n, -34, 34) * u, c: '#ff7868'}; }};
    case '1 METRO': return {g: `translate(0 ${lerp(150, 0, sal(q / .9))})`, linea: '#ffd23c'};
    case 'VACÍA': return {l: (n, N) => { const u = sal((q - .15) / .8); return {s: lerp(1.28, .92, u), x: (n - (N - 1) / 2) * lerp(26, -2, u)}; }};
    case 'FRENA': { const u = resorte(q, 0, 8, 7); return {g: `translate(0 ${(1 - u) * 300}) scale(1 ${1 + (1 - u) * .5})`}; }
    case 'NITRÓGENO': return {linea: '#5ff0e2', l: n => { const u = sal((q - rnd('nq' + n, 0, .3)) / .4); return {x: (1 - u) * rnd('nx' + n, -260, 260) + Math.sin(T * 2.4 + n) * 5, y: (1 - u) * rnd('ny' + n, -240, 240) + Math.cos(T * 2.9 + n * 2) * 7, r: (1 - u) * 120, o: u}; }};
    case 'BURBUJAS': return {l: n => { const u = sal((q - n * .035) / .22); return {s: u * (1 + .14 * Math.sin(T * 9 + n * 1.3)), y: -q * 26 * rnd('bu' + n, .3, 1.6)}; }};
    case 'LA TRAMPA': return {linea: '#ff5a4a', l: (n, N, i) => { const u = sal((q - .22) / .1), m = n - (N - 1) / 2; return {y: lerp(m % 2 ? -60 : 60, 0, u), x: m * lerp(16, 0, u)}; }};
    case '15 MINUTOS': return {l: n => n < 2 ? {s: 1 + .13 * Math.abs(Math.sin(q * Math.PI * 2)) ** 8} : {}};
    case '12 HORAS': return {linea: '#ff5a4a', l: n => n < 2 ? {y: -90 * cae(q), c: '#ffb3a6'} : {}};
    case 'HORMIGUEO': return {l: n => ({x: Math.sin(T * 83 + n * 9) * 4.5, y: Math.cos(T * 71 + n * 5) * 4.5, r: Math.sin(T * 60 + n * 3) * 3})};
    case 'DOLOR': { const u = Math.abs(Math.sin(q * 4.6)) ** 5; return {g: `scale(${1 + .13 * u})`, linea: '#ff5a4a', l: () => ({c: `rgb(255,${Math.round(225 - 120 * u)},${Math.round(215 - 120 * u)})`})}; }
    case 'NO\nRESPONDEN': return {linea: '#ff5a4a', l: (n, N, i) => { const u = sal((q - .3 - n * .05) / .4); return i ? {y: u * u * rnd('np' + n, 16, 52), r: u * rnd('nr' + n, 18, 60) * (n % 2 ? 1 : -1), o: 1 - .25 * u} : {}; }};
    case 'TE AHOGAS': { const u = lin(q, .1, d); return {g: `translate(0 ${u * 130})`, linea: '#ff5a4a', l: n => ({y: Math.sin(T * 3 - n) * 8, o: 1 - u * .65})}; }
    case 'OXÍGENO': return {g: `scale(${1 + .07 * Math.sin(q * 5.4)})`, linea: '#45e39b'};
    case 'CÁMARA DE\nPRESIÓN': return {g: `scale(${lerp(1.22, .96, sal(q / .9))} ${lerp(.9, 1.02, sal(q / .9))})`};
    case 'SE ACHICAN': return {g: `scale(${lerp(1.25, .62, lin(q, .1, d))})`};
    case 'ANTES DE\n2 HORAS': return {l: (n, N, i) => i && n === 0 ? {s: 1 + .12 * Math.sin(T * 8)} : {}};
    case 'MÁS DEL 90 %': return {g: `scale(${lerp(.72, 1.06, sal(q / 1.3))})`, linea: '#45e39b'};
    case '¿BAJARÍAS?': return {g: `translate(0 ${lin(q, .2, 2) * 46})`, l: n => ({y: Math.sin(T * 3.2 - n * .7) * 12, r: Math.cos(T * 3.2 - n * .7) * 4})};
    // astronauta
    case 'AGUA': return {linea: '#5fd8f5', l: n => { const u = sal((q - n * .05) / .3); return {y: (1 - u) * 90 + Math.sin(T * 5 - n * .9) * 15 * u, r: Math.cos(T * 5 - n * .9) * 5, o: u}; }};
    case 'NO CAE': return {l: n => { const u = sal(q / .28); return {y: lerp(-170, 0, u) + Math.sin(T * 2.6 + n * 1.3) * 14 * u, r: Math.sin(T * 2 + n * 2) * 9 * u}; }};
    case 'NUCA': case 'OREJAS': case 'OJOS': return {linea: '#5fd8f5', l: n => { const u = sal((q - .12 - n * .10) / .2); return {c: u > .5 ? '#8fe9ff' : '#fff', y: -Math.sin(u * Math.PI) * 26}; }};
    case 'NARIZ\nY BOCA': return {linea: '#5fd8f5', l: (n, N, i) => { const u = sal((q - .1 - (i ? 0 : .45)) / .3); return {c: u > .5 ? '#8fe9ff' : '#fff', y: Math.sin(T * 4 - n) * 9 * u}; }};
    case 'AHOGARTE': { const u = lin(q, .1, d); return {g: `translate(0 ${u * 120})`, linea: '#ff5a4a', l: n => ({y: Math.sin(T * 4 - n * .8) * 11, x: Math.sin(T * 31 + n * 5) * 3, o: 1 - u * .45})}; }
    case 'AVISAR': { const u = Math.abs(Math.sin(q * 11)); return {g: `scale(${1 + .07 * u})`, linea: u > .5 ? '#ff5a4a' : '#ffd23c'}; }
    case 'SIN AIRE': return {linea: '#ff5a4a', l: (n, N) => { const u = sal(q / d); return {x: (n - (N - 1) / 2) * lerp(-3, 15, u), s: lerp(1.05, .84, u), o: 1 - .2 * u}; }};
    case 'DESPACIO': return {l: n => { const u = sal((q - n * .065) / .3); return {x: (1 - u) * 46, o: u}; }};
    case 'CASI NO VES': return {linea: '#5fd8f5', l: n => ({o: .3 + .7 * Math.abs(Math.sin(q * 2.1 + n * .55)) ** .8, x: Math.sin(T * 3 + n * .8) * 8, y: Math.cos(T * 2.6 + n * .7) * 8})};
    case 'METRO\nA METRO': return {l: (n, N, i) => { const u = sal((q - i * .45) / .22); return {x: (1 - u) * -240, o: u}; }};
    case '¿LA BOLSA?': return {l: n => ({r: Math.sin(q * 6 - n * .3) * 7 * Math.exp(-q * .9)})};
    case 'PASÓ DE\nVERDAD': return {g: `scale(${lerp(1.5, 1, sal(q / .14))})`, linea: '#ffd23c'};
    case '2013': return {linea: '#ffd23c', l: n => ({y: -130 * cae(Math.max(0, q - n * .06))})};
    case '1,5 LITROS': return {linea: '#5fd8f5', l: n => { const u = sal((q - n * .07) / .35); return {y: (1 - u) * 60 + Math.sin(T * 4 - n * .7) * 6, o: .2 + .8 * u}; }};
    case 'UNA SEMANA\nANTES': return {l: (n, N, i, k) => { const u = sal((q - (17 - k) * .022) / .25); return {x: (1 - u) * 190, o: u}; }};
    case 'SIN\nINVESTIGAR': return {g: `rotate(-5) scale(${lerp(1.9, 1, sal(q / .11))})`, linea: '#ff5a4a', l: () => ({c: '#ff8a78'})};
    case 'CON VIDA': return {g: `scale(${1 + .07 * Math.abs(Math.sin(q * 4.4)) ** 4})`, linea: '#45e39b'};
    case '¿Y TÚ?': return {g: `scale(${lerp(.5, 1.12, sal(q / .5))})`};
    case '¿A CIEGAS?': return {l: n => ({o: .18 + .82 * Math.abs(Math.cos(q * 1.9 + n * .5)) ** .6, y: Math.sin(T * 2.6 - n * .7) * 10})};
    // cirujano
    case 'UNA ARTERIA': return {linea: '#ff5a4a', l: n => { const u = sal((q - n * .02) / .12), b = Math.abs(Math.sin(q * 7)) ** 4; return {y: (1 - u) * -70, s: 1 + .07 * b, c: `rgb(255,${Math.round(205 - 90 * b)},${Math.round(195 - 90 * b)})`}; }};
    case 'NO VES NADA': { const u = lin(q, .1, d); return {linea: '#ff5a4a', l: n => ({o: 1 - .8 * lin(u, n * .05, n * .05 + .45), y: Math.sin(T * 3 - n * .6) * 7})}; }
    case '5 LITROS': return {linea: '#ff5a4a', l: (n, N, i) => { const v = lin(q, 1.2, d); return n === 0 ? {s: 1 + .10 * Math.abs(Math.sin(q * 4)) ** 4} : {c: n > 7 - v * 4 ? '#ff7868' : '#fff', y: n > 7 - v * 4 ? Math.sin(T * 9 + n) * 4 : 0}; }};
    case '¿PINZA?': case '¿SUTURA?': { const u = sal((q - .38) / .2); return {g: `translate(${(t === '¿PINZA?' ? -1 : 1) * 620 * lin(q, d - .22, d) ** 2} 0) rotate(${Math.sin(q * 26) * 4 * (u > 0 ? Math.exp(-(q - .38) * 4) : 0)})`, linea: u > 0 ? '#ff5a4a' : undefined, l: () => ({c: u > .5 ? '#ff9a8c' : '#fff'})}; }
    case 'TU DEDO': return {g: `translate(0 ${lerp(-230, 0, sal(q / .3))}) scale(1 ${1 - .14 * Math.exp(-Math.max(0, q - .3) * 9) * (q > .3 ? 1 : 0)})`};
    case 'PRESIONA': { const u = .5 + .5 * Math.sin(q * 4.4 - 1); return {g: `scale(${1 + .05 * u} ${1 - .17 * u})`, l: (n, N) => ({x: -(n - (N - 1) / 2) * 5 * u})}; }
    case 'NO LO\nSUELTAS': return {l: n => ({x: Math.sin(T * 61 + n * 4) * 2.4, y: Math.cos(T * 57 + n * 2) * 2}), linea: '#ffd23c'};
    case 'TIEMPO': return {l: n => ({r: Math.round(Math.sin(q * Math.PI * 4 - n * .01)) * 7, y: 0})};
    case 'AVISAS': return {l: (n, N) => { const u = Math.max(0, Math.sin(q * 8 - n * .7)); return {y: -u * 22, s: 1 + .10 * u}; }};
    case 'SANGRE': return {linea: '#ff5a4a', l: n => ({y: sal((q - n * .05) / .5) * (n % 2 ? 22 : 8), c: '#ff7868'})};
    case 'VER': { const u = sal(q / .22); return {g: `scale(1 ${lerp(.04, 1, u)})`}; }
    case 'ASPIRAS': return {linea: '#5fd8f5', l: n => { const u = sal((d - .05 - q - n * .05) / .25); return {x: (1 - u) * -(120 + n * 84), y: (1 - u) * 220, s: lerp(.15, 1, u)}; }};
    case 'ANTES': case 'DESPUÉS': { const u = sal((q - .04) / .14), e = t === 'ANTES' ? -1 : 1; return {g: `translate(${e * (1 - u) * 420} 0)`, l: (n, N) => ({x: -e * (e < 0 ? N - 1 - n : n) * 7 * Math.exp(-Math.max(0, q - .18) * 8) * (q > .18 ? 1 : 0)})}; }
    case 'COSES': return {linea: '#4f8ff5', l: n => { const u = sal((q - n * .1) / .16); return {y: (1 - u) * (n % 2 ? 90 : -90), r: (1 - u) * (n % 2 ? 30 : -30), o: u}; }};
    case 'A CIEGAS': return {linea: '#ff5a4a', l: n => ({o: .25 + .75 * Math.abs(Math.sin(q * 3.1 + n * 1.3)), x: rnd('ci' + n + Math.floor(T * 7), -12, 12), y: rnd('cj' + n + Math.floor(T * 7), -10, 10)})};
    case 'SE ROMPE\nMÁS': return {linea: '#ff5a4a', l: (n, N, i) => { const u = sal((q - .1) / .35), e = n < N / 2 ? -1 : 1; return {x: e * 15 * u, y: e * 9 * u, r: e * 4 * u, c: '#ff8a78'}; }};
    case 'UN NERVIO': return {linea: '#ffe45a', l: n => ({x: rnd('nx' + n + Math.floor(T * 40), -7, 7) * Math.exp(-q * 1.1), y: rnd('ny' + n + Math.floor(T * 40), -9, 9) * Math.exp(-q * 1.1), c: Math.sin(T * 50 + n) > .2 ? '#ffe45a' : '#fff'})};
    case 'AGUANTA': return {g: `scale(${1 + .05 * Math.abs(Math.sin(q * 4.2)) ** 3})`, linea: '#45e39b'};
    case 'UN DEDO': return {g: `translate(0 ${lerp(-260, 0, sal(q / .16))})`, linea: '#ffd23c'};
    // cocinero
    case 'SE PRENDE': case 'ARDE SOLO': case 'ACEITE\nARDIENDO': case 'BOLA DE\nFUEGO': { const u = sal(q / .16); return {g: t === 'BOLA DE\nFUEGO' ? `scale(${lerp(.1, 1, sal(q / .3))})` : undefined, linea: '#ff8a2a', l: n => { const f = Math.sin(T * 17 + n * 1.9) * .5 + .5; return {y: -Math.abs(Math.sin(T * 9 + n * 1.3)) * 11 * u, s: 1 + .06 * f, c: `rgb(255,${Math.round(150 + 90 * f)},${Math.round(60 + 90 * f)})`}; }}; }
    case 'SE CALIENTA': { const u = lin(q, 0, d); return {linea: '#ff8a2a', l: n => ({x: rnd('ca' + n + Math.floor(T * 30), -1, 1) * 5 * u, y: rnd('cb' + n + Math.floor(T * 30), -1, 1) * 5 * u, c: `rgb(255,${Math.round(255 - 140 * u)},${Math.round(255 - 205 * u)})`})}; }
    case 'GRASA': return {linea: '#ffc23c', l: n => ({y: sal((q - .15 - n * .06) / .7) * (12 + 20 * (n % 2)), c: '#ffd676'})};
    case 'TODA LA\nCOCINA': return {linea: '#ff5a4a', g: `scale(${lerp(.7, 1.06, lin(q, 0, d))})`, l: n => ({y: -Math.abs(Math.sin(T * 8 + n)) * 9, c: '#ffb36a'})};
    case '1. APAGAR': { const u = lin(q, .55, .8); return {linea: '#45e39b', l: n => ({o: n < 2 ? 1 : 1 - .0 * u, r: n < 2 ? 0 : -14 * (1 - u) + 0, c: u < .5 && n > 1 ? '#ffb36a' : '#fff'})}; }
    case 'SIN CALOR': { const u = lin(q, 0, .9); return {linea: '#7fdcf0', l: n => ({c: `rgb(${Math.round(255 - 75 * u)},${Math.round(180 + 55 * u)},${Math.round(110 + 145 * u)})`, y: lerp(-10, 0, u) * Math.abs(Math.sin(T * 9 + n))})}; }
    case '2. TAPA': return {g: `translate(0 ${lerp(-240, 0, sal(q / .24))})`, linea: '#45e39b'};
    case 'DESDE EL\nCOSTADO': return {g: `translate(${lerp(-640, 0, 1 - (1 - lin(q, 0, .6)) ** 3)} 0)`, linea: '#7fdcf0'};
    case 'NUNCA POR\nARRIBA': { const u = Math.max(0, Math.sin(q * 6)); return {linea: '#ff5a4a', l: n => ({y: -u * 12 - Math.abs(Math.sin(T * 10 + n)) * 4, c: '#ff9a7c'})}; }
    case 'SIN AIRE': { const u = lin(q, .1, d); return {linea: '#7fdcf0', g: `scale(${lerp(1.05, .86, u)} ${lerp(1.05, .92, u)})`, l: (n, N) => ({x: -(n - (N - 1) / 2) * 9 * u, c: `rgb(${Math.round(255 - 80 * u)},${Math.round(255 - 60 * u)},255)`})}; }
    case 'NO LA\nMUEVAS': return {linea: '#ffd23c'};
    case 'NO LA\nDESTAPES': { const u = Math.abs(Math.sin(q * 9)) * (q < .8 ? 1 : 0); return {linea: '#ff5a4a', l: n => n < 5 ? {y: -u * 14, r: -u * 3} : {}}; }
    case 'ESPERA': return {linea: '#ffd23c', l: n => ({r: Math.sin(q * Math.PI * 2 - n * .25) * 7, y: Math.sin(q * 3 - n * .5) * 5})};
    case 'AIRE': return {linea: '#9fe6ff', l: n => { const u = sal((q - n * .06) / .3); return {x: (1 - u) * (n % 2 ? 300 : -300) + Math.sin(T * 5 - n) * 8, y: Math.cos(T * 4 - n) * 8}; }};
    case 'OTRA VEZ': return {linea: '#ff8a2a', g: `rotate(${360 * (1 - sal(q / .32))})`, l: n => ({y: -Math.abs(Math.sin(T * 9 + n * 1.3)) * 9, c: '#ffb36a'})};
    case '¿AGUA?': return {linea: '#5fc8ff', l: n => ({y: Math.sin(q * 6 - n * .8) * 13, c: '#9fe0ff'})};
    case 'SE HUNDE': { const u = lin(q, .15, d); return {l: n => ({y: 110 * u * u + Math.sin(T * 4 + n) * 4, r: (n % 2 ? 9 : -9) * u, c: `rgb(${Math.round(255 - 100 * u)},${Math.round(255 - 40 * u)},255)`})}; }
    case 'VAPOR': { const u = 1 - (1 - lin(q, 0, .3)) ** 3; return {g: `scale(${lerp(.3, 1, u)})`, l: (n, N) => ({x: (n - (N - 1) / 2) * 16 * lin(q, .1, d), y: -Math.abs(Math.sin(T * 3 + n)) * 15, s: 1 + .08 * Math.sin(T * 6 + n)})}; }
    case 'SAL': return {g: `translate(${420 * lin(q, d - .25, d) ** 2} 0)`, linea: '#45e39b', l: n => ({x: Math.sin(q * 20) * 3})};
    case 'CIERRA': { const u = 1 - (1 - lin(q, 0, .55)) ** 2, b = q > .55 ? Math.exp(-(q - .55) * 10) : 0; return {l: (n, N) => ({x: (n < N / 2 ? -1 : 1) * (150 * (1 - u) + 10 * b)}), linea: '#ffd23c'}; }
    case 'LLAMA': return {g: `rotate(${Math.sin(T * 44) * 4 * (Math.sin(T * 7) > 0 ? 1 : 0)})`, linea: '#45e39b'};
    case '¿TIENES UNA\nTAPA CERCA?': return {linea: '#ffd23c'};
    // salvavidas
    case 'SE AHOGA': { const u = .5 + .5 * Math.sin(q * 3.6); return {l: n => ({y: 46 * u + Math.sin(T * 4 - n * .7) * 6, o: 1 - .45 * u, c: `rgb(${Math.round(255 - 90 * u)},${Math.round(255 - 20 * u)},255)`})}; }
    case 'DARTE\nCUENTA': { const u = sal(q / .2); return {g: `scale(${lerp(1.5, 1, u)})`, linea: '#ffd23c'}; }
    case '¡AYUDA!': return {linea: '#ffd23c', l: n => ({r: Math.sin(T * 13 + n * 1.2) * 13, y: -Math.abs(Math.sin(T * 9 + n)) * 18})};
    case 'ASÍ NO ES': return {g: `rotate(${Math.sin(q * 22) * 5 * Math.exp(-q * 2)})`, linea: '#ff5a4a'};
    case 'NO GRITA': { const u = lin(q, .1, .7); return {linea: '#7fdcf0', g: `scale(${lerp(1.1, .8, u)})`, l: n => ({o: n > 2 ? lerp(1, .55, u) : 1})}; }
    case 'NO AGITA\nLOS BRAZOS': { const u = Math.max(0, 1 - q / .45); return {linea: '#7fdcf0', l: n => ({r: Math.sin(T * 30 + n) * 16 * u})}; }
    case 'SIN AIRE\nPARA GRITAR': { const u = .5 + .5 * Math.sin(q * 3.4); return {linea: '#ff5a4a', l: (n, N) => ({x: -(n - (N - 1) / 2) * 5 * u, y: 8 * u, c: '#ffb0a6'})}; }
    case '20 A 60\nSEGUNDOS': { const s = Math.floor(q * 2), b = Math.exp(-((q * 2) % 1) * 5); return {linea: '#ff5a4a', g: `scale(${1 + .05 * b})`, l: n => n < 5 ? {c: b > .4 ? '#ff7868' : '#fff'} : {y: s % 2 === n % 2 ? -6 * b : 0}}; }
    case '1. AVISAR': return {linea: '#ffd23c', l: (n, N) => ({x: Math.sin(T * 50 + n) * 3 * (q < .6 ? 1 : 0), s: 1 + .10 * Math.max(0, Math.sin(q * 14 - n * .5)) * (q < .8 ? 1 : 0)})};
    case '2. CON\nFLOTADOR': case '2. ALGO QUE\nFLOTE': return {linea: '#45e39b', l: n => ({y: Math.sin(T * 3.4 - n * .55) * 13, r: Math.cos(T * 3.4 - n * .55) * 4})};
    case 'TU ESCUDO': { const u = sal(q / .22); return {linea: '#45e39b', g: `scale(${lerp(1.7, 1, u)})`}; }
    case 'FRENA\nANTES': { const u = 1 - (1 - lin(q, 0, .35)) ** 4; return {linea: '#ffd23c', g: `translate(${lerp(-700, 0, u)} 0) skewX(${14 * Math.exp(-Math.max(0, q - .25) * 7) * (q > .2 ? 1 : 0)})`}; }
    case '¿Y\nABRAZARLO?': { const u = .5 + .5 * Math.sin(q * 5); return {linea: '#ffd23c', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 6 * u} : {}}; }
    case 'SE AFERRA': { const u = sal((q - .25) / .15); return {linea: '#ff5a4a', l: (n, N) => ({x: -(n - (N - 1) / 2) * 13 * u + Math.sin(T * 40 + n) * 2 * u, c: u > .5 ? '#ff9a8c' : '#fff'})}; }
    case 'TE HUNDE': { const u = lin(q, .15, d); return {sinLinea: true, l: n => ({y: 130 * u * u, r: (n % 2 ? 7 : -7) * u, c: `rgb(${Math.round(255 - 110 * u)},${Math.round(255 - 50 * u)},255)`})}; }
    case 'MANOS\nVACÍAS': return {linea: '#ff5a4a', l: (n, N, r) => r ? {o: .45 + .55 * Math.abs(Math.cos(q * 3)), c: '#ff9a8c'} : {}};
    case 'DOS\nVÍCTIMAS': return {linea: '#ff5a4a', g: `scale(${1 + .10 * Math.exp(-Math.max(0, q - .0) * 6) + .10 * (q > .5 ? Math.exp(-(q - .5) * 6) : 0)})`, l: () => ({c: '#ff9a8c'})};
    case '1. LLAMA': return {g: `rotate(${Math.sin(T * 44) * 4 * (Math.sin(T * 7) > 0 ? 1 : 0)})`, linea: '#45e39b'};
    case 'DESDE\nTIERRA FIRME': return {g: `translate(0 ${lerp(200, 0, sal(q / .26))})`, linea: '#45e39b'};
    case 'RESPIRA': { const u = .5 - .5 * Math.cos(q * 4.4); return {linea: '#45e39b', g: `scale(${1 + .09 * u})`, l: (n, N) => ({x: (n - (N - 1) / 2) * 7 * u})}; }
    // helicóptero
    case 'SIN\nMOTOR': { const u = Math.sin(T * 31) * Math.sin(T * 17) > .35 && q < 1 ? .35 : 1; return {l: n => ({o: n > 3 ? u : 1, y: n > 3 ? 14 * lin(q, .6, 1.4) : 0, r: n === 6 ? 14 * lin(q, .7, 1.2) : 0}), linea: '#ff5a4a'}; }
    case 'PLANEA': return {l: (n, N) => ({y: -26 + n * 10 + Math.sin(T * 2.4 - n * .5) * 7, r: 6}), sinLinea: true};
    case 'TAMBIÉN\nPUEDE': return {linea: '#45e39b'};
    case 'SI REACCIONAS\nYA': { const u = sal((q - .35) / .15); return {linea: '#ffd23c', l: (n, N, r) => r ? {s: lerp(.2, 1.25, u), c: '#ffd23c'} : {}}; }
    case 'BAJAR LA\nPALANCA': { const u = resorteo(q); return {linea: '#45e39b', l: (n, N, r) => r ? {y: lerp(-34, 6, u)} : {}}; }
    case 'ÁNGULO': { const a = lerp(-20, 0, lin(q, .2, 1.1)); return {g: `rotate(${a})`, linea: '#ffd23c'}; }
    case 'NO SE\nFRENAN': case 'GIRAN\nSOLAS': return {linea: '#45e39b', l: (n, N, r) => r ? {r: Math.sin(Math.min(1, q * 1.4) * Math.PI) * -24 * Math.sin(T * 10 - n), x: Math.sin(T * 9 - n * .8) * 4} : {}};
    case 'AIRE DE\nABAJO': return {linea: '#ffd23c', l: n => ({y: 40 * (1 - sal((q - n * .03) / .2)) - Math.abs(Math.sin(T * 5 - n * .6)) * 13})};
    case 'CON TU\nPROPIA CAÍDA': { const u = lin(q, .5, d); return {l: (n, N, r) => r ? {y: 26 * u * (n / 11), r: 4 * u} : {}, linea: '#45e39b'}; }
    case 'LUGAR\nPLANO': return {linea: '#45e39b', g: `scale(1 ${lerp(1.5, 1, sal(q / .25))})`};
    case 'UN SOLO\nNÚMERO': return {linea: '#ffd23c', g: `scale(${1 + .06 * Math.exp(-((q * 1.6) % 1) * 5)})`};
    case 'VUELTAS\nDEL ROTOR': return {linea: '#45e39b', l: (n, N, r) => r ? {} : {r: 360 * (1 - lin(q, n * .04, n * .04 + .4)) ** 3, y: Math.sin(T * 8 - n * .9) * 6}};
    case 'TIRAR HACIA\nARRIBA': { const u = lin(q, .1, .7); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: lerp(30, -8, u), c: '#ff9a8c'} : {}}; }
    case 'SE FRENAN': { const v = 1 - lin(q, 0, 1.1); return {linea: '#ff5a4a', l: n => ({x: Math.sin(T * 26 - n * .9) * 16 * v, c: '#ff9a8c'}), g: `skewX(${-16 * v})`}; }
    case 'NO HAY\nVUELTA ATRÁS': { const u = lin(q, .5, d); return {l: n => ({y: 70 * u * u + n % 3 * 7 * u, r: (n % 2 ? 9 : -9) * u, c: '#ff9a8c'}), sinLinea: true}; }
    case 'LEVANTAR\nLA NARIZ': return {linea: '#45e39b', g: `rotate(${-9 * sal((q - .15) / .3)})`};
    case 'AHORA SÍ:\nSUBIR': { const u = lin(q, .4, 1.1); return {linea: '#45e39b', l: (n, N, r) => r ? {y: lerp(26, -6, u), s: 1 + .1 * u, c: '#8ff0c0'} : {}}; }
    case 'ÚLTIMA\nENERGÍA': { const u = lin(q, .3, d); return {linea: '#ffd23c', l: (n, N, r) => r ? {o: n / N < 1 - u * .8 ? 1 : .4, c: n / N < 1 - u * .8 ? '#ffe27a' : '#fff'} : {}}; }
    case '¿BAJARÍAS\nLA PALANCA?': return {linea: '#45e39b', l: (n, N, r) => r ? {y: 9 * Math.sin(T * 3 - n * .3)} : {}};
    // maquinista
    case 'UN AUTO\nEN LA VÍA': return {linea: '#ff5a4a', g: `scale(${1 + .05 * Math.exp(-((q * 2.2) % 1) * 5)})`};
    case 'NO PUEDE\nESQUIVAR': { const u = Math.sin(Math.min(1, q / .8) * Math.PI * 2) * Math.exp(-q * 1.6); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: 60 * u, r: 14 * u, c: '#ff9a8c'} : {}}; }
    case 'SOLO\nFRENAR': { const v = 1 - (1 - lin(q, 0, .5)) ** 3; return {linea: '#ffd23c', l: (n, N, r) => r ? {x: lerp(420, 0, v), r: -14 * (1 - v)} : {}}; }
    case 'CARGA A\n90 KM/H': return {linea: '#ffd23c', g: `skewX(-8)`, l: n => ({y: Math.abs(Math.sin(T * 11 - n * .9)) * -7})};
    case 'MÁS DE\n1,5 KM': { const u = sal(lin(q, 0, 2.2)); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: (n - (N - 1) / 2) * 16 * u, c: '#ff9a8c'} : {}}; }
    case '1. FRENO': { const u = q < .8 ? 0 : Math.exp(-(q - .8) * 8) * Math.sin((q - .8) * 50); return {linea: '#45e39b', g: `translate(${u * 26} 0) skewX(${u * 14})`}; }
    case '2. BOCINA': case 'SIN\nSOLTARLA': return {linea: '#45e39b', l: n => ({x: Math.sin(T * 60 + n) * 3, y: Math.cos(T * 52 + n * 2) * 3, s: 1.04 + .05 * Math.sin(T * 30)})};
    case '3. RADIO': return {linea: '#45e39b', l: n => ({y: -14 * Math.max(0, Math.sin(T * 12 - n * .8))})};
    case 'CHISPAS': return {linea: '#ffd23c', l: n => { const f = Math.sin(T * 23 + n * 2.1) > .1; return {c: f ? '#ffe98a' : '#ff9a3c', y: f ? -7 : 4, r: f ? 5 : -4}; }};
    case 'SIGUE\nAVANZANDO': return {linea: '#ff5a4a', g: `scale(${1 + .22 * lin(q, 0, d)})`, l: (n, N, r) => r ? {c: '#ff9a8c'} : {}};
    case 'SALVAR\nEL AUTO': { const u = Math.sin(T * 16) * Math.exp(-((q * 1.8) % 1) * 3); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: u * 12} : {}}; }
    case 'BAJAR\nYA': { const u = sal((q - .3) / .15); return {linea: '#45e39b', l: (n, N, r) => r ? {s: lerp(.1, 1.15, u), y: lerp(-60, 0, u)} : {}}; }
    case 'LEJOS DE\nLA VÍA': { const u = lin(q, .2, d); return {linea: '#45e39b', g: `translate(${-50 * u} 0) scale(${1 - .14 * u})`}; }
    case '¿HACIA\nDÓNDE?': return {linea: '#ffd23c', g: `rotate(${Math.sin(q * 4.5) * 7})`};
    case 'EN\nDIAGONAL': return {linea: '#45e39b', l: (n, N, r) => r ? {y: ((N - 1) / 2 - n) * 9 * sal((q - .15) / .25)} : {}};
    case 'HACIA\nEL TREN': { const v = Math.exp(-((q * 1.3) % 1) * 4); return {linea: '#45e39b', g: `translate(${14 * v} 0)`, l: n => ({y: -9 * Math.max(0, Math.sin(T * 9 - n * .7))})}; }
    case '¿UNA\nLOCURA?': return {linea: '#ffd23c', l: (n, N, r) => r ? {r: Math.sin(T * 7 + n * 1.9) * 15, y: Math.cos(T * 6 + n * 2.3) * 8} : {}};
    case 'RESTOS\nADELANTE': { const u = 1 - Math.exp(-q * 2.2); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: (n - (N - 1) / 2) * 7 * u, y: Math.sin(n * 2.4) * 16 * u, r: Math.sin(n * 3.1) * 16 * u, c: '#ff9a8c'} : {}}; }
    case 'TÚ,\nDETRÁS': return {linea: '#45e39b', l: (n, N, r) => r ? {s: lerp(1.4, 1, sal(q / .3)), c: '#8ff0c0'} : {}};
    case '¡CORRE!': return {sinLinea: true, g: `skewX(-12)`, l: n => ({y: -Math.abs(Math.sin(T * 17 - n * .9)) * 24, x: lerp(0, 26, lin(q, 0, d))})};
    case '¿ABANDONARÍAS\nTU AUTO?': return {linea: '#ffd23c'};
    // paracaidista
    case 'ENREDADO': return {linea: '#ff5a4a', l: n => ({r: Math.sin(n * 2.3 + 1) * 24 * sal(q / .5), y: Math.cos(n * 3.1) * 15 * sal(q / .5) + 4 * Math.sin(T * 13 + n), x: Math.sin(n * 1.7) * 8 * sal(q / .5)})};
    case 'NO TE\nSOSTIENE': { const u = Math.max(0, q - .35); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: 34 * Math.min(1, u * 1.4) ** 2 * (.5 + .5 * Math.sin(n * 2.6 + 1) ** 2), r: 9 * Math.sin(n * 1.9) * Math.min(1, u * 1.4), c: '#ff9a8c'} : {}}; }
    case '90 M POR\nVUELTA': { const u = (q * .9) % 1, a = u < .4 ? lerp(0, 360, sal(u / .4)) : 0; return {linea: '#ff5a4a', l: (n, N, r) => r ? {r: a, c: '#ff9a8c'} : {}}; }
    case '1. MIRA\nTU ALTURA': return {linea: '#45e39b', l: (n, N, r) => r ? {y: -10 * Math.max(0, Math.sin(T * 6 - n * .6))} : {}};
    case 'AÚN ESTÁS\nALTO': return {linea: '#45e39b', l: (n, N, r) => r ? {y: -12 - 6 * Math.sin(T * 3 + n * .7), s: 1.12} : {}};
    case '2. SUELTA': { const u = sal((q - .8) / .3); return {linea: '#45e39b', l: n => n > 1 ? {x: 7 * u * (n - 2), y: 4 * Math.sin(T * 9 + n)} : {}}; }
    case 'SE VA': { const u = lin(q, .2, d); return {sinLinea: true, g: `translate(${30 * u} ${-70 * u * u}) scale(${1 - .3 * u})`, l: n => ({r: 10 * Math.sin(T * 9 + n) * u})}; }
    case 'SIN NADA': { const u = Math.min(1, q * 1.1); return {sinLinea: true, l: n => ({y: Math.sin(T * 21 + n * 1.7) * 7 + 10 * u, x: (n - 3.5) * 7 * u, r: Math.sin(T * 17 + n * 2) * 6})}; }
    case '3. SEGUNDA\nMANIJA': { const u = sal((q - 1.1) / .2); return {linea: '#45e39b', l: (n, N, r) => r ? {y: 12 * u * Math.exp(-Math.max(0, q - 1.3) * 3), c: '#8ff0c0'} : {}}; }
    case 'RESERVA': { const u = sal(q / .5); return {linea: '#45e39b', l: (n, N) => ({x: lerp(-(n - (N - 1) / 2) * 52, 0, u), y: ((n - (N - 1) / 2) / 3) ** 2 * 26 * u, r: (n - (N - 1) / 2) * 5 * u})}; }
    case 'MENOS DE\n300 M': { const u = Math.abs(Math.sin(T * 6)); return {linea: '#ff5a4a', l: (n, N, r) => r ? {s: 1 + .10 * u, c: u > .5 ? '#ffc0b6' : '#ff8a7c'} : {}}; }
    case 'NO SUELTES\nNADA': { const u = Math.sin(T * 30) * Math.exp(-((q * 1.4) % 1) * 4); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 7, y: u * 5, c: '#ff9a8c'} : {}}; }
    case 'RESERVA\nDIRECTO': { const v = 1 - (1 - lin(q, .1, .5)) ** 3; return {linea: '#45e39b', l: (n, N, r) => r ? {x: lerp(-520, 0, v), r: 8 * (1 - v)} : {}}; }
    case 'CON\nLAS DOS': { const u = Math.sin(T * 3) * 6; return {linea: '#45e39b', l: (n, N, r) => ({x: r ? 8 * Math.sin(T * 3) : -8 * Math.sin(T * 3), r: u * .5})}; }
    case 'PELEAR HASTA\nEL FINAL': { const u = Math.sin(T * 20); return {linea: '#ff5a4a', l: (n, N, r) => ({x: (r ? 9 : -9) * u, r: 2.5 * u * (n % 2 ? 1 : -1)})}; }
    case 'TE ROBA\nALTURA': { const u = Math.max(0, q - .4); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: Math.min(40, Math.max(0, u * 60 - n * 6)), s: 1 - Math.min(.22, Math.max(0, u * .3 - n * .03)), c: '#ff9a8c'} : {}}; }
    case 'NO\nALCANZA': { const u = Math.exp(-((q * 1.7) % 1) * 4); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: -26 * u * ((n + 1) / N)} : {}}; }
    case '¿LO\nSOLTARÍAS?': return {linea: '#ffd23c', l: (n, N, r) => r ? {y: 7 * Math.sin(T * 2.6 + n * .6)} : {}};
    // camionero
    case 'SIN\nFRENOS': { const u = lin(q, .1, d); return {linea: '#ff5a4a', g: 'skewX(-10)', l: (n, N, r) => r ? {x: lerp(-60, 70, u) + 3 * Math.sin(T * 40 + n)} : {}}; }
    case 'TONELADAS': { const u = Math.exp(-Math.max(0, q - .3) * 7); return {linea: '#ffd23c', g: `scale(1 ${q < .3 ? 1 : 1 - .28 * u})`, l: n => ({y: q < .3 ? -90 * (1 - q / .3) : 0, s: 1.03})}; }
    case 'LA BAJADA\nEMPUJA': { const u = Math.abs(Math.sin(T * 7)); return {linea: '#ff5a4a', g: 'rotate(5)', l: (n, N, r) => r ? {x: 22 * u, c: '#ff9a8c'} : {}}; }
    case 'AL ROJO\nVIVO': return {linea: '#ff8a3c', l: n => ({c: Math.sin(T * 9 + n * 1.3) > 0 ? '#ffb05a' : '#ff6a3c', y: 5 * Math.sin(T * 11 + n * .9)})};
    case 'NO\nAGARRAN': return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: 34 * Math.sin(q * 7), r: 4 * Math.cos(q * 7)} : {}};
    case 'MÁS\nRÁPIDO': case 'AÚN MÁS\nRÁPIDO': return {linea: '#ff5a4a', g: `skewX(${-6 - 10 * lin(q, 0, d)})`, l: (n, N, r) => r ? {y: -Math.abs(Math.sin(T * (12 + 8 * q) - n * .9)) * 12, x: 30 * lin(q, 0, d)} : {}};
    case 'PUNTO\nMUERTO: NO': { const u = Math.sin(T * 17) * Math.exp(-q * 1.2); return {linea: '#ff5a4a', l: (n, N, r) => r && n >= N - 2 ? {s: 1.18, c: '#ff8a7c', x: 10 + u * 10} : {}}; }
    case 'MOTOR\nSUELTO': { const u = sal((q - .25) / .3); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: 26 * u + 5 * Math.sin(T * 14 + n) * u, x: 26 * u, r: 4 * u} : {}}; }
    case '1. MARCHA\nPUESTA': { const u = q < .25 ? 1 - q / .25 : 0, w = q < .25 ? 0 : Math.exp(-(q - .25) * 9) * Math.sin((q - .25) * 55); return {linea: '#45e39b', l: (n, N, r) => r ? {x: 130 * u, y: 8 * w, c: '#8ff0c0'} : {}}; }
    case 'FRENO\nDE MOTOR': { const u = Math.exp(-q * 2); return {linea: '#45e39b', g: `skewX(${14 * u})`, l: n => ({x: 90 * u * u, y: 2 * Math.sin(T * 50 + n)})}; }
    case '2. LUCES': { const f = Math.sin(T * 19) > -.3; return {linea: '#ffd23c', l: n => n > 1 ? {c: f ? '#fff3a8' : '#a89a6a', s: f ? 1.05 : 1} : {}}; }
    case 'BOCINA': return {linea: '#ffd23c', l: n => ({x: Math.sin(T * 62 + n) * 4, y: Math.cos(T * 54 + n * 2) * 4, s: 1.05 + .07 * Math.sin(T * 30)})};
    case 'RAMPA DE\nEMERGENCIA': { const u = sal(q / .6); return {linea: '#45e39b', l: (n, N, r) => r ? {y: lerp(0, -(n - (N - 1) / 2) * 4, u), c: '#8ff0c0'} : {}}; }
    case 'GRAVA\nPROFUNDA': { const u = lin(q, .3, 1.2); return {linea: '#45e39b', l: (n, N, r) => r ? {y: 16 * u * (1 + .5 * Math.sin(n * 2.2)), r: 5 * u * Math.sin(n * 1.7)} : {}}; }
    case 'CUESTA\nARRIBA': { const u = sal((q - .2) / .5); return {linea: '#45e39b', l: (n, N, r) => r ? {y: -(n - (N - 1) / 2) * 13 * u, r: -7 * u} : {}}; }
    case '4. A LA\nDERECHA': { const v = Math.exp(-((q * 1.7) % 1) * 4); return {linea: '#45e39b', l: (n, N, r) => r ? {x: 26 * v} : {}}; }
    case 'ENTRAS\nRECTO': { const u = 1 - (1 - lin(q, .05, .5)) ** 3; return {linea: '#45e39b', l: (n, N, r) => r ? {r: (1 - u) * 30 * Math.sin(n * 2.1 + 1), y: (1 - u) * 30 * Math.cos(n * 3), c: '#8ff0c0'} : {}}; }
    case 'SE\nHUNDEN': { const u = lin(q, .15, .9); return {linea: '#45e39b', l: (n, N, r) => r ? {y: 30 * u * (.7 + .3 * Math.sin(n * 2)), s: 1 - .12 * u} : {}}; }
    case 'TE\nDETIENE': { const v = 1 - (1 - lin(q, 0, .7)) ** 4; return {linea: '#45e39b', l: (n, N, r) => r ? {x: lerp(-380, 0, v), r: 12 * (1 - v)} : {}}; }
    case 'SEGUIR\nDE LARGO': { const u = lin(q, .5, d); return {linea: '#ff5a4a', g: 'skewX(-9)', l: (n, N, r) => r ? {x: 150 * u * u} : {}}; }
    case 'MIEDO\nAL DAÑO': return {linea: '#ffd23c', l: n => ({x: Math.sin(T * 34 + n * 2) * 3.4, y: Math.cos(T * 37 + n) * 3.4})};
    case 'NO HAY\nOTRA': { const u = Math.exp(-((q * 1.5) % 1) * 4); return {linea: '#ff5a4a', g: `scale(${1 + .07 * u})`}; }
    case 'DETENIDO': { const v = 1 - (1 - lin(q, 0, .5)) ** 4; return {linea: '#45e39b', g: `translate(${lerp(-300, 0, v)} 0) skewX(${16 * (1 - v) * (q < .3 ? 1 : .2)})`}; }
    case '¿HABRÍAS\nENTRADO?': return {linea: '#ffd23c', l: (n, N, r) => r ? {y: 6 * Math.sin(T * 2.6 + n * .6)} : {}};
    // controlador
    case 'RUMBO DE\nCHOQUE': { const u = (q * 1.3) % 1, v = u < .5 ? 1 - (u / .5) ** 2 : 0; return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: (n < N / 2 ? -1 : 1) * 34 * v, c: '#ff9a8c', s: u > .5 && u < .65 ? 1.1 : 1} : {}}; }
    case 'DOS\nLUCES': return {linea: '#ffd23c', l: n => ({c: Math.sin(T * 9 + n * .2) > -.2 ? '#ffe28a' : '#fff'})};
    case 'CIENTOS\nDE PERSONAS': return {linea: '#ffd23c', l: n => ({y: -6 * Math.max(0, Math.sin(T * 7 - n * 1.9))})};
    case '1. SEPARAR\nALTURAS': { const u = sal((q - .4) / .4); return {linea: '#45e39b', l: (n, N, r) => ({y: (r ? 15 : -15) * u})}; }
    case 'UNO\nBAJA': case 'TÚ\nBAJAS': { const u = sal(q / .6); return {linea: '#ffd23c', l: (n, N, r) => r ? {y: 30 * u, c: '#ffe08a'} : {}}; }
    case 'OTRO\nMANTIENE': return {linea: '#45e39b'};
    case 'CLARO': case 'CORTO': return {linea: '#45e39b', g: `scale(${1 + .12 * Math.exp(-q * 9)})`};
    case 'SIN\nGRITAR': { const u = sal(q / .7); return {linea: '#45e39b', g: `scale(${lerp(1.25, .94, u)})`}; }
    case 'SU PROPIA\nALARMA': { const u = Math.sin(T * 24) * Math.exp(-((q * 1.8) % 1) * 3); return {linea: '#ffd23c', l: (n, N, r) => r ? {r: 7 * u, x: 3 * u, c: '#ffe08a'} : {}}; }
    case 'SE\nCOMUNICAN': { const u = (q * 1.4) % 1; return {linea: '#45e39b', l: (n, N, r) => r ? {y: -20 * Math.exp(-(((n / (N - 1) - (Math.floor(q * 1.4) % 2 ? 1 - u : u)) / .14) ** 2)), c: '#8ff0c0'} : {}}; }
    case 'TÚ\nSUBES': { const u = sal(q / .6); return {linea: '#45e39b', l: (n, N, r) => r ? {y: -14 * u, s: 1 + .08 * u, c: '#8ff0c0'} : {y: -22 * u}}; }
    case 'TE\nCALLAS': case 'TÚ,\nSILENCIO': { const u = sal(q / .8); return {linea: '#45e39b', g: `scale(${lerp(1.12, .92, u)})`}; }
    case 'MANDA\nLA ALARMA': case 'LA ALARMA\nMANDA': { const u = Math.exp(-((q * 1.5) % 1) * 5); return {linea: '#45e39b', g: `scale(${1 + .07 * u})`}; }
    case 'EL ERROR:\nINSISTIR': { const u = Math.max(0, Math.sin((T - 39.35) * 7)) ** .4; return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: 14 * u, s: 1 - .06 * u, c: '#ff9a8c'} : {}}; }
    case 'CONTROL:\nBAJA': { const u = sal((q - .2) / .4); return {linea: '#ffd23c', l: (n, N, r) => r ? {y: 24 * u, c: '#ffe08a'} : {}}; }
    case 'ALARMA:\nSUBE': { const u = sal((q - .2) / .3), v = Math.sin(T * 26) * 2.4; return {linea: '#45e39b', l: (n, N, r) => r ? {y: -12 * u, c: '#8ff0c0'} : {y: -24 * u, x: v, c: '#ff9a8c'}}; }
    case 'BAJÓ': case 'TAMBIÉN\nBAJÓ': { const u = lin(q, 0, d); return {linea: '#ff5a4a', l: (n, N, r) => r || t === 'BAJÓ' ? {y: 46 * u, c: '#ff9a8c'} : {}}; }
    case '2002': case 'ALEMANIA': case '71\nPERSONAS': case 'MUCHAS\nFALLAS': case 'NO UNA\nPERSONA': return {sinLinea: true};
    case '¿TE HABRÍAS\nCALLADO?': return {linea: '#ffd23c'};
    // minero
    case 'ATRAPADO': { const u = sal(q / .35); return {linea: '#ff5a4a', l: (n, N) => ({x: -(n - (N - 1) / 2) * 9 * u, y: 3 * Math.sin(T * 30 + n)})}; }
    case 'POLVO': return {sinLinea: true, l: n => ({x: 10 * Math.sin(T * 5 + n * 1.7), y: 9 * Math.cos(T * 4 + n * 2.3), r: 8 * Math.sin(T * 3 + n)})};
    case 'OSCURIDAD': { const u = lin(q, .1, d); return {sinLinea: true, l: n => ({c: u > n / 9 ? '#7a7488' : '#ffffff'})}; }
    case 'SALIDA\nTAPADA': { const u = Math.exp(-Math.max(0, q - .35) * 7); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: q < .35 ? -120 * (1 - q / .35) ** 2 : 8 * u, r: 4 * Math.sin(n * 2.3), c: '#ff9a8c'} : {}}; }
    case 'NADIE\nSABE': { const u = lin(q, .4, d); return {linea: '#ffd23c', g: `scale(${1 - .18 * u})`}; }
    case '1. CUENTA\nA TU GENTE': { const i = Math.floor((q - .05) / .4); return {linea: '#45e39b', l: (n, N, r) => r && Math.floor(n / N * 3) === i ? {y: -14, c: '#8ff0c0', s: 1.1} : {}}; }
    case '2. CONTAR\nTODO': return {linea: '#45e39b', l: (n, N, r) => r ? {y: -16 * Math.max(0, Math.sin(q * 6 - n * .8))} : {}};
    case 'AGUA': return {linea: '#6fd0f0', l: n => ({y: 8 * Math.sin(T * 7 + n * .9), c: '#a8e6ff'})};
    case 'COMIDA': return {linea: '#ffb03a', l: n => ({s: 1 + .08 * Math.max(0, Math.sin(T * 10 - n)), c: '#ffd08a'})};
    case 'LUZ': { const f = Math.sin(T * 22) > -.5 || q > .3; return {linea: '#ffd23c', l: () => ({c: f ? '#fff0a0' : '#8a8068'})}; }
    case 'REPARTIR\nYA': { const u = sal((q - .1) / .6); return {linea: '#45e39b', l: (n, N, r) => r ? {} : {x: (Math.floor(n / 2) - 1.5) * 16 * u}}; }
    case 'VA A\nTARDAR': { const u = lin(q, 0, d); return {linea: '#ffd23c', l: (n, N, r) => r ? {x: (n - (N - 1) / 2) * 15 * u} : {}}; }
    case 'APAGAR\nLÁMPARAS': return {linea: '#45e39b', l: (n, N, r) => r ? {c: q > .25 + n * .13 ? '#8a8498' : '#ffe28a'} : {}};
    case '3. TURNOS': { const i = Math.floor(q * 4) % 6; return {linea: '#45e39b', l: n => n > 1 && n - 2 === i ? {y: -14, c: '#8ff0c0'} : {}}; }
    case 'UNA TAREA\nCADA UNO': return {linea: '#45e39b', l: n => ({y: -8 * Math.max(0, Math.sin(T * 6 - n * 1.6))})};
    case 'GASTAR\nTODO': { const u = lin(q, .3, d); return {linea: '#ff5a4a', l: (n, N, r) => r && u > (n + .5) / N ? {s: .55, y: 30, c: '#8a6a68'} : r ? {c: '#ff9a8c'} : {}}; }
    case 'CHILE\n2010': case '33\nMINEROS': return {linea: '#ffd23c'};
    case 'A 700 M': { const u = sal(q / .6); return {linea: '#ff5a4a', l: n => ({y: lerp(-90, 0, u) + 0 * n})}; }
    case 'DÍA 1': case 'DÍA 6': case 'DÍA 12': case 'DÍA 17': return {linea: '#ffd23c', l: n => n > 2 ? {c: '#ffe08a', y: lerp(-30, 0, sal(q / .16))} : {}};
    case 'LOS\nENCONTRARON': { const u = q < 1.1 ? 0 : Math.exp(-(q - 1.1) * 7) * Math.sin((q - 1.1) * 50); return {linea: '#45e39b', g: `translate(0 ${16 * u})`, l: (n, N, r) => r ? {c: '#8ff0c0'} : {}}; }
    case '69 DÍAS': return {linea: '#ffd23c'};
    case 'UNO\nPOR UNO': { const u = (n: number) => sal((q - n * .12) / .3); return {linea: '#45e39b', l: (n, N, r) => r ? {y: lerp(90, 0, u(n)), s: Math.max(.01, u(n))} : {}}; }
    case 'APENAS\nCABEN': { const u = sal(q / .8); return {linea: '#ffd23c', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 15 * u, r: 3 * Math.sin(n * 2) * u} : {}}; }
    case 'SALIERON\nTODOS': return {linea: '#45e39b', l: n => ({y: -16 * Math.abs(Math.sin(T * 7 - n * .5)), c: '#c8ffe2'})};
    case '¿ESPERARÍAS\n17 DÍAS?': return {linea: '#ffd23c'};
    // rescatista
    case 'ENTERRADO': return {linea: '#ff5a4a', l: n => ({y: 46 * sal((q - .25 - n * .05) / .5) * (n % 2 ? 1 : .6) - 24, r: 7 * Math.sin(n * 2.7)})};
    case 'CASI\nSIN AIRE': { const u = .5 + .5 * Math.sin(T * 6); return {linea: '#ff5a4a', l: (n, N, r) => r ? {s: 1 - .10 * u, c: '#ff9a8c'} : {}}; }
    case '9 DE 10\nVIVEN': return {linea: '#45e39b', l: (n, N, r) => r ? {y: -14 * Math.max(0, Math.sin(T * 7 - n)), c: '#8ff0c0'} : {}};
    case 'SOLO\n3 DE 10': { const u = Math.exp(-q * 6) * Math.sin(q * 50); return {linea: '#ff5a4a', g: `translate(${14 * u} 0)`, l: (n, N, r) => r ? {c: '#ff9a8c'} : {}}; }
    case '1. ¿VIENE\nOTRA?': return {linea: '#45e39b', l: (n, N, r) => r ? {x: 10 * Math.sin(T * 3)} : {}};
    case '2. MARCA\nEL LUGAR': { const u = sal((q - .45) / .25); return {linea: '#45e39b', l: (n, N, r) => r ? {y: lerp(-70, 0, u), c: '#8ff0c0'} : {}}; }
    case '3. DETECTOR': { const b = Math.sin(T * 16) > 0; return {linea: '#ffd23c', l: n => n > 1 ? {c: b ? '#ffe08a' : '#ffffff'} : {}}; }
    case 'ENVÍA\nSEÑAL': return {linea: '#ffd23c', l: (n, N, r) => r ? {s: 1 + .14 * Math.max(0, Math.sin(T * 9 - Math.abs(n - (N - 1) / 2) * 1.4)), c: '#ffe08a'} : {}};
    case 'EL NÚMERO\nBAJA': { const u = lin(q, .2, d); return {linea: '#45e39b', l: (n, N, r) => r ? {y: n * 13 * u} : {}}; }
    case '4. LA\nVARA': { const u = Math.exp(-Math.abs(q - 1.3) * 8); return {linea: '#45e39b', l: n => n > 3 ? {y: 18 * u} : {}}; }
    case 'ES LA\nGUÍA': return {linea: '#45e39b'};
    case '5. CAVAR': return {linea: '#45e39b', l: n => n > 1 ? {r: -12 * Math.max(0, Math.sin(T * 9 - n * .6)), y: -12 * Math.max(0, Math.sin(T * 9 - n * .6))} : {}};
    case 'NO\nENCIMA': { const u = lin(q, .1, .35); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c'} : {y: 16 * u, s: 1 + .12 * u}}; }
    case 'DESDE\nEL COSTADO': { const u = sal(q / .6); return {linea: '#45e39b', l: (n, N, r) => r ? {x: lerp(150, 0, u), c: '#8ff0c0'} : {}}; }
    case 'IRSE\nTODOS': { const u = lin(q, .5, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: u * u * 40 * (n + 1), r: 8 * u, c: '#ff9a8c'} : {}}; }
    case 'PUEDE SER\nTARDE': { const i = Math.floor(q * 3.5); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: n <= i ? '#ff8a7a' : '#ffffff'} : {}}; }
    case 'RESPIRA': { const u = .5 + .5 * Math.sin(q * 5); return {linea: '#45e39b', l: (n, N) => ({x: (n - (N - 1) / 2) * 10 * u, s: 1 + .07 * u, c: '#b6f7d8'})}; }
    case '¿TE QUEDAS\nA CAVAR?': return {linea: '#45e39b'};
    case '¿O\nCORRES?': return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: 8 * Math.sin(T * 9), y: -12 * Math.abs(Math.sin(T * 9 - n * .4)), r: 6} : {}};
    // altura
    case 'COLGANDO': return {linea: '#ffd23c', g: `rotate(${5 * Math.sin(T * 2.2)} 0 -120)`, l: n => ({y: 6 * Math.sin(T * 2.2 + n * .5)})};
    case '¿YA\nPASÓ?': return {linea: '#ffd23c'};
    case 'OTRO\nPELIGRO': { const u = Math.exp(-q * 5) * Math.sin(q * 46); return {linea: '#ff5a4a', g: `translate(${14 * u} 0)`, l: (n, N, r) => r ? {c: '#ff9a8c'} : {}}; }
    case 'SIN\nMOVERSE': return {linea: '#ffd23c', l: () => ({c: '#dfe4f4'})};
    case 'LA SANGRE\nSE QUEDA': { const u = lin(q, .2, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: 34 * u, c: '#ff8a8a'} : {c: u > n / 9 ? '#ff9a9a' : '#ffffff'}}; }
    case 'SE\nDESMAYA': { const u = sal((q - .7) / .6); return {linea: '#ff5a4a', l: (n, N, r) => r ? {r: 16 * u * (n % 2 ? 1 : .6), y: 20 * u, c: '#ffb0a6'} : {}}; }
    case 'Y PUEDE\nMORIR': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff8a7a'} : {}};
    case '1. PEDIR\nRESCATE': return {linea: '#45e39b', l: (n, N, r) => r ? {s: 1 + .12 * Math.max(0, Math.sin(T * 10 - n)), c: '#8ff0c0'} : {}};
    case '2. HÁBLALE': return {linea: '#45e39b', l: n => n > 1 ? {y: -14 * Math.max(0, Math.sin(T * 9 - n * .8))} : {}};
    case 'PISA LAS\nCINTAS': { const u = Math.max(0, Math.sin(T * 6)); return {linea: '#45e39b', g: `translate(0 ${10 * u})`, l: (n, N, r) => r ? {c: '#ffe08a'} : {s: 1 - .06 * u}}; }
    case 'LA SANGRE\nCIRCULA': return {linea: '#45e39b', l: (n, N, r) => r ? {y: -16 * Math.max(0, Math.sin(T * 8 - n * .8)), c: '#8ff0c0'} : {}};
    case '3. BAJARLO': { const u = lin(q, 0, .9); return {linea: '#45e39b', l: n => n > 1 ? {y: lerp(-80, 0, sal(u))} : {}}; }
    case 'SIEMPRE\nAL MÉDICO': return {linea: '#45e39b', l: (n, N, r) => r ? {c: '#8ff0c0'} : {}};
    case 'EL ERROR:\nRELAJARSE': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c', y: 8 * Math.sin(T * 2.4 - n * .5)} : {}};
    case 'NO PUEDE': { const u = Math.exp(-q * 7); return {linea: '#ff5a4a', g: `scale(${1 + .3 * u})`}; }
    case 'NO ES PARA\nQUEDARSE': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c'} : {}};
    case 'EL PLAN\nES ANTES': return {linea: '#45e39b', l: (n, N, r) => r ? {c: '#8ff0c0'} : {}};
    case 'NO\nDESPUÉS': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c'} : {}};
    case '¿YA ESTABA\nA SALVO?': return {linea: '#ffd23c'};
    // guardaparques
    case 'LEJOS\nDE TODO': { const u = lin(q, .2, d); return {linea: '#ffd23c', l: (n, N, r) => r ? {} : {x: (n - (N - 1) / 2) * 15 * u}}; }
    case 'LA CARNE': return {linea: '#ff5a4a', l: n => ({x: 2.5 * Math.sin(T * 40 + n), c: n > 2 ? '#ff9a8c' : undefined})};
    case 'LA SANGRE': return {linea: '#ff5a4a', l: n => ({y: 8 * Math.sin(T * 12 - n * .8), c: n > 2 ? '#ff7a7a' : undefined})};
    case 'LOS\nNERVIOS': return {linea: '#ffe36a', l: (n, N, r) => r ? {x: 4 * Math.sin(T * 47 + n * 3), y: 4 * Math.cos(T * 53 + n), c: '#ffe98a'} : {}};
    case 'SE\nHINCHA': { const u = lin(q, .1, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {s: 1 + .28 * u, x: (n - (N - 1) / 2) * 15 * u, c: '#ff9a8c'} : {}}; }
    case '1. ALÉJATE': { const u = lin(q, .2, d); return {linea: '#45e39b', g: `translate(${-26 * u} 0)`}; }
    case '2. ANILLO\nY RELOJ': { const u = sal((q - 1.1) / .5); return {linea: '#45e39b', l: (n, N, r) => r ? {y: -12 * u * Math.abs(Math.sin(T * 7 - n * .6)), c: '#8ff0c0'} : n > 1 && q < 1.1 ? {y: -12 * Math.abs(Math.sin(T * 7 - n * .6))} : {}}; }
    case 'SERÍAN UNA\nTRAMPA': { const u = sal((q - .2) / .5); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 12 * u, c: '#ff9a8c'} : {}}; }
    case '3. QUIETO': return {linea: '#45e39b'};
    case 'FOTO\nDE LEJOS': { const u = lin(q, 0, .9); return {linea: '#45e39b', g: `scale(${1.12 - .12 * u})`}; }
    case 'NO LA\nPERSIGAS': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c'} : {}};
    case 'DE\nPELÍCULA': { const u = Math.sin(T * 24) > .6 ? 3 : 0; return {linea: '#ffffff', g: `translate(0 ${u})`, l: () => ({c: '#f0f0f0'})}; }
    case 'NO': { const u = Math.exp(-q * 9); return {linea: '#ff5a4a', g: `scale(${1 + .5 * u})`, l: () => ({c: '#ff8a7a'})}; }
    case 'OTRA\nHERIDA': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff8a7a', y: (n % 2 ? 1 : -1) * 7 * lin(q, .2, .5)} : {}};
    case 'CHUPAR\nNO SIRVE': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c'} : {s: 1 - .10 * Math.max(0, Math.sin(T * 6))}};
    case 'NI HIELO': return {linea: '#ff5a4a', l: n => ({x: 2.5 * Math.sin(T * 50 + n * 2), c: n > 1 ? '#bfeaff' : undefined})};
    case 'NI\nTORNIQUETE': { const u = sal((q - .1) / .6); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 8 * u, s: 1 - .06 * u, c: '#ff9a8c'} : {}}; }
    case 'PIERDES\nEL BRAZO': { const u = lin(q, .2, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: u > n / N ? '#9a8ab8' : '#ff9a8c'} : {}}; }
    case 'EL\nANTÍDOTO': return {linea: '#45e39b', l: (n, N, r) => r ? {c: Math.floor(T * 9) % 12 === n ? '#fff2b0' : '#8ff0c0'} : {}};
    case 'HOSPITAL': return {linea: '#45e39b', l: n => ({y: -12 * Math.max(0, Math.sin(T * 8 - n * .7))})};
    case 'GANAR\nTIEMPO': { const i = Math.floor(q * 4) % 6; return {linea: '#ffd23c', l: (n, N, r) => r ? {y: n === i ? -14 : 0, c: '#ffe08a'} : {}}; }
    case '¿LA HABRÍAS\nCHUPADO?': return {linea: '#ffd23c'};
    // apicultor
    case 'SIN AIRE': { const u = .5 + .5 * Math.sin(T * 7); return {linea: '#ff5a4a', l: (n, N) => ({x: -(n - (N - 1) / 2) * 6 * u, s: 1 - .08 * u, c: n > 2 ? '#ff9a8c' : undefined})}; }
    case 'NO ES EL\nVENENO': return {linea: '#ffd23c', l: (n, N, r) => r ? {c: '#c8ff9a'} : {}};
    case 'ES SU\nCUERPO': return {linea: '#ff5a4a', l: (n, N, r) => r ? {s: 1 + .08 * Math.max(0, Math.sin(T * 9)), c: '#ff9a8c'} : {}};
    case 'SE\nCIERRA': { const u = sal((q - .1) / .8); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 17 * u, c: '#ff9a8c'} : {}}; }
    case 'BAJA LA\nPRESIÓN': { const u = lin(q, .1, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: 8 * n * u, c: '#ff9a8c'} : {}}; }
    case 'MINUTOS': { const i = Math.floor(q * 7); return {linea: '#ff5a4a', l: n => n < i ? {c: '#ff8a7a'} : {}}; }
    case '1. ALEJARLO': { const u = lin(q, .1, d); return {linea: '#45e39b', l: n => n > 1 ? {x: 26 * u} : {}}; }
    case '2. ADRENALINA': return {linea: '#ffd23c', l: n => n > 1 ? {y: -12 * Math.max(0, Math.sin(T * 12 - n)), c: '#ffe08a'} : {}};
    case 'MUSLO\nPOR FUERA': return {linea: '#45e39b', l: (n, N, r) => r ? {c: '#8ff0c0'} : {}};
    case 'ABRE\nEL PASO': { const u = sal((q - .1) / .8); return {linea: '#45e39b', l: (n, N, r) => r ? {} : {x: (n - (N - 1) / 2) * 20 * u, c: '#8ff0c0'}}; }
    case 'SUBE LA\nPRESIÓN': { const u = lin(q, .1, d); return {linea: '#45e39b', l: (n, N, r) => r ? {y: -6 * n * u, c: '#8ff0c0'} : {}}; }
    case 'PERO\nSE ACABA': { const u = lin(q, .2, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: u > n / N ? '#8a7488' : '#ff9a8c'} : {}}; }
    case '3. LLAMAR': return {linea: '#45e39b', l: n => n > 1 ? {r: 7 * Math.sin(T * 34) * (Math.sin(T * 6) > 0 ? 1 : 0)} : {}};
    case '4. ACOSTADO': { const u = sal((q - .3) / .5); return {linea: '#45e39b', l: n => n > 1 ? {r: -12 * u * (1 - lin(q, 1, 1.3)), c: '#8ff0c0'} : {}}; }
    case 'O SENTADO': return {linea: '#45e39b'};
    case 'SIN\nCAMINAR': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c'} : {}};
    case 'PASTILLA\nY ESPERAR': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: '#ff9a8c', y: 6 * Math.sin(T * 2.6 - n * .5)} : {}};
    case 'CALMA LA\nPICAZÓN': { const u = Math.exp(-q * 2.2); return {linea: '#ffd23c', l: (n, N, r) => r ? {x: 7 * u * Math.sin(T * 46 + n * 2)} : {}}; }
    case 'NO ABRE LA\nGARGANTA': return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: -(n - (N - 1) / 2) * 7, c: '#ff9a8c'} : {}};
    case 'VA AL\nHOSPITAL': return {linea: '#45e39b', l: (n, N, r) => r ? {c: '#8ff0c0'} : {}};
    case 'PUEDE\nVOLVER': { const u = Math.exp(-Math.abs(q - 1.1) * 4); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: -22 * u * Math.sin((n + 1) / (N + 1) * Math.PI), c: '#ff9a8c'} : {}}; }
    case 'RESPIRA\nMEJOR': { const u = .5 + .5 * Math.sin(q * 6); return {linea: '#45e39b', l: (n, N) => ({x: (n - (N - 1) / 2) * 7 * u, c: '#b6f7d8'})}; }
    case '¿SABRÍAS\nUSARLA?': return {linea: '#ffd23c'};
    // anestesista
    case 'NO RESPIRA': { const u = .5 + .5 * Math.sin(T * 5); return {linea: '#ff5a4a', l: n => n > 2 ? {y: 5 * u, c: '#ff9a8c'} : {}}; }
    case 'SIN FUERZA': { const u = sal((q - .4) / 1); return {linea: '#ffd23c', l: n => n > 3 ? {y: 7 * u * (n - 3), r: 5 * u * (n % 2 ? 1 : -1)} : {}}; }
    case 'DEPENDE\nDE TI': return {linea: '#ff5a4a', l: (n, N, r) => r ? {s: 1 + .08 * Math.max(0, Math.sin(T * 8)), c: '#ff9a8c'} : {}};
    case 'UN TUBO': { const u = lin(q, 0, .7); return {linea: '#ffd23c', l: n => n > 2 ? {x: -70 * (1 - u)} : {}}; }
    case 'NO ENTRA': { const u = Math.abs(Math.sin(q * 6)); return {linea: '#ff5a4a', l: n => n > 2 ? {x: 12 * u, c: '#ff9a8c'} : {}}; }
    case 'MASCARILLA': return {linea: '#ffd23c', l: n => ({y: 5 * Math.sin(T * 5 - n * .4)})};
    case 'NO PASA': { const u = Math.abs(Math.sin(q * 6)); return {linea: '#ff5a4a', l: n => n > 2 ? {x: 12 * u, c: '#ff9a8c'} : {}}; }
    case 'CEREBRO:\nMINUTOS': { const i = Math.floor(q * 3.2); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: n < i ? '#8a86b0' : '#ff9a8c'} : {}}; }
    case '1. DECIRLO': return {linea: '#45e39b', l: n => n > 2 ? {s: 1 + .12 * Math.max(0, Math.sin(T * 9 - n * .7)), c: '#8ff0c0'} : {}};
    case 'CAMBIA\nLA SALA': { const u = 1 - sal(q / .6); return {linea: '#45e39b', l: (n, N, r) => ({x: (r ? 1 : -1) * 60 * u})}; }
    case 'ÚLTIMO\nPLAN': return {linea: '#ffd23c', l: (n, N, r) => r ? {c: '#ffe08a', s: 1.06} : {}};
    case '2. PUNTO\nBLANDO': { const u = Math.max(0, Math.sin(T * 4)); return {linea: '#45e39b', l: (n, N, r) => r ? {y: 12 * u * Math.exp(-((n - (N - 1) / 2) ** 2) / 2), c: '#ffe08a'} : {}}; }
    case 'BAJO\nLA NUEZ': return {linea: '#45e39b', l: (n, N, r) => r ? {c: '#ffe08a'} : {}};
    case '3. CORTE': { const u = sal((q - .5) / .3); return {linea: '#45e39b', l: n => n > 2 ? {y: (n % 2 ? 1 : -1) * 4 * u, x: (n > 5 ? 1 : -1) * 6 * u} : {}}; }
    case 'UNA GUÍA': return {linea: '#45e39b', l: n => n > 3 ? {c: '#ffe08a', y: 5 * Math.sin(T * 6 - n)} : {}};
    case 'EL TUBO': { const u = lin(q, 0, .7); return {linea: '#45e39b', l: n => n > 2 ? {y: -50 * (1 - u)} : {}}; }
    case 'PASA EL\nOXÍGENO': return {linea: '#45e39b', l: (n, N, r) => r ? {y: 6 * Math.sin(T * 5 - n * .8), c: '#9fe8ff'} : {}};
    case 'INSISTIR': { const u = Math.abs(Math.sin(q * 5.3)); return {linea: '#ff5a4a', l: () => ({x: 14 * u, c: '#ff9a8c'})}; }
    case '¿INSISTIR?': return {linea: '#ffd23c'};
    case 'GASTA\nOXÍGENO': { const u = lin(q, .2, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: n >= N * (1 - u) ? '#7a769c' : '#9fe8ff'} : {}}; }
    case 'MUY RARO': return {linea: '#ffd23c'};
    case '1 ENTRE\nMILES': return {linea: '#ffd23c', l: (n, N, r) => !r && n === 0 ? {c: '#ff7a6a', s: 1.12} : {}};
    case 'SE ENTRENA': return {linea: '#45e39b', l: n => ({y: -8 * Math.max(0, Math.sin(T * 7 - n * .6))})};
    case '¿CUÁNDO\nPARAR?': return {linea: '#ffd23c'};
    // piloto
    case 'SIN\nMOTORES': { const u = sal((q - .4) / .9); return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: n < N * u ? '#8a86b0' : '#ff9a8c'} : {}}; }
    case '10.000 M': return {linea: '#45e39b', l: n => ({y: 6 * Math.sin(T * 2.4 - n * .5)})};
    case '+300\nPERSONAS': return {linea: '#ffd23c', l: (n, N, r) => r ? {y: -9 * Math.max(0, Math.sin(T * 7 - n * .7))} : {c: '#ffe08a'}};
    case 'NO CAE ASÍ': { const u = lin(q, .2, 1.2); return {linea: '#ff5a4a', l: n => n > 2 && n < 7 ? {y: 34 * u * u, r: 10 * u * (n % 2 ? 1 : -1), c: '#ff9a8c'} : {}}; }
    case 'PLANEA': return {linea: '#45e39b', l: (n, N) => ({y: 6 * (n - N / 2) + 5 * Math.sin(T * 3 - n * .5), r: 4, c: '#8ff0c0'})};
    case 'PIERDE\nALTURA': { const u = lin(q, .1, d); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: 7 * n * u, c: '#ff9a8c'} : {}}; }
    case '20 MINUTOS': { const i = Math.floor(q * 6); return {linea: '#ff5a4a', l: n => n > 2 && n < 3 + i ? {c: '#8a86b0'} : {}}; }
    case 'VELOCIDAD\nEXACTA': { const u = 1 - sal(q / 1.1); return {linea: '#45e39b', l: (n, N, r) => r ? {c: '#8ff0c0'} : {x: 22 * u * Math.sin(T * 9)}}; }
    case 'SIN\nENERGÍA': return {linea: '#ff5a4a', l: (n, N, r) => r ? {c: Math.sin(T * 31 + n * 2) > lin(q, .1, 1.2) * 2 - 1 ? '#ffe08a' : '#6a668e'} : {}};
    case 'UNA HÉLICE': return {linea: '#45e39b', l: n => n > 3 ? {y: 7 * Math.sin(T * 10 - n), r: 6 * Math.cos(T * 10 - n), c: '#ffe08a'} : {}};
    case 'EL VIENTO': { const u = 1 - sal(q / .6); return {linea: '#45e39b', l: n => n > 2 ? {x: 60 * u + 4 * Math.sin(T * 8 - n), c: '#9fe8ff'} : {}}; }
    case 'DA\nENERGÍA': return {linea: '#45e39b', l: (n, N, r) => r ? {c: n < N * lin(q, .1, .7) ? '#ffe08a' : '#6a668e'} : {}};
    case 'MANDOS': return {linea: '#45e39b'};
    case 'MAYDAY': return {linea: '#ff5a4a', l: n => ({s: 1 + .10 * Math.max(0, Math.sin(T * 9 - n * .5)), c: '#ff9a8c'})};
    case '¿ENCIENDE?': return {linea: '#ffd23c', l: n => ({c: Math.sin(T * 24 + n * 2) > .2 ? '#ffe08a' : '#8a86b0'})};
    case 'UNA PISTA': return {linea: '#45e39b'};
    case 'UN SOLO\nINTENTO': return {linea: '#ff5a4a', l: (n, N, r) => r ? {s: 1 + .07 * Math.max(0, Math.sin(T * 9)), c: '#ff9a8c'} : {}};
    case 'EL ERROR:\nSUBIR LA NARIZ': { const u = sal((q - .7) / .9); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: -2.6 * (n - N / 2) * u, c: '#ff9a8c'} : {}}; }
    case 'SE\nFRENA': { const u = 1 - sal(q / 1); return {linea: '#ff5a4a', l: (n, N, r) => r ? {x: -60 * u, c: '#ff9a8c'} : {}}; }
    case 'EL AIRE SE\nDESPEGA': { const u = lin(q, .2, 1.1); return {linea: '#ff5a4a', l: (n, N, r) => r ? {y: u * 9 * Math.sin(T * 11 + n * 2), r: u * 8 * Math.sin(T * 9 + n), c: '#ff9a8c'} : {}}; }
    case 'CAE': { const u = lin(q, .15, d); return {linea: '#ff5a4a', l: n => ({y: 40 * u * u * (1 + n * .4), c: '#ff9a8c'})}; }
    case '¿MUY ALTO?': return {linea: '#ffd23c', l: n => ({y: -10 * sal(q / .6)})};
    case 'DAR\nVUELTAS': return {linea: '#45e39b', l: (n, N, r) => r ? {y: 9 * Math.sin(T * 6 - n * .8), x: 5 * Math.cos(T * 6 - n * .8), c: '#8ff0c0'} : {}};
    case '¿IMPOSIBLE?': return {linea: '#ffd23c'};
    case 'AÑO 2001': return {linea: '#ffd23c', l: n => n > 3 ? {c: '#ffe08a'} : {}};
    case '306\nPERSONAS': return {linea: '#ffd23c', l: (n, N, r) => r ? {} : {c: '#ffe08a'}};
    case '19 MINUTOS\nPLANEANDO': return {linea: '#45e39b', l: (n, N, r) => r ? {y: 6 * Math.sin(T * 3 - n * .5), c: '#8ff0c0'} : {}};
    case 'TODOS\nVIVOS': return {linea: '#45e39b', l: (n, N, r) => ({y: -14 * Math.max(0, Math.sin(T * 7 - n * .7 - r)), c: r ? '#8ff0c0' : undefined})};
    case '¿HABRÍAS\nMANTENIDO\nLA CALMA?': return {linea: '#ffd23c'};
  }
  return {};
};
export const Letra: React.FC<P> = ({T, a, b, t, y = 400, x = 460, s = 118, c = '#fff', sub, fijo, claro}) => {
  if (T < a || T > b) return null;
  const f = 1 - lin(T, b - .14, b), L = [...t.split('\n').map(l => ({l, k: 1})), ...(sub ? [{l: sub, k: .62}] : [])], id = fijo ? 'fijo' : t;
  let yy = 0;
  if (ESTILO === 1) return <g transform={`translate(${x} ${y - 30})`} opacity={f}>{L.map(({l, k}, i) => {
    const z = s * k * .92, w = ancho(fijo ? '00 s' : l, `${z}px Anton`, 2) + z * .62, h = z * 1.34, cy = yy; yy += h * (k < 1 ? .9 : .97) - (L[i + 1]?.k === .62 ? z * .12 : 0);
    const e = resorte(T, a + i * .1, 10, 13), g = rnd(id + 'g' + i, -2.6, 2.6), papel = k < 1 ? '#16324a' : c === ENF ? '#ffc94d' : c === PEL ? '#e8503f' : '#f6ecd8', tinta = k < 1 || c === PEL ? '#fff6e4' : '#14283a';
    return <g key={i} transform={`translate(${rnd(id + 'x' + i, -16, 16) + (1 - e) * (i % 2 ? 260 : -260)} ${cy}) rotate(${g + (1 - e) * (i % 2 ? 9 : -9)})`} opacity={lin(T, a + i * .1, a + i * .1 + .07)}>
      <path d={tira(w, h, id + i)} transform="translate(7 13)" fill="#05060f" opacity={.42} /><path d={tira(w, h, id + i)} fill={papel} /><path d={`M${-w / 2 + 8} ${h / 2 - 7}H${w / 2 - 2}`} stroke="#000" opacity={.1} strokeWidth={7} />
      <text textAnchor="middle" y={z * .41} fontSize={z} fontFamily="Anton" letterSpacing={2} fill={tinta}>{l}</text></g>; })}</g>;
  if (ESTILO === 2) return <g transform={`translate(${x} ${y}) rotate(-4)`} opacity={f} style={{filter: 'drop-shadow(0 5px 3px rgba(5,6,15,.75)) drop-shadow(0 0 22px rgba(5,6,15,.55))'}}>{L.map(({l, k}, i) => {
    const z = s * k * 1.08, w = ancho(l, `${z}px "Permanent Marker"`), cy = yy; yy += z * (L[i + 1]?.k === .62 ? .95 : .98);
    const u = lin(T, a + i * .14, a + i * .14 + .26), r = lin(T, a + i * .14 + .2, a + i * .14 + .42), q = `pin${id}${i}`.replace(/\W/g, ''), ul = i === t.split('\n').length - 1 && !sub && !fijo;
    return <g key={i}><clipPath id={q}><rect x={-w / 2 - 30} y={cy - z * 1.2} width={(w + 60) * (fijo ? 1 : u)} height={z * 1.7} /></clipPath><text clipPath={`url(#${q})`} textAnchor="middle" y={cy} fontSize={z} fontFamily="Permanent Marker" fill={c === PEL ? '#ff7a5c' : '#fffaf0'}>{l}</text>
      {ul && c !== '#fff' && <path d={`M${-w / 2} ${cy + z * .2}Q${-w * .1} ${cy + z * .08} ${w / 2} ${cy + z * .17}`} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - r} opacity={r > 0 ? 1 : 0} fill="none" stroke={c === PEL ? '#ff7a5c' : '#5fe0d0'} strokeWidth={15} strokeLinecap="round" />}</g>; })}</g>;
  if (ESTILO === 3) { const q = T - a, G = gesto(fijo ? 'cuenta' : t, q, T, b - a); return <g transform={`translate(${x} ${y}) ${G.g ?? ''}`} opacity={f}>{L.map(({l, k}, i) => {
    const z = s * k * 1.1, esp = z * .05, fu = `700 ${z}px "Barlow Condensed"`, w = ancho(fijo ? '00 s' : l, fu, esp), wl = ancho(l, fu, esp), cy = yy, last = i === L.length - 1; yy += z * (L[i + 1]?.k === .62 ? .82 : .96);
    const r = 1 - (1 - lin(T, a + .08, a + .42)) ** 3, col = c === PEL ? '#ff5a4a' : G.linea ?? '#5fe0d0', R = (w + 24) / 2, des = t.split('\n').slice(0, i).join('').length;
    return <g key={i}><g style={{filter: claro ? 'drop-shadow(0 4px 4px rgba(10,20,50,.7)) drop-shadow(0 0 34px rgba(10,30,80,.75))' : 'drop-shadow(0 3px 5px rgba(5,6,15,.8)) drop-shadow(0 0 30px rgba(5,6,15,.6))'}} opacity={lin(T, a + i * .1, a + i * .1 + .1)}>{[...l].map((ch, n) => { const m = G.l?.(n, l.length, i, des + n) ?? {}, cx = -wl / 2 + ancho(l.slice(0, n), fu, esp) + ancho(ch, fu) / 2 + esp / 2;
      return <text key={n} transform={`translate(${cx + (m.x ?? 0)} ${cy + (m.y ?? 0)}) rotate(${m.r ?? 0} 0 ${-z * .36}) scale(${m.s ?? 1})`} opacity={m.o ?? 1} textAnchor="middle" fontSize={z} fontFamily="Barlow Condensed" fontWeight={700} fill={m.c ?? '#fff'} {...(claro ? {stroke: '#14264a', strokeWidth: z * .13, strokeLinejoin: 'round' as const, paintOrder: 'stroke'} : {})}>{ch}</text>; })}
      {last && !G.sinLinea && <g transform={`translate(0 ${cy + z * .2})`}><rect x={-R * r} width={(R * 2 + (G.flecha ?? 0)) * r} height={10} rx={5} fill={col} />{!!G.flecha && <path d="M-30 -21L0 5L-30 31" transform={`translate(${-R * r + (R * 2 + G.flecha) * r} 0)`} fill="none" stroke={col} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}</g>}</g></g>; })}</g>; }
  return null;
};
/** con {solo: 1} se exportan únicamente las letras, con fondo transparente, para ponerlas sobre el video ya hecho (letras.sh) */
export const SOLO = !!(getInputProps() as {solo?: number}).solo;
export const soloLetras = (svg: React.ReactElement<{children?: React.ReactNode}>, tipos: unknown[]) => !SOLO ? svg : React.cloneElement(svg, {}, React.Children.toArray(svg.props.children).filter(h => React.isValidElement(h) && tipos.includes(h.type)));

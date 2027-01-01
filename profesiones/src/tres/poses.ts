import {lerp} from '../kit';
import {lin, paso} from '../film';
import {Cam, cn, cv, mz} from '../marinero/Toma';
import {Cara, Pose, V3} from './persona';
/** Posturas comunes para los videos en 3D. */
const S = Math.sin, CO = Math.cos; export {cn, cv, mz, lin, paso, lerp};
export const parpa = (T: number, f = 0) => ((T + f) % 2.8) < .13 ? 1 : 0;
export const cam = (T: number, c: [number, V3][], a: [number, V3][], r: [number, number][], fov = 46): Cam => ({p: cv(T, c), a: cv(T, a), fov, roll: cn(T, r)});
export const tem = (T: number, a: number) => a * (S(T * 37) + .6 * S(T * 53 + 1));
export const parado = (T: number, pos: V3, giro: number, cara: Cara = {}, q: Partial<Pose> = {}): Pose => ({pos, giro, columna: [1.5, 0, 1.2 * S(T * 1.3 + pos[0])], cabeza: [0, 2 * S(T * .9), 1.5 * S(T * 1.7)], mI: [.33, .93, .10], mD: [-.33, .93, .10], cara: {ceja: .3, blink: parpa(T, pos[0]), ...cara}, ...q});
/** correr en el lugar o avanzando: v = pasos por segundo */
export const corre3 = (T: number, pos: V3, giro: number, v = 2.6, cara: Cara = {}, q: Partial<Pose> = {}): Pose => { const u = T * v * Math.PI, c = CO(u), pie = (k: number): V3 => [.11, .09 + Math.max(0, S(u + k)) * .34, CO(u + k) * .46 - .04], a = pie(0), b = pie(Math.PI); return {pos: [pos[0], pos[1] + .05 * Math.abs(S(u)), pos[2]], giro, cadera: [0, -.07, 0], columna: [14, 8 * c, 0], cabeza: [-10, -6 * c, 0], pI: a, pD: [-b[0], b[1], b[2]], tobI: a[1] > .12 ? 30 : 0, tobD: b[1] > .12 ? 30 : 0, mI: [.24, 1.12 - .10 * c, .18 - .30 * c], mD: [-.24, 1.12 + .10 * c, .18 + .30 * c], manoI: 'manoG', manoD: 'manoG', codoI: [.7, -.4, -1], codoD: [-.7, -.4, -1], cara: {ceja: .9, boca: .35 + .15 * S(u), blink: parpa(T), ...cara}, ...q}; };
export const camina3 = (T: number, pos: V3, giro: number, v = 1.7, cara: Cara = {}, q: Partial<Pose> = {}): Pose => { const u = T * v * Math.PI, c = CO(u), pie = (k: number): V3 => [.11, .09 + Math.max(0, S(u + k)) * .12, CO(u + k) * .30], a = pie(0), b = pie(Math.PI); return {pos: [pos[0], pos[1] + .02 * Math.abs(S(u)), pos[2]], giro, cadera: [0, -.03, 0], columna: [4, 5 * c, 0], cabeza: [-2, -3 * c, 0], pI: a, pD: [-b[0], b[1], b[2]], mI: [.32, .96, .08 - .18 * c], mD: [-.32, .96, .08 + .18 * c], cara: {ceja: .3, blink: parpa(T), ...cara}, ...q}; };
/** sentado: alto del asiento = cuánto baja la cadera */
export const sentado = (pos: V3, giro: number, baja = .42, q: Partial<Pose> = {}): Pose => ({pos, giro, cadera: [0, -baja, 0], pI: [.13, .09, .40], pD: [-.13, .09, .40], rodI: [.15, .6, 1], rodD: [-.15, .6, 1], mI: [.20, .62, .30], mD: [-.20, .62, .30], ...q});

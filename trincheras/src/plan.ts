/** Duración de cada plano en segundos. Los cortes siguen la voz sin silencios (ver silencios.py y sonido.py). */
export const PLAN: [string, number][] = [
  ['01 botas en el barro', 3.2], ['02 trinchera 1914', 5.95], ['03 mapa del frente', 4.1], ['04 corte de trinchera', 4.65], ['05 zoom al pie', 2.35], ['06 vasos se cierran', 3.8],
  ['07 nervios se apagan', 3.8], ['08 cara sin dolor', 3.55], ['09 presión de la bota', 4.3], ['10 tejido en riesgo', 4.4], ['11 vuelve la sangre', 4.2], ['12 hospital', 5.65],
  ['13 medias secas', 2.2], ['14 mojado / seco', 6.65], ['15 frotarse de a dos', 4.65], ['16 falta castigada', 3.65], ['17 74.711', 4.9], ['18 agua sube', 7.5],
];
export const TOTAL_S = PLAN.reduce((a, s) => a + s[1], 0);

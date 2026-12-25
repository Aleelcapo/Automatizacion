// Gráficos 2D: subtítulos palabra por palabra, placas de datos, electrocardiograma, flashes, fundidos.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import timing from './timing.json';

const FONT = `
@font-face { font-family: 'PoppinsX'; font-style: italic; font-weight: 900; src: url('${staticFile('fonts/poppins-latin-900-italic.woff2')}') format('woff2'); }
@font-face { font-family: 'PoppinsX'; font-style: italic; font-weight: 900; src: url('${staticFile('fonts/poppins-latin-ext-900-italic.woff2')}') format('woff2'); unicode-range: U+0100-024F; }
@font-face { font-family: 'PoppinsX'; font-style: italic; font-weight: 800; src: url('${staticFile('fonts/poppins-latin-800-italic.woff2')}') format('woff2'); }
`;
export const FontStyle = () => <style>{FONT}</style>;

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9Ñ ]/g, '');
const NUMK: Record<string, string[]> = { '101': ['CIENTO', 'UNO'], '4-0': ['CUATRO', 'CERO'], '22': ['VEINTIDOS'], '16': ['DIECISEIS'], '21': ['VEINTIUN'] };

type W = { s: number; e: number; text: string; key: boolean; beat: number };
const WORDS: W[] = [];
(timing as any).beats.forEach((b: any, bi: number) => {
  const keys = new Set<string>();
  for (const k of b.k as string[]) { (NUMK[k] ?? [k]).forEach((x) => keys.add(norm(x))); }
  for (const [s, e, text] of b.w as [number, number, string][]) {
    for (const part of String(text).split(' ')) WORDS.push({ s, e, text: part.toUpperCase(), key: keys.has(norm(part)), beat: bi });
  }
});
// fragmentos de hasta 3 palabras (corta en cambio de frase o pausa)
type Chunk = { words: W[]; s: number; e: number };
const CHUNKS: Chunk[] = [];
{
  let cur: W[] = [];
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const pause = prev && (w.s - prev.e > 0.28 || w.beat !== prev.beat);
    if (cur.length && (cur.length >= 3 || pause || (cur.some((x) => x.key) && w.key))) { CHUNKS.push({ words: cur, s: cur[0].s, e: 0 }); cur = []; }
    cur.push(w);
  });
  if (cur.length) CHUNKS.push({ words: cur, s: cur[0].s, e: 0 });
  CHUNKS.forEach((c, i) => { c.e = i < CHUNKS.length - 1 ? Math.min(CHUNKS[i + 1].s, c.words[c.words.length - 1].e + 0.6) : c.words[c.words.length - 1].e + 0.8; });
}

const pop = (d: number, dur = 0.16) => { if (d < 0) return 0; const k = Math.min(1, d / dur); return 1 + 0.35 * Math.sin(k * Math.PI) * (1 - k * 0.3) - (1 - k) * 0.6; };

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.s - 0.03 && t < x.e);
  if (!c) return null;
  return (
    <div style={{ position: 'absolute', top: 1920 * 0.18 - 70, left: 60, right: 60, textAlign: 'center', fontFamily: 'PoppinsX', fontStyle: 'italic', fontWeight: 900, lineHeight: 1.05 }}>
      {c.words.map((w, i) => {
        const d = t - w.s + 0.03; if (d < 0) return null;
        const sc = pop(d, w.key ? 0.2 : 0.12);
        return (
          <span key={i} style={{
            display: 'inline-block', margin: '0 12px', fontSize: w.key ? 96 : 78, color: w.key ? '#ffd230' : '#ffffff',
            transform: `scale(${sc})`, transformOrigin: '50% 70%',
            textShadow: '0 6px 0 #5a0a0e, 0 0 3px #3a0508, 4px 4px 0 #5a0a0e, -2px 2px 0 #5a0a0e, 0 10px 24px rgba(0,0,0,0.55)',
            WebkitTextStroke: w.key ? '2px #7a3a00' : '1.5px #3a0508',
          }}>{w.text}</span>
        );
      })}
    </div>
  );
};

type Plate = { a: number; b: number; kind: 'place' | 'big' | 'clock' | 'badge' | 'name' | 'final'; title: string; sub?: string; from?: number; to?: number; y?: number };
export const PLATES: Plate[] = [
  { a: 4.75, b: 6.5, kind: 'name', title: 'ANTONIO PUERTA', sub: 'SEVILLA · DORSAL 16', y: 1450 },
  { a: 6.7, b: 8.5, kind: 'place', title: 'ABRIL · 2006', y: 1380 },
  { a: 8.62, b: 11.3, kind: 'place', title: 'SEMIFINAL COPA UEFA', sub: 'VS SCHALKE 04', y: 1440 },
  { a: 11.5, b: 13.4, kind: 'clock', title: '', from: 90, to: 101, y: 1250 },
  { a: 18.3, b: 19.6, kind: 'badge', title: 'PRIMERA COPA EUROPEA', y: 1500 },
  { a: 19.7, b: 21.4, kind: 'big', title: '4-0', sub: 'EINDHOVEN · 2006', y: 1350 },
  { a: 21.8, b: 22.8, kind: 'big', title: '21', sub: 'AÑOS', y: 1400 },
  { a: 23.1, b: 27.0, kind: 'place', title: '25 · 08 · 2007', sub: '1ª FECHA · VS GETAFE', y: 1440 },
  { a: 39.4, b: 41.4, kind: 'place', title: 'HOSPITAL VIRGEN DEL ROCÍO', y: 1500 },
  { a: 42.0, b: 44.3, kind: 'place', title: '28 · 08 · 2007', y: 1300 },
  { a: 44.4, b: 45.8, kind: 'big', title: '1984 – 2007', y: 1300 },
  { a: 47.2, b: 50.1, kind: 'place', title: 'DISPLASIA ARRITMOGÉNICA', sub: 'HEREDITARIA · DIFÍCIL DE DETECTAR', y: 1530 },
  { a: 51.95, b: 52.7, kind: 'place', title: 'AITOR', sub: '22 · 10 · 2007', y: 1450 },
  { a: 53.3, b: 55.4, kind: 'badge', title: 'DORSAL 16 RETIRADO', y: 1520 },
  { a: 59.4, b: 61.55, kind: 'badge', title: 'DEA · DESFIBRILADOR', y: 1550 },
  { a: 64.7, b: 66.75, kind: 'final', title: 'ANTONIO PUERTA', sub: '1984 – 2007', y: 1380 },
];

const base: React.CSSProperties = { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: 'PoppinsX', fontStyle: 'italic', fontWeight: 900 };
const shadow = '0 5px 0 #4a080c, 3px 3px 0 #4a080c, 0 8px 20px rgba(0,0,0,0.6)';

export const Plates: React.FC<{ t: number }> = ({ t }) => (
  <>
    {PLATES.filter((p) => t >= p.a && t < p.b).map((p, i) => {
      const d = t - p.a, out = p.b - t;
      const sc = pop(d, 0.22) * (out < 0.15 ? out / 0.15 : 1);
      const y = p.y ?? 1400;
      const wrap: React.CSSProperties = { ...base, top: y, transform: `scale(${sc})`, transformOrigin: '50% 50%' };
      if (p.kind === 'big') return (
        <div key={i} style={wrap}>
          <div style={{ fontSize: 190, color: '#ffd230', textShadow: shadow, WebkitTextStroke: '3px #6a3000', lineHeight: 1 }}>{p.title}</div>
          {p.sub && <div style={{ fontSize: 64, color: '#fff', textShadow: shadow, marginTop: 6 }}>{p.sub}</div>}
        </div>);
      if (p.kind === 'clock') {
        const k = Math.min(1, Math.max(0, (d - 0.15) / 1.2)); const n = Math.round(p.from! + (p.to! - p.from!) * (1 - Math.pow(1 - k, 2)));
        return (
          <div key={i} style={wrap}>
            <div style={{ display: 'inline-block', background: 'linear-gradient(#20242c,#0b0d12)', border: '6px solid #ffd230', borderRadius: 28, padding: '10px 50px', boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}>
              <div style={{ fontSize: 40, color: '#ffd230', letterSpacing: 4 }}>PRÓRROGA</div>
              <div style={{ fontSize: 170, color: '#fff', lineHeight: 1, textShadow: shadow }}>{n}'</div>
            </div>
          </div>);
      }
      if (p.kind === 'badge') return (
        <div key={i} style={wrap}>
          <span style={{ display: 'inline-block', background: 'linear-gradient(#ffe070,#e8a512)', color: '#3a1a00', fontSize: 58, padding: '12px 34px', borderRadius: 16, border: '5px solid #6a3a00', boxShadow: '0 10px 24px rgba(0,0,0,0.55)', transform: 'rotate(-2deg)' }}>{p.title}</span>
        </div>);
      if (p.kind === 'final') return (
        <div key={i} style={wrap}>
          <div style={{ fontSize: 112, color: '#fff', textShadow: shadow }}>{p.title}</div>
          <div style={{ fontSize: 78, color: '#ffd230', textShadow: shadow, WebkitTextStroke: '2px #6a3000' }}>{p.sub}</div>
        </div>);
      // place / name
      return (
        <div key={i} style={wrap}>
          <div style={{ fontSize: p.kind === 'name' ? 92 : 80, color: '#fff', textShadow: shadow }}>{p.title}</div>
          {p.sub && <div style={{ display: 'inline-block', marginTop: 10, background: 'rgba(10,10,14,0.82)', border: '4px solid #ffd230', borderRadius: 14, padding: '6px 26px', fontSize: 50, color: '#ffd230' }}>{p.sub}</div>}
        </div>);
    })}
  </>
);

/** Línea de electrocardiograma en pantalla (normal, o plana a partir de flatAt). */
export const ECG: React.FC<{ t: number; a: number; b: number; flatAt?: number; y?: number; color?: string }> = ({ t, a, b, flatAt = 1e9, y = 1560, color = '#ff3348' }) => {
  if (t < a || t >= b) return null;
  const W = 1080, pts: string[] = [];
  const head = ((t - a) * 520) % (W + 200);
  for (let x = 0; x <= W; x += 4) {
    const tt = t - (W - x) / 520; let dy = 0;
    if (tt < flatAt) { const ph = ((tt % 0.8) + 0.8) % 0.8 / 0.8; if (ph > 0.2 && ph < 0.24) dy = 26; if (ph >= 0.24 && ph < 0.3) dy = -150 * (1 - Math.abs(ph - 0.27) / 0.03); if (ph > 0.3 && ph < 0.34) dy = 40; if (ph > 0.45 && ph < 0.58) dy = -24 * Math.sin((ph - 0.45) / 0.13 * Math.PI); }
    pts.push(`${x},${y + dy}`);
  }
  const op = Math.min(1, (t - a) / 0.2, (b - t) / 0.2);
  const flat = t >= flatAt;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <polyline points={pts.join(' ')} fill="none" stroke={flat ? '#ff2030' : color} strokeWidth={9} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
    </svg>
  );
};

/** Corazón que late (gráfico 2D) para explicar la causa. */
export const Heart: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t >= b) return null;
  const d = t - a; const beat = Math.pow(Math.max(0, Math.sin(t * 7.5 + Math.sin(t * 2.3) * 2)), 8);
  const sc = pop(d, 0.25) * (1 + beat * 0.12) * Math.min(1, (b - t) / 0.2);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(540 1180) scale(${sc * 2.4})`}>
        <path d="M0,60 C-90,0 -70,-70 0,-30 C70,-70 90,0 0,60 Z" fill="#e01e35" stroke="#fff" strokeWidth={6} />
        <path d="M-20,-10 L0,-36 L10,-6 L28,-30" stroke="#ffd230" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const Flash: React.FC<{ t: number; at: number[]; color?: string; dur?: number; max?: number }> = ({ t, at, color = '#fff', dur = 0.22, max = 0.85 }) => {
  const k = Math.max(0, ...at.map((a) => (t >= a && t < a + dur ? 1 - (t - a) / dur : 0)));
  if (k <= 0) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity: k * max }} />;
};

export const Fade: React.FC<{ t: number; end: number }> = ({ t, end }) => {
  const k = Math.max(t < 0.35 ? 1 - t / 0.35 : 0, t > end - 0.7 ? (t - (end - 0.7)) / 0.7 : 0);
  if (k <= 0) return null;
  return <AbsoluteFill style={{ backgroundColor: '#000', opacity: Math.min(1, k) }} />;
};

// Planos, cámara y gráficos sincronizados con la voz (timing.json).
import { THREE, v3, lv, sstep, ease, clamp, lerp, phone } from './engine.js';
import { POSES } from './person.js';

export function buildStory(T, E) {
  const beat = id => T.beats.find(b => b.id === id);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '');
  const w = (id, txt, n = 0) => {
    const b = beat(id); let k = 0;
    for (const x of b.w) if (norm(x[2]) === norm(txt)) { if (k === n) return x[0]; k++; }
    k = 0; for (const x of b.w) if (norm(x[2]).startsWith(norm(txt))) { if (k === n) return x[0]; k++; }
    throw new Error('word not found ' + id + ' ' + txt);
  };
  const S = id => beat(id).s;
  const END = T.dur;
  const PRE = 2 / 30; // los cortes llegan 2 fotogramas antes de la palabra

  // ---------- cámaras ----------
  const cam = (p0, l0, p1, l1, fov0 = 40, fov1, roll = 0) => (u) => ({ pos: lv(p0, p1, sstep(u)), look: lv(l0, l1, sstep(u)), fov: lerp(fov0, fov1 ?? fov0 * 0.94, sstep(u)), roll });

  // teléfonos del estudio
  const st = E.studio;
  const phL = phone(st.starTex), phR = phone(st.ghostTex);
  phL.position.set(0.19, 1.34, 0.5); phL.rotation.set(-0.35, 0.2, 0.08);
  phR.position.set(-0.19, 1.34, 0.5); phR.rotation.set(-0.35, -0.2, -0.08);
  st.player.root.add(phL, phR);
  const offTex = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 4, height: 4 }));

  const hitTimes = [w('juicio', 'dieciocho'), w('juicio', 'seis')];

  const SHOTS = [
    { a: 0, b: w('hook', 'acabo'), env: 'stadium', set(e, t, u) {
      e.variant('night'); e.player.setKit(0xf07a1a, 0xffffff, 0xf07a1a, null); e.player.setFace('shout');
      const z = lerp(-6, 1.2, ease(u * 1.1)); e.player.at(0, 0, z, 0); e.player.pose(POSES.armsWide(t)); e.player.root.position.y = 0;
      e.ball.position.set(3, 0.11, -14); e.rival.root.visible = false; e.confetti.visible = false; e.trophy.visible = false;
    }, cam: cam(v3(0.6, 0.55, 5.2), v3(0, 1.0, 0), v3(0.3, 0.7, 4.0), v3(0, 1.1, 0), 42, 36, -0.04) },

    { a: w('hook', 'acabo'), b: S('nino'), env: 'cell', set(e, t) { e.player.pose(POSES.sit(t)); e.player.setFace('sad'); },
      cam: cam(v3(0.5, 1.35, 4.6), v3(-0.5, 0.9, -0.8), v3(0.2, 1.25, 3.4), v3(-0.6, 0.95, -0.8), 40, 34) },

    { a: S('nino'), b: w('nino', 'entro'), env: 'street', set(e, t) {
      e.kid.at(-0.5, 0, 2.2, 0.35); e.kid.pose(POSES.juggle(t + Math.PI / 14)); e.kid.setFace('smile');
      const bp = new THREE.Vector3(0.0, 0, 0.32).applyAxisAngle(v3(0, 1, 0), 0.35);
      e.ball.position.set(-0.5 + bp.x - 0.05, 0.28 + 0.75 * Math.abs(Math.sin(t * 3.5)), 2.2 + bp.z);
    }, cam: cam(v3(1.8, 1.0, 6.4), v3(-0.4, 1.2, 1.5), v3(1.2, 0.9, 5.2), v3(-0.4, 1.0, 1.8), 44, 40) },

    { a: w('nino', 'entro'), b: S('fuera'), env: 'training', set(e, t, u) {
      e.coach.root.visible = false; e.pro.root.visible = false; e.kid.root.visible = true;
      const z = lerp(-4, 2.5, u); e.kid.at(0, 0, z, 0); e.kid.pose(POSES.run(t, 0.9)); e.kid.setFace('smile');
      e.ball.position.set(0.1, 0.11, z + 0.55); e.ball.rotation.x = t * 12;
    }, cam: cam(v3(2.2, 0.8, 5.5), v3(0, 0.9, 0), v3(1.4, 0.8, 5.8), v3(0, 0.8, 2.0), 40, 36) },

    { a: S('fuera'), b: S('ascenso'), env: 'training', set(e, t) {
      e.coach.root.visible = true; e.pro.root.visible = false; e.kid.root.visible = true;
      e.coach.at(0.55, 0, -0.4, -0.9); e.coach.pose(POSES.point(t)); e.coach.setFace('angry');
      e.kid.at(-0.45, 0, 0.6, 0.6); e.kid.pose(POSES.sad(t)); e.kid.setFace('sad');
      e.ball.position.set(-1.3, 0.11, 1.0);
    }, cam: cam(v3(-0.3, 1.3, 5.6), v3(0.05, 1.05, 0), v3(-0.4, 1.2, 4.9), v3(0.0, 1.05, 0.1), 42, 39) },

    // montaje del ascenso
    { a: S('ascenso'), b: w('ascenso', 'spartak'), env: 'training', set(e, t, u) {
      e.coach.root.visible = false; e.kid.root.visible = false; e.pro.root.visible = true;
      e.pro.setKit(0xd8262e, 0xffffff, 0xd8262e, null);
      const x = lerp(-3, 2, u); e.pro.at(x, 0, 0, Math.PI / 2 - 0.3); e.pro.pose(POSES.run(t)); e.pro.setFace('neutral');
      e.ball.position.set(x + 0.55, 0.11, 0.15); e.ball.rotation.z = -t * 12;
    }, cam: (u) => { const x = lerp(-3, 2, u); return { pos: v3(x - 0.6, 1.0, 4.6), look: v3(x + 0.2, 0.95, 0), fov: 40, roll: 0.03 }; } },

    { a: w('ascenso', 'spartak'), b: w('ascenso', 'campeon'), env: 'stadium', set(e, t, u) {
      e.variant('snow'); e.player.setKit(0xffffff, 0xffffff, 0xd31d2a, { base: '#d31d2a', band: '#ffffff', type: 'hoop' }); e.player.setFace('shout');
      e.player.at(0, 0, 0, 0.5); e.player.pose(POSES.kick(u * 1.5)); e.trophy.visible = false; e.confetti.visible = false;
      const kb = clamp((u * 1.5 - 0.35) / 0.65);
      e.ball.position.set(0.15 + kb * 3, 0.11 + Math.sin(kb * Math.PI) * 1.8 * (kb > 0 ? 1 : 0), 0.45 - kb * 14);
    }, cam: cam(v3(1.6, 0.6, 3.6), v3(0, 0.9, 0), v3(1.9, 0.6, 3.1), v3(0, 1.0, -0.5), 42, 38, 0.05) },

    { a: w('ascenso', 'campeon'), b: w('ascenso', 'cincuenta'), env: 'stadium', set(e, t) {
      e.variant('snow'); e.player.setFace('shout'); e.player.at(0, 0, 0, 0); e.player.pose(POSES.trophy(t));
      if (e.trophy.parent !== e.player.root) e.player.root.add(e.trophy);
      e.trophy.visible = true; e.trophy.position.set(0, 2.25, 0.1); e.confetti.visible = true; e.ball.position.set(9, 0, 9);
    }, cam: cam(v3(0, 1.1, 4.2), v3(0, 1.6, 0), v3(0, 0.9, 3.4), v3(0, 1.7, 0), 44, 40) },

    { a: w('ascenso', 'cincuenta'), b: w('ascenso', 'y'), env: 'stadium', set(e, t) {
      e.variant('night'); e.trophy.visible = false; e.confetti.visible = false;
      e.player.setKit(0xf07a1a, 0xffffff, 0xf07a1a, { base: '#f07a1a', band: '#f07a1a', type: 'vert', num: '11', numC: '#111' }); e.player.setFace('shout');
      e.player.at(0, 0, 0, Math.PI); e.player.pose(POSES.celebrate(t));
    }, cam: cam(v3(-1.2, 1.0, -3.6), v3(0, 1.4, 0), v3(-0.7, 1.4, -3.2), v3(0, 1.5, 0), 40, 36) },

    { a: w('ascenso', 'y'), b: S('dos'), env: 'stadium', set(e, t, u) {
      e.variant('night'); e.player.setKit(0xffffff, 0xffffff, 0xffffff, { base: '#ffffff', band: '#d0202a', type: 'vert' }); e.player.setFace('shout');
      e.player.at(0, 0, lerp(-1.5, 0.5, ease(u)), 0); e.player.pose(POSES.armsWide(t));
    }, cam: cam(v3(0, 0.6, 5), v3(0, 1, 0), v3(0, 0.75, 3.6), v3(0, 1.05, 0), 46, 38) },

    // dos teléfonos
    { a: S('dos'), b: S('fantasma'), env: 'studio', set(e, t) {
      e.player.at(0, 0, 0, 0); e.player.pose(POSES.phones(t)); e.player.setFace('serious');
      phL.userData.screen.material.map = st.starTex; phR.userData.screen.material.map = st.ghostTex;
    }, cam: cam(v3(0, 1.5, 2.9), v3(0, 1.48, 0.3), v3(0, 1.5, 2.2), v3(0, 1.48, 0.3), 40, 38) },

    { a: S('fantasma'), b: w('fantasma', 'en', 1), env: 'studio', set(e, t) { e.player.pose(POSES.phones(t)); },
      cam: (u) => { const p = phL.getWorldPosition(new THREE.Vector3()); return { pos: v3(p.x + 0.05, p.y + 0.06, p.z + 0.42 - 0.08 * sstep(u)), look: p, fov: 34, roll: 0.06 }; } },

    { a: w('fantasma', 'en', 1), b: S('puerto'), env: 'studio', set(e, t) { e.player.pose(POSES.phones(t)); },
      cam: (u) => { const p = phR.getWorldPosition(new THREE.Vector3()); return { pos: v3(p.x - 0.05, p.y + 0.06, p.z + 0.42 - 0.1 * sstep(u)), look: p, fov: 34, roll: -0.06 }; } },

    // puerto de Amberes
    { a: S('puerto'), b: w('puerto', 'mas'), env: 'port', set(e, t) { e.officer.root.visible = false; e.dog.visible = false; },
      cam: cam(v3(30, 14, 46), v3(-8, 8, -10), v3(22, 11, 40), v3(-10, 8, -10), 46, 42) },

    { a: w('puerto', 'mas'), b: S('fiesta'), env: 'port', set(e, t, u) {
      e.officer.root.visible = true; e.dog.visible = true;
      e.officer.at(3.3, 0, 8.2, -2.3); e.officer.pose(POSES.point(t)); e.officer.setFace('serious');
      e.flash.position.set(2.9, 1.5, 7.8); e.flash.target.position.set(1.6, 0.4, 7.3);
      e.dog.position.set(2.0, 0, 8.4); e.dog.rotation.y = 2.6 + Math.sin(t * 3) * 0.15;
      e.bricks.visible = true;
    }, cam: cam(v3(3.6, 1.8, 12.8), v3(1.2, 0.9, 6.2), v3(3.2, 1.5, 11.4), v3(1.4, 0.8, 6.4), 44, 40) },

    // fiesta
    { a: S('fiesta'), b: S('chats'), env: 'party', set(e, t) {
      const hit = t > w('fiesta', 'apunalo') - S('fiesta');
      e.player.at(-0.55, 0, 1.2, 1.3); e.player.pose(POSES.arguing(t)); e.player.setFace(hit ? 'angry' : 'angry');
      e.cousin.at(0.55, 0, 1.2, -1.3); e.cousin.pose(hit ? POSES.sad(t) : POSES.arguing(t + 1)); e.cousin.setFace(hit ? 'shout' : 'angry');
      const spots = [[-3, -2, 0.5], [-2, -0.3, 0.8], [2.4, -0.6, -0.9], [3.2, -2.2, -0.6], [1.2, -3, 0.2]];
      e.fam.forEach((f, i) => { const [x, z, r] = spots[i]; f.at(x, 0, z, r); f.pose(POSES.idle(t + i)); f.setFace(hit ? 'shout' : 'smile'); });
    }, cam: cam(v3(0.2, 1.5, 5.2), v3(0, 1.3, 1.0), v3(0.1, 1.45, 4.0), v3(0, 1.35, 1.2), 40, 35) },

    // policía descifra
    { a: S('chats'), b: S('juicio'), env: 'dataroom', set(e, t) {
      e.agent.at(0, 0, -1.0, Math.PI); e.agent.pose(POSES.typing(t)); e.hero.visible = t > w('chats', 'fantasma') - S('chats') - PRE;
      if (e.hero.visible) { const k = ease((t - (w('chats', 'fantasma') - S('chats'))) * 5); e.hero.scale.setScalar(0.3 + 0.7 * k); }
    }, cam: cam(v3(1.6, 2.4, 3.2), v3(0, 2.6, -3), v3(0.6, 2.6, 2.4), v3(0, 3.0, -2), 46, 40) },

    // tribunal: en ausencia
    { a: S('juicio'), b: w('juicio', 'dieciocho'), env: 'court', set(e, t) {
      e.defendant.root.visible = false; e.judge.pose(POSES.gavel(0.5)); e.judge.setFace('serious'); e.pros.pose(POSES.idle(t));
    }, cam: cam(v3(0, 2.0, 6.2), v3(0, 1.7, -2), v3(0, 1.8, 5.0), v3(0, 1.6, -2), 46, 42) },

    { a: w('juicio', 'dieciocho'), b: S('dubai'), env: 'court', set(e, t, u, gt) {
      e.defendant.root.visible = false; e.judge.setFace('serious');
      let last = -9; for (const h of hitTimes) if (gt >= h - 0.12) last = h;
      const k = gt - (last - 0.12); e.judge.pose(POSES.gavel(k < 0.6 ? clamp(k / 0.24 * 0.25 + 0.75) % 1 : 0.5));
    }, cam: cam(v3(0.8, 2.7, -0.6), v3(0, 2.45, -4.8), v3(0.5, 2.7, -1.3), v3(0, 2.45, -4.8), 40, 36, 0.03) },

    // Dubái
    { a: S('dubai'), b: w('dubai', 'y'), env: 'dubai', set(e, t, u) {
      const z = lerp(-2, 1.5, u);
      e.player.at(0, 0, z, 0); e.player.pose(POSES.cuffed(t)); e.player.setFace('sad');
      e.cops[0].at(-0.75, 0, z - 0.2, 0); e.cops[0].pose(POSES.walk(t, 0.8)); e.cops[0].setFace('serious');
      e.cops[1].at(0.75, 0, z - 0.2, 0); e.cops[1].pose(POSES.walk(t + 0.3, 0.8)); e.cops[1].setFace('serious');
      e.car.position.set(-3.5, 0, -3); e.car.rotation.y = 0.3; e.plane.visible = false;
    }, cam: cam(v3(0.8, 1.1, 6.5), v3(0, 1.4, 0), v3(0.5, 1.2, 5.6), v3(0, 1.5, 0.5), 44, 40) },

    { a: w('dubai', 'y'), b: S('apelacion'), env: 'dubai', set(e, t, u) {
      e.plane.visible = true; e.plane.position.set(lerp(-60, 50, u), 40 + u * 14, -60); e.plane.rotation.set(0, 0, 0.18);
    }, cam: cam(v3(0, 2, 20), v3(-15, 40, -60), v3(0, 2, 20), v3(20, 48, -60), 50, 46) },

    // apelación
    { a: S('apelacion'), b: w('apelacion', 'la', 1), env: 'court', set(e, t) {
      e.defendant.root.visible = true; e.defendant.at(0, 0, 0.95, Math.PI); e.defendant.pose(POSES.standTalk(t));
      e.defendant.setFace(Math.floor(t * 7) % 2 ? 'talk' : 'serious'); e.judge.pose(POSES.gavel(0.5));
    }, cam: cam(v3(-1.0, 1.65, -2.2), v3(0, 1.6, 0.9), v3(-0.8, 1.68, -1.6), v3(0, 1.62, 0.9), 40, 34) },

    { a: w('apelacion', 'la', 1), b: S('final'), env: 'court', set(e, t) {
      e.defendant.root.visible = true; e.defendant.setFace('sad'); e.defendant.pose(POSES.sad(t));
      e.pros.at(4, 0, -1.6, -0.6); e.pros.pose(POSES.standTalk(t)); e.pros.setFace(Math.floor(t * 7) % 2 ? 'talk' : 'serious');
    }, cam: cam(v3(1.8, 1.6, 2.6), v3(4, 1.5, -1.6), v3(2.4, 1.6, 1.8), v3(4, 1.55, -1.6), 40, 34) },

    // final
    { a: S('final'), b: w('final', 'uno'), env: 'studio', set(e, t) {
      e.player.pose(POSES.phones(t)); e.player.setFace('serious');
      phL.userData.screen.material.map = st.starTex; phR.userData.screen.material.map = st.ghostTex;
    }, cam: cam(v3(0, 1.5, 2.5), v3(0, 1.48, 0.3), v3(0, 1.5, 2.0), v3(0, 1.48, 0.3), 40, 38) },

    { a: w('final', 'uno'), b: w('final', 'el'), env: 'stadium', set(e, t, u) {
      e.variant('night'); e.trophy.visible = false; e.confetti.visible = true;
      e.player.setKit(0xffffff, 0xffffff, 0xffffff, { base: '#ffffff', band: '#d0202a', type: 'vert' }); e.player.setFace('shout');
      e.player.at(0, 0, 0, 0); e.player.pose(POSES.celebrate(t));
    }, cam: cam(v3(0, 1.0, 4.4), v3(0, 1.5, 0), v3(0, 3.2, 7.5), v3(0, 1.4, 0), 40, 46) },

    { a: w('final', 'el'), b: END, env: 'cell', set(e, t) { e.player.pose(POSES.sit(t)); e.player.setFace('sad'); },
      cam: cam(v3(0.1, 1.2, 2.6), v3(-0.6, 1.0, -0.8), v3(0.3, 1.45, 4.8), v3(-0.5, 1.0, -0.8), 34, 40) },
  ];
  for (let i = 0; i < SHOTS.length; i++) { SHOTS[i].a = Math.max(0, SHOTS[i].a - (i ? PRE : 0)); if (i < SHOTS.length - 1) SHOTS[i].b = SHOTS[i + 1].a - (i + 1 < SHOTS.length ? PRE : 0) + PRE; }
  for (let i = 0; i < SHOTS.length - 1; i++) SHOTS[i].b = SHOTS[i + 1].a;

  // ---------- gráficos ----------
  const G = [];
  const add = (k, t0, dur, o = {}) => G.push({ k, t0: t0 - PRE, t1: t0 - PRE + dur, ...o });
  add('chip', w('hook', 'tonelada'), S('nino') - w('hook', 'tonelada'), { text: '+1 TONELADA', x: 0.5, y: 0.72, gold: true });
  add('flash', w('hook', 'acabo'), 0.25);
  add('chip', w('nino', 'amsterdam'), 1.6, { text: 'ÁMSTERDAM · 1992', x: 0.5, y: 0.74 });
  add('chip', w('nino', 'diez'), S('fuera') - w('nino', 'diez'), { text: '10 AÑOS', x: 0.5, y: 0.74 });
  add('stamp', w('fuera', 'echaron'), S('ascenso') - w('fuera', 'echaron'), { text: 'FUERA', x: 0.5, y: 0.7, rot: -0.12 });
  add('chip', S('ascenso'), w('ascenso', 'spartak') - S('ascenso'), { text: 'TWENTE', x: 0.5, y: 0.74 });
  add('chip', w('ascenso', 'spartak'), w('ascenso', 'campeon') - w('ascenso', 'spartak'), { text: 'SPARTAK · MOSCÚ', x: 0.5, y: 0.74 });
  add('chip', w('ascenso', 'campeon'), w('ascenso', 'cincuenta') - w('ascenso', 'campeon'), { text: 'CAMPEÓN · 2017', x: 0.5, y: 0.76, gold: true });
  add('counter', w('ascenso', 'cincuenta'), w('ascenso', 'y') - w('ascenso', 'cincuenta'), { to: 50, suffix: '', sub: 'PARTIDOS CON HOLANDA', x: 0.5, y: 0.72 });
  add('chip', w('ascenso', 'y'), S('dos') - w('ascenso', 'y'), { text: 'AJAX · 2019', x: 0.5, y: 0.76 });
  add('stamp', w('fantasma', 'fantasma'), S('puerto') - w('fantasma', 'fantasma'), { text: '«FANTASMA»', x: 0.5, y: 0.78, rot: -0.08 });
  add('chip', w('puerto', 'amberes'), w('puerto', 'mas') - w('puerto', 'amberes'), { text: 'AMBERES · 2020', x: 0.5, y: 0.74 });
  add('counter', w('puerto', 'mil'), S('fiesta') - w('puerto', 'mil'), { to: 1350, suffix: ' KG', sub: 'DE COCAÍNA', x: 0.5, y: 0.74 });
  add('burst', w('fiesta', 'apunalo'), 0.45, { x: 0.5, y: 0.55 });
  add('flash', w('fiesta', 'apunalo'), 0.18);
  add('stamp', w('chats', 'fantasma'), S('juicio') - w('chats', 'fantasma'), { text: 'DESCIFRADO', x: 0.5, y: 0.76, rot: -0.1 });
  add('stamp', w('juicio', 'ausencia'), w('juicio', 'dieciocho') - w('juicio', 'ausencia'), { text: 'EN AUSENCIA', x: 0.5, y: 0.72, rot: -0.1 });
  add('chip', w('juicio', 'dieciocho'), S('dubai') - w('juicio', 'dieciocho'), { text: '18 MESES', x: 0.5, y: 0.68 });
  add('chip', w('juicio', 'seis'), S('dubai') - w('juicio', 'seis'), { text: '6 AÑOS', x: 0.5, y: 0.78, gold: true });
  add('chip', w('dubai', 'dubai'), w('dubai', 'y') - w('dubai', 'dubai'), { text: 'DUBÁI · 2024', x: 0.5, y: 0.76 });
  add('chip', w('dubai', '2025'), S('apelacion') - w('dubai', '2025'), { text: '2025 → HOLANDA', x: 0.5, y: 0.76 });
  add('chip', w('apelacion', 'fanfarroneaba'), w('apelacion', 'la', 1) - w('apelacion', 'fanfarroneaba'), { text: '«SOLO FANFARRONEABA»', x: 0.5, y: 0.76, small: true });
  add('chip', w('apelacion', 'ocho'), S('final') - w('apelacion', 'ocho'), { text: '8,5 AÑOS', sub: 'PIDE LA FISCALÍA', x: 0.5, y: 0.74, gold: true });
  add('stamp', w('final', 'carcel'), END - w('final', 'carcel'), { text: 'CÁRCEL', x: 0.5, y: 0.74, rot: -0.1 });

  add('speed', 0.0, w('hook', 'acabo') - 0.0);
  add('speed', w('ascenso', 'spartak'), w('ascenso', 'campeon') - w('ascenso', 'spartak'));
  add('speed', w('final', 'uno'), w('final', 'el') - w('final', 'uno'));
  // sacudidas de cámara en impactos
  const KICKS = G.filter(g => g.k === 'stamp' || g.k === 'burst' || (g.k === 'chip' && g.gold)).map(g => g.t0 + PRE);
  G.sort((a, b) => (a.k === 'speed' ? -1 : 0) - (b.k === 'speed' ? -1 : 0));

  // ---------- subtítulos ----------
  const NUM = { diez: '10', dieciseis: '16', cincuenta: '50', dieciocho: '18', seis: '6', ocho: '8' };
  const caps = [];
  for (const b of T.beats) {
    const keys = new Set(b.k.map(norm));
    let words = b.w.map(([s, e, x]) => ({ s, e, x: x.toUpperCase(), key: keys.has(norm(x)) }));
    // unir "mil trescientos cincuenta" -> 1.350
    const ws = [];
    for (let i = 0; i < words.length; i++) {
      const n = norm(words[i].x);
      if (n === 'mil' && words[i + 1] && norm(words[i + 1].x) === 'trescientos') { ws.push({ ...words[i], x: '1.350', key: true, e: words[i + 2].e }); i += 2; continue; }
      if (NUM[n] && !(n === 'seis' && false)) { ws.push({ ...words[i], x: NUM[n], key: words[i].key || true }); continue; }
      ws.push(words[i]);
    }
    // trozos de hasta 3 palabras / 16 letras
    let cur = [];
    const flush = () => { if (cur.length) caps.push(cur); cur = []; };
    for (const x of ws) {
      const len = cur.reduce((a, c) => a + c.x.length + 1, 0) + x.x.length;
      if (cur.length >= 3 || len > 17) flush();
      cur.push(x);
    }
    flush();
  }
  caps.forEach((c, i) => { c.t0 = c[0].s - 0.03; const nx = caps[i + 1]; c.t1 = nx ? Math.min(nx[0].s - 0.03, c[c.length - 1].e + 0.6) : END; });

  return { SHOTS, G, KICKS, caps, END };
}

// ---------- dibujo 2D ----------
const YEL = '#ffd21f';
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function popScale(k) { // 0..1 -> overshoot
  if (k >= 1) return 1; const t = clamp(k); return t < 0.6 ? lerp(0, 1.18, ease(t / 0.6)) : lerp(1.18, 1, (t - 0.6) / 0.4);
}
export function drawOverlay(g, W, H, t, story) {
  const S = H / 1920;
  for (const e of story.G) {
    if (t < e.t0 || t > e.t1) continue;
    const lt = t - e.t0, k = lt / 0.2, out = clamp((e.t1 - t) / 0.12);
    g.save();
    if (e.k === 'flash') { g.globalAlpha = 1 - lt / (e.t1 - e.t0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); continue; }
    g.translate(e.x * W, e.y * H); g.globalAlpha = out;
    if (e.k === 'chip') {
      const s = popScale(k); g.scale(s, s);
      g.font = `900 ${(e.small ? 60 : 92) * S}px Poppins`; const tw = g.measureText(e.text).width;
      const pw = tw + 80 * S, ph = (e.small ? 110 : 150) * S;
      g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * S; g.shadowOffsetY = 8 * S;
      if (e.gold) { const gr = g.createLinearGradient(0, -ph / 2, 0, ph / 2); gr.addColorStop(0, '#ffe47a'); gr.addColorStop(1, '#d99a12'); g.fillStyle = gr; }
      else g.fillStyle = 'rgba(18,19,26,0.92)';
      rr(g, -pw / 2, -ph / 2, pw, ph, 22 * S); g.fill(); g.shadowColor = 'transparent';
      g.lineWidth = 7 * S; g.strokeStyle = e.gold ? '#5a3a05' : '#f4f4f4'; g.stroke();
      g.fillStyle = e.gold ? '#2a1a02' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(e.text, 0, 6 * S);
      if (e.sub) { g.font = `800 ${46 * S}px Poppins`; g.lineWidth = 10 * S; g.strokeStyle = '#111'; g.strokeText(e.sub, 0, ph / 2 + 52 * S); g.fillStyle = '#fff'; g.fillText(e.sub, 0, ph / 2 + 52 * S); }
    } else if (e.k === 'stamp') {
      const s = k < 1 ? lerp(2.4, 1, ease(k)) : 1; g.rotate(e.rot || 0); g.scale(s, s);
      g.globalAlpha = out * clamp(k * 2);
      g.font = `900 ${116 * S}px Poppins`; const tw = g.measureText(e.text).width; const pw = tw + 70 * S, ph = 170 * S;
      g.fillStyle = 'rgba(20,6,6,0.55)'; rr(g, -pw / 2, -ph / 2, pw, ph, 14 * S); g.fill();
      g.lineWidth = 12 * S; g.strokeStyle = '#e3241f'; g.stroke();
      g.fillStyle = '#ff3b30'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.text, 0, 8 * S);
    } else if (e.k === 'counter') {
      const s = popScale(k); g.scale(s, s);
      const v = Math.round(e.to * ease(lt / 0.7));
      const txt = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (e.suffix || '');
      g.font = `900 ${190 * S}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.lineWidth = 26 * S; g.strokeStyle = '#111'; g.strokeText(txt, 0, 0);
      g.fillStyle = YEL; g.fillText(txt, 0, 0);
      if (e.sub) { g.font = `800 ${56 * S}px Poppins`; g.lineWidth = 14 * S; g.strokeText(e.sub, 0, 130 * S); g.fillStyle = '#fff'; g.fillText(e.sub, 0, 130 * S); }
    } else if (e.k === 'speed') {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.55 * clamp(lt / 0.15) * out;
      const cx = W / 2, cy = H * 0.5; const fr = Math.floor(t * 30 / 2);
      for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + ((fr * 7 + i * 13) % 10) * 0.012; const r0 = H * (0.32 + ((i * 37 + fr * 11) % 17) / 60), r1 = H * 0.95;
        const w = (3 + (i * 7 % 5)) * S;
        g.beginPath(); g.moveTo(cx + Math.cos(a - 0.004) * r0, cy + Math.sin(a - 0.004) * r0); g.lineTo(cx + Math.cos(a) * r1 + Math.cos(a + 1.57) * w * 4, cy + Math.sin(a) * r1 + Math.sin(a + 1.57) * w * 4); g.lineTo(cx + Math.cos(a) * r1 - Math.cos(a + 1.57) * w * 4, cy + Math.sin(a) * r1 - Math.sin(a + 1.57) * w * 4); g.closePath(); g.fillStyle = '#fff'; g.fill(); }
    } else if (e.k === 'burst') {
      const p = clamp(lt / (e.t1 - e.t0)); const s = (0.4 + 1.1 * ease(p * 2.5)) * S; g.scale(s, s); g.rotate(p * 0.4);
      g.globalAlpha = 1 - clamp((p - 0.6) / 0.4);
      const spikes = 12; g.beginPath();
      for (let i = 0; i < spikes * 2; i++) { const a = i / (spikes * 2) * Math.PI * 2, r = i % 2 ? 120 : 320 + (i * 37 % 60); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fillStyle = YEL; g.fill(); g.lineWidth = 14; g.strokeStyle = '#111'; g.stroke();
      g.beginPath(); g.arc(0, 0, 110, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
    g.restore();
  }
  // subtítulos
  const c = story.caps.find(c => t >= c.t0 && t < c.t1);
  if (c) {
    const vis = c.filter(x => t >= x.s - 0.04);
    if (vis.length) {
      const fs = 80 * S; g.font = `800 ${fs}px Poppins`; g.textBaseline = 'middle';
      const sp = 22 * S; const ws = vis.map(x => g.measureText(x.x).width);
      const full = c.map(x => g.measureText(x.x).width).reduce((a, b) => a + b, 0) + sp * (c.length - 1);
      let lines = [[]], lw = [0]; const maxW = W * 0.86;
      vis.forEach((x, i) => { if (lw[lw.length - 1] + ws[i] > maxW && lines[lines.length - 1].length) { lines.push([]); lw.push(0); } lines[lines.length - 1].push(i); lw[lw.length - 1] += ws[i] + sp; });
      lines.forEach((ln, li) => {
        const tw = ln.reduce((a, i) => a + ws[i], 0) + sp * (ln.length - 1);
        let x0 = W / 2 - (full <= maxW && lines.length === 1 ? full : tw) / 2; const y = H * 0.205 + li * fs * 1.08;
        ln.forEach(i => {
          const wd = vis[i]; const age = t - wd.s; const sc = age < 0.1 ? lerp(1.1, 1, clamp(age / 0.1)) : 1;
          g.save(); g.translate(x0 + ws[i] / 2, y); g.scale(sc, sc); g.textAlign = 'center';
          g.lineJoin = 'round'; g.lineWidth = 15 * S; g.strokeStyle = wd.key ? '#5c0a0a' : '#3a0a0c';
          g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10 * S; g.shadowOffsetY = 7 * S;
          g.strokeText(wd.x, 0, 0); g.shadowColor = 'transparent';
          if (wd.key) { const gr = g.createLinearGradient(0, -fs * 0.45, 0, fs * 0.4); gr.addColorStop(0, '#fff1a8'); gr.addColorStop(0.45, '#ffd23a'); gr.addColorStop(1, '#ff9d00'); g.fillStyle = gr; }
          else g.fillStyle = '#ffffff';
          g.fillText(wd.x, 0, 0); g.restore();
          x0 += ws[i] + sp;
        });
      });
    }
  }
}

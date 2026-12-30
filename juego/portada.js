/* Escena de la portada: la tribu entra, el Escasaurio ruge, cada quien lanza un arma distinta y el jefe cae con el
   estallido que devuelve el título. Dura CICLO segundos y se repite. Solo es dibujo: no usa las reglas del combate,
   no suena, no viaja por la red y no toca la nota. Con «sin sacudidas» queda el paseo tranquilo de siempre. */
import { crearMundo, VIDA, DUDA, JEFES } from './mundo.js';
import { PERSONAJES } from './figuras.js';
export const CICLO = 17;
const RUGE = 1.4, SALTA = 6.5, SUBE = SALTA + DUDA * 0.8, PISA = SUBE + 0.85, CAE = 10.6, GOLPE = CAE + 1.1, SALEN = 14.7;
const MEDIO = 10.6, VEN = 8.2;
/* cuándo, quién (0 = el personaje elegido), arma, segundos de vuelo, fuerte */
const TIROS = [[3.7, 1, 3, 0.75], [4.5, 2, 8, 0.7], [5.3, 0, 7, 0.95], [5.75, 3, 4, 0.5], [9.2, 3, 6, 0.6], [9.5, 2, 9, 0.7], [9.75, 1, 3, 0.65], [10.1, 0, 5, 0.46, 1]];
const EFK = { 3: 'golpe_kora', 4: 'golpe_frio', 5: 'golpe_sol', 6: 'cosecha', 7: 'item_burbuja', 8: 'golpe_frio', 9: 'golpe_kora' };

export function crearPortada({ logo, quien, movimiento }) {
  const m = crearMundo({ N: 3, semilla: 'portada', zonas: 1 }); m.irA(0); const L = m.nivel, a = L.arena, c = a.x0 + 12.5, yo = m.yo; L.repisas = L.repisas.filter(p => p.x0 < a.x0); L.pintura = null; m.herir = () => false;
  let T = 0, antes = -1, id = 1, calma = null, sencilla = false; const tribu = [yo, 1, 2, 3].map((o, i) => (i ? { ...yo, s: 'p' + i, zona: 0, get mano() { return this.arma; } } : o));
  const en = t => antes < t && T >= t, listos = () => tribu.slice(0, sencilla ? 2 : 4);
  const letras = k => { for (const q of ['tiembla', 'fuera', 'golpe']) logo.classList.toggle('cv-' + q, q === k); };
  /* Un punto de la pantalla llevado al plano donde se dibujan los efectos */
  function enTitulo(E, u) { const r = logo.getBoundingClientRect(), w = innerWidth, h = innerHeight, v = E.cam.position.clone().set((r.left + r.width * u) / w * 2 - 1, 1 - (r.top + r.height * 0.75) / h * 2, 0.5).unproject(E.cam), o = E.cam.position, k = (0.9 - o.z) / (v.z - o.z); return [o.x + (v.x - o.x) * k, o.y + (v.y - o.y) * k]; }
  const efk = (E, n, x, y, esc = 1) => !!(E.efk && E.efk.lanza(n, x, y, 0.9, { esc, giro: 0 }));
  /* La tribu y el jefe se paran a los lados de la tarjeta, mida lo que mida */
  let lugar = [-5.1, -6.6, -8, -9.3], sitioJ = 6.9; function acomoda() { const t = document.querySelector('#inicio .ev-card'), w = t ? t.getBoundingClientRect().width / innerWidth * MEDIO : 4, a1 = Math.min(7.4, Math.max(5.1, w + 0.75)), paso = Math.min(1.45, (MEDIO - 0.7 - a1) / 3); lugar = [0, 1, 2, 3].map(i => -a1 - paso * i); sitioJ = Math.min(8.6, Math.max(6.9, w + 2.1)); }
  function empieza(E) { acomoda(); T = 0; antes = -1; m.irA(0); m.hechos = 99; m.tiros = []; m.otros.clear(); sencilla = !!(E.foto && !E.foto.calidad) || E.detalle === 0; tribu.forEach((o, i) => { Object.assign(o, { x: c - 16 - i * 1.5, y: 0, vx: 0, vy: 0, dir: 1, suelo: true, atq: 0, lista: false, inv: 0, vida: VIDA, cansado: 0, lee: false, burbuja: 0, fuerza: 1, arma: TIROS.find(q => q[1] === i)[2] }); o.esp = 0; if (i && i < (sencilla ? 2 : 4)) m.otros.set(o.s, o); }); }
  function lanza(E, q) { const [, i, arma, vuela, fuerte] = q, o = tribu[i], j = m.jefe; if (!j || (sencilla && i > 1)) return; o.arma = arma; o.atq = 0.24; o.lista = false; const x = o.x + 0.5, y = o.y + 1, X = j.x - JEFES[0].w * 0.6, Y = j.y + JEFES[0].h * 0.55, g = arma === 7 || arma === 4 || arma === 8 ? 0 : 16; for (const ab of arma === 6 ? [-2.6, 0, 2.6] : [0]) m.tiros.push({ id: id++, arma, x, y, vx: (X - x) / vuela, vy: (Y - y) / vuela + g * vuela / 2 + ab, g, dir: 1, r: 0.3, t: 0, vuela, carga: fuerte ? 1 : 0, fuerza: 1, fuerte }); E.evento({ k: 'tira', x, y, dir: 1, arma }); }
  function actua(E, dt) {
    antes = T; T += dt; if (T >= CICLO) { empieza(E); T = 0.001; } m.t += dt; const L4 = listos(); for (const o of tribu) o.sx = 0;   /* aquí cada quien ya tiene su sitio: sin apartarse */
    /* tribu: entra corriendo, salta la onda, celebra y sigue su camino */
    L4.forEach((o, i) => { const x0 = o.x, meta = T >= SALEN + i * 0.12 ? c + 19 : c + lugar[i], falta = meta - o.x; o.x += Math.min(Math.max(0, falta), VEN * dt * Math.min(1, falta / 1.1 + 0.12)); o.vx = dt ? (o.x - x0) / dt : 0; o.dir = 1; o.atq = Math.max(0, o.atq - dt);
      let y = 0; for (const [t, h, d] of [[0.55 + i * 0.22, 1.5, 0.62], [PISA + 0.55 + i * 0.09, 2.7, 0.85], [SALEN + 0.75 + i * 0.2, 1.4, 0.6]]) { const u = (T - t) / d; if (u > 0 && u < 1) y = Math.max(y, 4 * h * u * (1 - u)); if (en(t + d) && Math.abs(o.x - c) < 13) E.evento({ k: 'cae', x: o.x, y: 0 }); } if (!i && en(PISA + 0.85)) E.evento({ k: 'doble', x: o.x, y: 2.2 }); o.vy = dt ? (y - o.y) / dt : 0; o.y = y; o.suelo = y < 0.02; });
    if (T > 9.3 && T < 10.1) yo.lista = true; if (en(CAE - 0.2)) yo.lista = false;
    TIROS.forEach(q => { if (en(q[0])) lanza(E, q); else if (en(q[0] - 0.45)) tribu[q[1]].arma = q[2]; });
    /* jefe */
    if (en(RUGE)) { m.jefe = { hp: 30, max: 30, x: c + sitioJ, y: 0, dir: -1, acc: 'entra', t: 0, n: 0, s: 0, g: 1, vy: 0, vt: 0 }; E.evento({ k: 'jefe' }); } const j = m.jefe;
    if (j) { const pasa = acc => { j.acc = acc; j.t = 0; j.s++; }; j.t += dt; j.toque = Math.max(0, (j.toque || 0) - dt); if (en(RUGE + 1)) letras('tiembla'); if (en(RUGE + 2.2)) pasa('quieto'); if (en(SALTA)) pasa('salta'); if (T > SUBE && T < PISA) { const u = (T - SUBE) / 0.85; j.y = 4 * u * (1 - u) * 3.6; } if (en(PISA)) { j.y = 0; pasa('onda'); E.sacude(0.5); letras('fuera'); const [x, y] = enTitulo(E, 0.5); polvo(E, x, y, 16); } if (en(PISA + 1.3)) pasa('quieto'); if (en(CAE)) { j.hp = 0; j.toque = 0.12; pasa('cae'); m.jefe.quema = null; E.evento({ k: 'vence', x: j.x, y: 0 }); efk(E, 'cine_boom', j.x, 1.6, 1.25); }
      if (en(CAE + 3)) m.jefe = null; }
    /* el título vuelve con el golpe de la caída */
    if (en(GOLPE)) { letras('golpe'); E.sacude(0.6); for (const u of sencilla ? [0.5] : [0.16, 0.5, 0.84]) { const [x, y] = enTitulo(E, u); efk(E, u === 0.5 ? 'cine_boom' : 'golpe_sol', x, y, u === 0.5 ? 0.9 : 1.3); polvo(E, x, y, 12); } if (!sencilla) { const [x, y] = enTitulo(E, 0.5); efk(E, 'vence', x, y, 1.3); } }
    if (en(GOLPE + 0.5) && !sencilla) for (const u of [0.02, 0.98]) { const [x, y] = enTitulo(E, u); efk(E, 'gala', x, y, 0.7); }
    if (en(GOLPE + 0.3)) m.lluviaFrutas = Array.from({ length: 9 }, (_, k) => ({ x: c - 11 + k * 2.7, y: 10 + (k * 7 % 5), t: k % 5, no: false })); for (const f of m.lluviaFrutas) { f.v = (f.v || 0) + 14 * dt; f.y -= f.v * dt; if (f.y < 0.45) { f.y = 0.45; f.v *= -0.45; } } if (T > SALEN) m.lluviaFrutas = m.lluviaFrutas.filter(f => { if (!L4.some(o => Math.abs(o.x - f.x) < 0.7) && f.x > yo.x - 6) return true; E.evento({ k: 'come', x: f.x, y: 0.7 }); return false; });
    for (const q of m.tiros) { q.t += dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.arma === 7) q.r = 0.3 * (1 + 1.6 * Math.min(1, q.t / q.vuela)); if (q.t >= q.vuela) { q.fin = true; const j = m.jefe; if (j && j.hp > 0) { j.hp = Math.max(1, j.hp - 3.2); j.toque = 0.12; if (q.arma === 9) j.quema = { n: 0, t: 1 }; } E.evento({ k: 'golpe', x: q.x, y: q.y, arma: q.arma, fuerte: true, jefe: true }, q.arma); efk(E, EFK[q.arma], q.x, q.y, 0.9); } } m.tiros = m.tiros.filter(q => !q.fin);
  }
  const polvo = (E, x, y, n) => { if (E.P) { E.P.echar(x, y, { f: 0, c: ['#b59a78', '#e2d0ac', '#8f7a60'], op: 0.62, crece: 2, fr: 2.4, n, t: 1, v: 5.5, d: 0.95 }); E.P.echar(x, y, { f: 1, c: '#ffe0a0', luz: 1, int: 1.7, t: 2.6, d: 0.2 }); } E.chispas.echar(x, y, ['#ffd98a', '#fff3d0', '#ff8f4a'], n, 8, 1.1); };
  /* Paseo tranquilo: un cavernícola recorre el valle */
  function pasea(E, dt, now) { const y = yo; if (y.x > L.totems[0].x - 4) m.irA(0); y.vida = VIDA; const h = L.suelos.some(s => y.x + 1.4 > s.x0 && y.x + 1.4 < s.x1 && Math.abs(s.y - y.y) < 0.3); m.paso(dt, { x: 0.62, salta: !h && (y.suelo || (y.vy < 0 && !y.doble)), ataca: now / 1000 % 1.4 < 0.1 }); m.ev.splice(0).forEach(e => E.evento(e, 0)); }
  function encuadra(E) { const as = innerWidth / innerHeight, tl = Math.tan(E.cam.fov * Math.PI / 360); E.camara({ x: c, y: 2.9, d: Math.max(17, Math.min(34, MEDIO / (tl * as))) }); }
  return { m, get t() { return T; }, ir(t) { antes = T = t; },
    cuadro(E, dt, now) { const q = !movimiento(); if (q !== calma) { calma = q; letras(''); if (q) { E.camara(null); m.otros.clear(); m.irA(0); m.hechos = 0; Object.assign(yo, { x: 4, y: 0, vx: 0, vy: 0, arma: 0, lista: false }); } else empieza(E); }
      if (q) pasea(E, dt, now); else { encuadra(E); actua(E, dt); } const yoP = quien(), otros = PERSONAJES.filter(p => p.id !== yoP), gente = new Map(tribu.slice(1).map((o, i) => [o.s, { personaje: otros[i].id, v: 0 }]));
      E.render(m, dt, { yo: { personaje: yoP, v: 0 }, gente, celebra: !q && T > CAE + 0.5 && T < SALEN }); },
    fin(E) { letras(''); if (E) E.camara(null); } };
}

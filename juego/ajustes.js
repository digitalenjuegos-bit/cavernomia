/* Ajustes personales de cada estudiante: volumen, movimiento de cámara, letra grande y teclas. Viven solo en este equipo
   (localStorage): no viajan a la sala, no tocan la dificultad que puso el docente ni la nota. */
import { LS } from '../base/config.js';
const CASA = LS + 'ajustes', BASE = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'sube', KeyW: 'sube', Space: 'salta', ArrowDown: 'baja', KeyS: 'baja', KeyX: 'ataca', KeyJ: 'ataca', Enter: 'ataca', KeyE: 'cambia', KeyQ: 'regresa' };
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const prefs = { movimiento: quieto ? 0 : 1, grande: false, calidad: 'media', teclas: {} };
try { const v = JSON.parse(localStorage.getItem(CASA) || '{}'); if ([0, 0.4, 1].includes(v.movimiento)) prefs.movimiento = v.movimiento; prefs.grande = !!v.grande; if (['baja', 'media', 'alta'].includes(v.calidad)) prefs.calidad = v.calidad; if (v.teclas && typeof v.teclas === 'object') for (const k of ['izq', 'der', 'salta', 'ataca', 'cambia']) if (sirve(v.teclas[k])) prefs.teclas[k] = v.teclas[k]; } catch (e) {}
/* Avisos para la tribu. No pueden ser 1 a 4: esas responden las preguntas y una pulsación al llegar al tótem contaría */
export const AVISOS = ['KeyR', 'KeyT', 'KeyY', 'KeyU'];
const oyen = []; export const alCambiar = f => { oyen.push(f); };
let mapa = null; const arma = () => { const t = {}; for (const c in BASE) if (!prefs.teclas[BASE[c]]) t[c] = BASE[c]; for (const a in prefs.teclas) t[prefs.teclas[a]] = a; return t; };
export const teclas = () => mapa || (mapa = arma());
const guarda = () => { mapa = null; localStorage.setItem(CASA, JSON.stringify(prefs)); oyen.forEach(f => f()); };
/* No se pueden usar: Escape y P (menú), 1 a 4 (respuestas), R T Y U (avisos), Enter (seguir), ni las del navegador */
function sirve(c) { return /^(Key[A-OQSV-Z]|Arrow(Left|Right|Up|Down)|Space|Shift(Left|Right)|Comma|Period|Slash|Semicolon|Numpad[05-9]|Digit[05-9])$/.test(c || ''); }
const NOM = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espacio', ShiftLeft: 'Mayús izq.', ShiftRight: 'Mayús der.', Comma: ',', Period: '.', Slash: '/', Semicolon: ';' }, nom = c => NOM[c] || c.replace(/^(Key|Digit)/, '').replace('Numpad', 'Núm ');
const FAB = { izq: ['A', 'A o ←'], der: ['D', 'D o →'], salta: ['Espacio', 'Espacio, W o ↑'], ataca: ['X', 'X, J, Enter o clic'], cambia: ['E', 'E y Q'] }, uno = (a, corto) => (prefs.teclas[a] ? nom(prefs.teclas[a]) + (corto ? '' : a === 'salta' ? ', W o ↑' : a === 'ataca' ? ' o clic' : '') : FAB[a][corto ? 0 : 1]);
export const rotulo = (q, corto) => (q === 'mover' ? (corto ? uno('izq', 1) + ' ' + uno('der', 1) : !prefs.teclas.izq && !prefs.teclas.der ? 'A D o flechas ← →' : uno('izq') + ' y ' + uno('der')) : uno(q, corto));
let capaA = null; export const ajustesAbiertos = () => !!capaA && !capaA.hidden;
export function abrirAjustes(capa, card, { volumen, ponerVolumen, probar }) {
  capaA = capa; const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let espera = null; const suelta = () => { espera = null; removeEventListener('keydown', toma, true); };
  /* Captura antes que el juego: la tecla elegida no mueve ni lanza nada */
  function toma(e) { if (!espera) return; e.preventDefault(); e.stopImmediatePropagation(); if (capa.hidden) return suelta(); const a = espera; if (e.code === 'Escape') { suelta(); pinta(); return; } if (!sirve(e.code)) { aviso.textContent = 'Esa tecla ya tiene otro uso. Prueba con otra.'; return; }
    const otra = teclas()[e.code]; if (otra && otra !== a) { aviso.textContent = 'Esa tecla ya se usa para otra cosa. Prueba con otra.'; return; } prefs.teclas[a] = e.code; suelta(); guarda(); pinta('Listo.'); }
  let aviso; function pinta(txt = '') {
    card.textContent = ''; card.append(el('h2', null, 'AJUSTES')); const fila = (t, c) => { const f = el('div', 'cv-aj'); f.append(el('span', null, t), c); card.append(f); return f; };
    for (const [k, t] of [['musica', 'Música'], ['efectos', 'Efectos de sonido']]) { const r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.step = 10; r.value = Math.round(volumen(k) * 100); r.setAttribute('aria-label', t); r.addEventListener('input', () => ponerVolumen(k, r.value / 100)); if (k === 'efectos') r.addEventListener('change', probar); fila(t, r); }
    const opcs = (n, L, ya, f) => { const g = el('div', 'cv-op3'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', n); L.forEach(([v, t]) => { const b = el('button', v === ya ? 'sel' : '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(v === ya)); b.addEventListener('click', () => { f(v); guarda(); pinta(); }); g.append(b); }); return g; };
    fila('Sacudidas y destellos', opcs('Sacudidas y destellos', [[1, 'Completos'], [0.4, 'Suaves'], [0, 'Sin sacudidas']], prefs.movimiento, v => { prefs.movimiento = v; }));
    fila('Calidad gráfica', opcs('Calidad gráfica', [['baja', 'Baja'], ['media', 'Equilibrada'], ['alta', 'Alta']], prefs.calidad, v => { prefs.calidad = v; }));
    fila('Tamaño de la letra', opcs('Tamaño de la letra', [[false, 'Normal'], [true, 'Grande']], prefs.grande, v => { prefs.grande = v; }));
    card.append(el('p', 'cv-nota', 'Si el juego va lento, elige calidad baja: cambia solo el dibujo, nunca los enemigos, las preguntas ni la nota.'));
    const T = el('div', 'cv-op3 cv-tec'); for (const [a, t] of [['izq', 'Izquierda'], ['der', 'Derecha'], ['salta', 'Saltar'], ['ataca', 'Lanzar'], ['cambia', 'Cambiar arma']]) { const b = el('button', espera === a ? 'sel' : ''); b.type = 'button'; b.dataset.a = a; b.append(el('small', null, t), el('b', null, espera === a ? 'Pulsa una tecla…' : uno(a, true))); b.addEventListener('click', () => { suelta(); espera = a; addEventListener('keydown', toma, true); pinta(); }); T.append(b); } const ft = fila('Teclas', T); ft.classList.add('cv-solo-pc');
    aviso = el('p', 'cv-nota', txt); aviso.setAttribute('aria-live', 'polite'); card.append(aviso); const r = el('div', 'ev-row'), fab = el('button', 'ev-btn gris', 'TECLAS DE FÁBRICA'), ok = el('button', 'ev-btn verde', 'LISTO'); fab.type = ok.type = 'button'; fab.classList.add('cv-solo-pc'); fab.addEventListener('click', () => { suelta(); prefs.teclas = {}; guarda(); pinta('Teclas de fábrica.'); }); ok.addEventListener('click', () => { suelta(); capa.hidden = true; }); r.append(fab, ok); card.append(r);
  }
  pinta(); capa.hidden = false;
}

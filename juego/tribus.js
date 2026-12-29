/* Reparto en tribus de hasta 4 y puestos entre tribus. Sin pantalla ni red (node qa/red-test.mjs).
   Lo escribe la página del docente en sala/viva/eq = { <jid>: "tribu|lugar|color" }. color distingue a quienes eligieron el mismo personaje. */
import { azarDe } from './mundo.js';
export const CUPO = 4, COLORES = 5;
export const TRIBUS = [['Fuego', '#ff6b3d'], ['Río', '#2fa8f5'], ['Trueno', '#f5b800'], ['Selva', '#3fbf5a'], ['Luna', '#a274f0'], ['Coral', '#f0609a'], ['Roca', '#8d99ae'], ['Viento', '#25c4b4'], ['Cobre', '#c97a3a'], ['Hielo', '#7fd0ee']].map(([nombre, color]) => ({ nombre, color }));
export const tribu = g => { const t = TRIBUS[g % TRIBUS.length]; return g < TRIBUS.length ? t : { nombre: t.nombre + ' ' + (1 + Math.floor(g / TRIBUS.length)), color: t.color }; };
export const leerLugar = t => { const a = String(t || '').split('|').map(Number); return a.length === 3 && a.every(n => Number.isInteger(n) && n >= 0) && a[1] < CUPO ? { g: a[0], s: a[1], v: a[2] } : null; };
const base = p => String(p || '').split('-')[0];
export function repartir(jugadores, ya = {}, azar = Math.random) {
  const L = [], sale = {}, tipo = new Map(jugadores.map(j => [j.id, base(j.personaje)]));
  for (const id in ya) { const q = leerLugar(ya[id]); if (q) L.push({ ...q, id, tipo: tipo.get(id) || '' }); }
  const nuevos = jugadores.filter(j => !leerLugar(ya[j.id])); for (let i = nuevos.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [nuevos[i], nuevos[k]] = [nuevos[k], nuevos[i]]; }
  const en = g => L.filter(x => x.g === g), vivos = g => en(g).length;
  const pon = (j, g) => { const uso = en(g), t = base(j.personaje), s = [0, 1, 2, 3, 4].find(k => !uso.some(x => x.s === k)); let v = 0; while (v < COLORES - 1 && uso.some(x => x.tipo === t && x.v === v)) v++; L.push({ g, s, v, id: j.id, tipo: t }); sale[j.id] = g + '|' + s + '|' + v; };
  if (!L.length) { const T = Math.max(1, Math.ceil(nuevos.length / CUPO)); nuevos.forEach((j, i) => pon(j, i % T)); return sale; }
  for (const j of nuevos) { const gs = [...new Set(L.map(x => x.g))].sort((a, b) => a - b), g = gs.filter(q => vivos(q) < CUPO).sort((a, b) => vivos(a) - vivos(b))[0]; pon(j, g ?? gs.at(-1) + 1); }   /* llegan tarde: a la tribu con menos gente */
  return sale;
}
/* Puestos: promedio de puntos por persona, para que una tribu de 3 compita parejo con una de 4 */
export function puestos(jugadores, eq = {}) {
  const T = new Map(); jugadores.forEach(j => { const q = leerLugar(eq[j.id]); if (!q) return; if (!T.has(q.g)) T.set(q.g, []); T.get(q.g).push(j); });
  const L = [...T].map(([g, l]) => ({ g, ...tribu(g), gente: l, puntos: Math.round(l.reduce((n, j) => n + (Number(j.puntos) || 0), 0) / l.length), prog: Math.max(0, ...l.map(j => j.prog || 0)) })).sort((a, b) => b.puntos - a.puntos || a.g - b.g);
  let pos = 0, prev = null; L.forEach((t, i) => { if (t.puntos !== prev) { pos = i + 1; prev = t.puntos; } t.pos = pos; }); return L;
}
export { azarDe };

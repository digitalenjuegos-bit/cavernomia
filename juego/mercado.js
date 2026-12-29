/* El mercado de cada jefe: su ataque a la economía, que se vive con frutas y corazones.
   Todo sale de lo que la tribu ya comparte (vida y acciones del jefe) y cada quien recoge su propia fruta: no viaja nada más por la red.
   No da puntos ni toca preguntas ni nota.
     0 Escasaurio · escasez: fruta o fuerza, nunca las dos        1 Sapo · monopolio: poca oferta y al doble, hasta que lo golpean
     2 Inflapez · inflación: cada inflada sube el precio           3 Oso · recesión: la nevada congela la producción
     4 Cangrejo · deuda: préstamo opcional que crece con intereses */
export const BRIO = 9, BRIO_X = 1.4, INTERES = 7, DEUDA_MAX = 6;
const TOPE = 5, DURA = 11;
/* Cuántas infladas ya hizo el Inflapez: crece es la primera de sus tres acciones; el precio sube cuando termina de avisar */
export const infladas = j => Math.max(0, Math.floor(((j.n || 0) + 2) / 3) - (j.acc === 'crece' && j.t < 0.6 ? 1 : 0));
export const tramoSapo = j => Math.min(3, Math.floor((1 - j.hp / j.max) * 4 + 1e-6));

export function crearMercado(m, { ve, vida }) {
  const yo = m.yo; let id = 1;
  const nuevo = (j) => ({ i: m.nivel.i, t: 0, sig: 1.4, n: 0, precio: 1, libre: 0, tramo: tramoSapo(j), frio: 0, deuda: 0, interes: 0, oferta: 1.5, dicho: false });
  const pon = (tipo, x, y, mas = {}) => { if (m.puesto.length >= TOPE + 2) m.puesto.shift(); const p = { id: id++, tipo, x, y, vx: 0, vy: 0, t: 0, dura: DURA, fr: id % 5, ...mas }; m.puesto.push(p); return p; };
  const enArena = u => { const a = m.nivel.arena; return a.x0 + 2.5 + (a.x1 - a.x0 - 5) * (u % 1); };
  const llueve = (M, mas) => pon('fruta', enArena(0.13 + M.n * 0.618), 10, { vy: -1, ...mas });
  const tocar = (M, p) => {
    if (p.tipo === 'fruta') { p.no = true; m.comidas++; if (M.deuda > 0) { M.deuda--; ve('mercado', { que: M.deuda ? 'abona' : 'pagada', i: M.i, x: p.x, y: p.y }); return; } yo.vida = Math.min(vida, yo.vida + (M.i === 0 ? 2 : 1 / M.precio)); ve('come', { x: p.x, y: p.y }); if (M.i === 0) ve('mercado', { que: 'fruta', i: 0, x: p.x, y: p.y }); }
    else if (p.tipo === 'fuerza') { p.no = true; yo.brio = BRIO; ve('mercado', { que: 'fuerza', i: 0, x: p.x, y: p.y }); }
    else if (p.tipo === 'prestamo') { p.no = true; yo.brio = BRIO; yo.vida = Math.min(vida, yo.vida + 2); M.deuda = 3; M.interes = 0; ve('mercado', { que: 'prestamo', i: 4, x: p.x, y: p.y }); }
    if (p.par) m.puesto.forEach(q => { if (q.par === p.par && q !== p) { q.no = true; ve('mercado', { que: 'pierde', i: 0, x: q.x, y: q.y }); } });
  };
  return dt => {
    if (yo.brio > 0) yo.brio = Math.max(0, yo.brio - dt);
    const j = m.jefe; if (!j || j.acc === 'cae' || !(j.hp > 0)) { m.merc = null; if (m.puesto.length) m.puesto = []; return; } if (j.acc === 'entra') return;
    const M = m.merc || (m.merc = nuevo(j)), a = m.nivel.arena, rep = m.nivel.repisas.filter(p => p.x0 > a.x0); M.t += dt; M.sig -= dt; const toca = M.sig <= 0;
    if (!M.dicho && M.t > 1.2) { M.dicho = true; ve('mercado', { que: 'idea', i: M.i }); }
    if (M.i === 0) { if (toca) { M.sig = 9.5; M.n++; const L = M.n % 2 ? rep : [...rep].reverse(); L.slice(0, 2).forEach((p, k) => pon(k ? 'fuerza' : 'fruta', (p.x0 + p.x1) / 2, p.y + 0.8, { fijo: true, par: M.n, dura: 8 })); } }
    if (M.i === 1) { const tr = tramoSapo(j); if (M.libre > 0) M.libre -= dt;
      if (tr > M.tramo) { M.tramo = tr; M.libre = 7; M.sig = 3; m.puesto = m.puesto.filter(p => p.tipo !== 'robada'); for (let k = 0; k < 5; k++) { M.n++; pon('fruta', j.x, j.y + 2.4, { vx: (k - 2) * 2.9 + (j.x > (a.x0 + a.x1) / 2 ? -2 : 2), vy: 9 }); } ve('mercado', { que: 'suelta', i: 1, x: j.x, y: j.y + 2 }); }
      M.precio = M.libre > 0 ? 1 : 2; if (M.sig <= 0) { M.n++; M.sig = M.libre > 0 ? 2.4 : 2.1; if (M.libre > 0 || M.n % 3 === 0) llueve(M); else llueve(M, { tipo: 'robada' }); } }
    if (M.i === 2) { const p = Math.min(4, 1 + infladas(j)); if (p > M.precio) { M.precio = p; ve('mercado', { que: 'sube', i: 2, x: j.x, y: j.y + 2, precio: p }); } if (toca) { M.n++; M.sig = 3.2; llueve(M); } }
    if (M.i === 3) { if (j.acc === 'lluvia' && M.s !== j.s) { M.s = j.s; M.frio = 10; m.puesto.forEach(p => { p.hielo = true; p.dura += 4; }); ve('mercado', { que: 'congela', i: 3, x: j.x, y: j.y + 2 }); } if (M.frio > 0) M.frio -= dt; if (toca) { M.n++; M.sig = M.frio > 0 ? 4.6 : 3; llueve(M, M.frio > 0 && !M.calor ? { hielo: true, dura: DURA + 4 } : {}); M.calor = false; }
      for (const p of m.puesto) if (p.hielo && m.tiros.some(q => Math.abs(q.x - p.x) < 0.75 + q.r && Math.abs(q.y - p.y) < 0.8 + q.r)) { p.hielo = false; M.sig = Math.min(M.sig, 0.7); M.calor = true; ve('mercado', { que: 'reactiva', i: 3, x: p.x, y: p.y }); } }
    if (M.i === 4) { if (M.deuda > 0) { M.interes += dt; if (M.interes >= INTERES) { M.interes = 0; if (M.deuda < DEUDA_MAX) { M.deuda++; ve('mercado', { que: 'interes', i: 4 }); } } M.oferta = 6; } else if ((M.oferta -= dt) <= 0 && rep.length) { M.oferta = 13; const p = rep[(M.of = (M.of || 0) + 1) % rep.length]; pon('prestamo', (p.x0 + p.x1) / 2, p.y + 0.8, { fijo: true, dura: 10 }); } if (toca) { M.n++; M.sig = 3; llueve(M); } }
    for (const p of m.puesto) { p.t += dt;
      if (p.tipo === 'robada' && p.t > 0.75) { const u = Math.min(1, dt * 7); p.x += (j.x - p.x) * u; p.y += (j.y + 1.6 - p.y) * u; if (p.t > 1.5) p.no = true; continue; }
      if (!p.fijo && !p.quieta) { p.vy -= 14 * dt; p.x = Math.max(a.x0 + 1, Math.min(a.x1 - 1, p.x + p.vx * dt)); const y0 = p.y; p.y += p.vy * dt; if (p.y < 0.7) { p.y = 0.7; p.quieta = true; } else if (p.vy < 0) for (const r of rep) if (p.x > r.x0 && p.x < r.x1 && y0 >= r.y + 0.7 && p.y < r.y + 0.7) { p.y = r.y + 0.7; p.quieta = true; } }
      if (p.t > p.dura) p.no = true;
      if (!p.no && !p.hielo && p.tipo !== 'robada' && p.t > 0.35 && !yo.lee && !yo.cansado && !yo.burbuja && Math.abs(p.x - yo.x) < 0.8 && p.y > yo.y - 0.5 && p.y < yo.y + 2) tocar(M, p); }
    m.puesto = m.puesto.filter(p => !p.no);
  };
}
/* Letrero corto bajo la vida del jefe: [concepto, qué pasa ahora] */
export function letrero(m) {
  const M = m.merc; if (!M) return null; const f = n => (n === 1 ? '1 fruta' : n + ' frutas');
  return [() => ['ESCASEZ', 'no alcanza para todo: elige fruta o fuerza'],
    () => (M.libre > 0 ? ['MÁS OFERTA', '1 corazón cuesta 1 fruta'] : ['MONOPOLIO', '1 corazón cuesta 2 frutas']),
    () => [M.precio > 1 ? 'INFLACIÓN' : 'PRECIOS', '1 corazón cuesta ' + f(M.precio)],
    () => (M.frio > 0 ? ['RECESIÓN', 'se produce menos: rompe el hielo'] : ['PRODUCCIÓN', 'cae fruta con normalidad']),
    () => (M.deuda ? ['DEUDA', 'debes ' + f(M.deuda) + (M.deuda < DEUDA_MAX ? ' y sigue creciendo' : '')] : ['PRÉSTAMO', 'recibes ahora y pagas después, con intereses'])][M.i]();
}
/* Frases que explican lo que acaba de pasar */
export const FRASES = {
  idea: ['Escasez: la fruta o la fuerza. Solo puedes tomar una.', 'Monopolio: un solo vendedor acapara la fruta y la cobra al doble. ¡Golpéalo para que la suelte!', 'Inflación: cada vez que se infla, suben los precios.', 'Recesión: su nevada congela la producción. Rompe el hielo para reactivarla.', 'Deuda: el préstamo ayuda hoy, pero se paga con intereses. Tú decides.'],
  fruta: 'Elegiste la fruta. La fuerza que dejaste es tu costo de oportunidad.', fuerza: 'Elegiste la fuerza. La fruta que dejaste es tu costo de oportunidad.',
  suelta: '¡Soltó la fruta! Con más oferta, el precio baja.', sube: p => 'Subieron los precios: ahora un corazón cuesta ' + p + ' frutas.', congela: 'La economía se enfrió: la fruta llega congelada.', reactiva: '¡Reactivaste la producción!',
  prestamo: 'Recibiste 2 corazones y fuerza. Ahora debes 3 frutas.', interes: 'Intereses: tu deuda subió 1 fruta.', pagada: '¡Deuda pagada! La fruta vuelve a curarte.' };

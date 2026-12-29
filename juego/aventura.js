/* Pinturas rupestres y logros: metas opcionales para explorar. No dan puntos, no mueven los puestos ni la nota. */
export const PINTURAS = ['Si usas la tarde para pescar, dejas de recoger fruta: elegir siempre tiene un costo.',
  'Si una sola tienda vende agua en el pueblo, puede cobrar más: no hay otra donde comprar.',
  'Si los precios suben y tu sueldo no, con el mismo dinero compras menos.',
  'Cuando las familias compran menos, las empresas producen menos y contratan a menos gente.',
  'Un préstamo conviene cuando lo que haces con ese dinero rinde más que los intereses.'];
const NOMBRES = ['Escasez', 'Monopolio', 'Inflación', 'Recesión', 'Deuda'];
export const logros = ({ m, st, Z, tribu }) => [
  ['🎯', 'Racha de tres', '3 aciertos seguidos', (st.mejor || 0) >= 3],
  ['🗿', 'Explorador', 'Halla la pintura de cada zona', m.pinturas.size >= Z],
  ['🛡️', 'Pie firme', 'Vence a un jefe sin cansarte en esa zona', m.firmes > 0],
  ['🦶', 'Saltarín', 'Vence o golpea 5 enemigos cayéndoles encima', m.pisotones >= 5],
  ['⚖️', 'Economista en acción', 'Rompe el monopolio, reactiva la economía o paga la deuda', m.logrosM.size > 0],
  ...(tribu ? [['🤝', 'Buen compañero', 'Ayuda a levantarse a alguien de tu tribu', m.ayudas > 0]] : [])];
export function tarjetaAventura(d) {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, L = logros(d), c = el('div', 'ev-card cv-logros'), ul = el('ul');
  c.append(el('h3', null, 'Tus logros · ' + L.filter(q => q[3]).length + ' de ' + L.length)); L.forEach(([i, n, q, si]) => { const li = el('li', si ? 'si' : ''), t = el('span'); t.append(el('b', null, n), el('small', null, si ? 'Logrado' : q)); li.append(el('i', null, i), t); ul.append(li); }); c.append(ul);
  const P = d.m.niveles.map(n => n.i).filter(i => d.m.pinturas.has(i)); c.append(el('h3', null, 'Pinturas halladas · ' + P.length + ' de ' + d.Z)); if (P.length) { const o = el('ul', 'cv-pint'); P.forEach(i => { const li = el('li'); li.append(el('b', null, NOMBRES[i] + ': '), PINTURAS[i]); o.append(li); }); c.append(o); }
  const A = d.armas || []; if (A.length) { c.append(el('h3', null, 'Armas de jefes · ' + A.length + ' de ' + d.Z)); const o = el('ul', 'cv-pint'); A.forEach(a => { const li = el('li'); li.append(el('b', null, a.nombre + ': '), a.idea); o.append(li); }); c.append(o); if (d.guardada) c.append(el('p', 'cv-nota', 'Tu última arma te espera en tu próxima aventura individual en este equipo.')); }
  c.append(el('p', 'cv-nota', 'Los logros y las pinturas son por gusto: no cambian tu nota.')); return c;
}

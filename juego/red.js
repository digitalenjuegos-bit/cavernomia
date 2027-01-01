/* La tribu en vivo. Cada estudiante mueve su cuerpo y manda dónde está y qué lanza; uno «manda» y además publica enemigos y jefe.
   Si quien manda se calla (cerró, perdió internet), otro toma su lugar solo. Datos: sala/arena/<tribu>/e y sala/arena/<tribu>/m/<lugar>:
   textos cortos que se pisan. Aquí no hay preguntas, aciertos ni notas. Sin red, cada quien sigue jugando solo. */
import { POLEA, TRONCO, DESCANSO, RITMO, GESTOS } from './mundo.js';
export const CADA = 180, QUIETO = 900, CALLA = 2000, AUSENTE = 5000;
const r1 = n => +(+n || 0).toFixed(1), r2 = n => +(+n || 0).toFixed(2), N = Number, partir = (t, s) => (t ? t.split(s) : []);
const TE = ['acaparador', 'preciosaurio', 'especulo', 'rodador', 'ladron', 'barrera', 'globo', 'freno', 'interes', 'mora'], AE = ['', 'lanza', 'corral', 'abre', 'aire', 'sopla'], ACC = ['entra', 'quieto', 'anda', 'embiste', 'choca', 'salta', 'onda', 'lanza', 'crece', 'lluvia', 'cae'], BALAS = ['saco', 'hueso', 'moneda', 'espina', 'nieve', 'fuego'];
/* Banderas en un número: 1 derecha · 2 en el suelo · 4 leyendo · 8 cansado · 16 cargando · 32 burbuja · 64 en la liana */
export function escribirMio(m, seq) {
  const u = m.yo, f = (u.dir > 0 ? 1 : 0) + (u.suelo ? 2 : 0) + (u.lee ? 4 : 0) + (u.cansado > 0 ? 8 : 0) + (u.lista ? 16 : 0) + (u.burbuja > 0 ? 32 : 0) + (u.liana ? 64 : 0);
  return [seq, m.zona, m.hechos, r2(u.burbuja ? u.ax : u.x), r2(u.burbuja ? u.ay : u.y), r1(u.vx), r1(u.vy), f, r1(u.vida), u.mano + '' + u.fuerza, m.puntos, m.acciones.map(q => q.k === 't' ? [q.n, 't', q.a.x, q.a.y, q.a.dir, q.a.arma, q.a.fuerza, q.a.up, q.a.carga].join(',') : [q.n, 'g', q.id, q.dano, q.arma || 0].join(',')).join(';'), u.gestoT > 0 ? m.nGesto + ',' + u.gesto : '', ...(m.nivel.paso && (m.obra.mask || m.obra.lleva >= 0) ? [m.obra.mask + ',' + m.obra.lleva] : m.nivel.taller && m.textoTaller() ? [m.textoTaller()] : m.textoAldea() ? [m.textoAldea()] : m.nivel.banco && m.textoBanco() ? [m.textoBanco()] : [])].join('|');
}
export function leerMio(t) {
  const a = String(t || '').split('|'); if (a.length < 12) return null; const n = a.map(N); if (![n[0], n[3], n[4]].every(Number.isFinite)) return null; const f = n[7];
  return { seq: n[0], zona: n[1], hechos: n[2], x: n[3], y: n[4], vx: n[5], vy: n[6], dir: f & 1 ? 1 : -1, suelo: !!(f & 2), lee: !!(f & 4), cansado: f & 8 ? DESCANSO : 0, lista: !!(f & 16), burbuja: !!(f & 32), cuelga: !!(f & 64), vida: n[8], arma: N(a[9][0]) || 0, fuerza: N(a[9][1]) || 1, puntos: n[10], ges: a[12] ? a[12].split(',').map(N) : null, obra: a[13] ? (N(a[13].split(',')[0]) || 0) & 7 : 0, taller: a[13] && a[13][0] === 'w' ? a[13] : '', banco: a[13] && a[13][0] === 'v' ? a[13].slice(1).split('.').map(q => (parseInt(q, 10) || 0) & 127) : null, aldea: a[13] && a[13][0] === 'a' ? (parseInt(a[13].slice(1), 10) || 0) & 63 : 0, lleva: a[13] ? N(a[13].split(',')[1] ?? -1) : -1,
    ac: partir(a[11], ';').map(q => { const b = q.split(','); return b[1] === 't' ? { n: N(b[0]), k: 't', a: { x: N(b[2]), y: N(b[3]), dir: N(b[4]), arma: N(b[5]), fuerza: Math.max(1, Math.min(3, N(b[6]))), up: N(b[7]), carga: N(b[8]) } } : { n: N(b[0]), k: 'g', id: b[2] === 'j' ? 'j' : N(b[2]), dano: Math.min(9, N(b[3]) || 0), arma: N(b[4]) || 0 }; }) };
}
export function escribirFoto(m, { yo, epoca, seq }) {
  const j = m.jefe;
  return [yo, epoca, seq, m.zona, m.salidos, m.malos.map(e => [e.id, TE.indexOf(e.tipo), r1(e.x), r1(e.y), r1(e.vx), e.dir > 0 ? 1 : 0, r1(e.hp), Math.max(0, AE.indexOf(e.acc)), ...(e.n || e.lento > 0 || e.quema ? [e.n || 0, (e.lento > 0 ? 1 : 0) + (e.quema ? 2 : 0)] : [])].join(',')).join(';'),
    j ? [r1(j.hp), j.max, r1(j.x), r1(j.y), j.dir, ACC.indexOf(j.acc), r2(j.t), j.s, r2(j.g), j.n].join(',') : '',
    m.diario.map(q => q.k === 'bala' ? [q.n, 'b', BALAS.indexOf(q.tipo), q.x, q.y, q.vx, q.vy, q.g].join(',') : q.k === 'cae' ? [q.n, 'c', q.id, TE.indexOf(q.tipo), r1(q.x), r1(q.y), q.quien === 'yo' ? yo : q.quien, q.niv || 0].join(',') : [q.n, q.k === 'jefe' ? 'j' : 'v'].join(',')).join(';'), ...(m.nivel.tronco ? [[m.viga.a, m.viga.w, m.viga.s].map(r2).join(',')] : m.nivel.polea ? [[m.izada.h, m.izada.v, m.izada.s].map(r2).join(',')] : [])].join('|');
}
export function leerFoto(t) {
  const a = String(t || '').split('|'); if (a.length < 8) return null; const n = a.map(N); if (!Number.isFinite(n[0]) || !Number.isFinite(n[1]) || !Number.isFinite(n[2])) return null; const q = a[6] ? a[6].split(',').map(N) : null;
  return { de: n[0], epoca: n[1], seq: n[2], zona: n[3], salidos: n[4], malos: partir(a[5], ';').map(e => { const b = e.split(',').map(N); return { id: b[0], tipo: TE[b[1]] || TE[0], x: b[2], y: b[3], vx: b[4], dir: b[5] ? 1 : -1, hp: b[6], acc: AE[b[7]] || '', n: b[8] || 0, lento: b[9] & 1 ? 1 : 0, quema: b[9] & 2 ? { n: 1, t: 0.6 } : null }; }),
    jefe: q && { hp: q[0], max: q[1], x: q[2], y: q[3], dir: q[4], acc: ACC[q[5]] || 'quieto', t: q[6], s: q[7], g: q[8] || 1, n: q[9] },
    ev: partir(a[7], ';').map(e => { const b = e.split(','); return { n: N(b[0]), k: b[1], a: b.slice(2).map(N) }; }), viga: a[8] ? a[8].split(',').map(N) : null };
}
function aplicarFoto(m, f, mem, yo) {
  if (f.zona > m.zona) { if (m.sinPlan(f.zona)) { m.pideZona = f.zona; return; }   /* llega con el registro de la tribu, por la misma vía que esta foto */ m.irA(f.zona); m.hechos = Math.max(m.hechos, 0); mem.lista = false; } if (f.zona < m.zona) return;
  if (m.nivel.tronco && f.viga && f.viga.length === 3 && f.viga.every(Number.isFinite)) { const [a, w, s] = f.viga, M = { a: Math.max(-TRONCO.maximo, Math.min(TRONCO.maximo, a)), w: Math.max(-TRONCO.tope, Math.min(TRONCO.tope, w)), s: Math.max(TRONCO.rocaMin, Math.min(TRONCO.rocaMax, s)) }; if (!m.viga.meta && !m.viga.sobre.has('yo')) Object.assign(m.viga, M); m.viga.meta = M; }
  if (m.nivel.polea && f.viga && f.viga.length === 3 && f.viga.every(Number.isFinite)) { const [h, v, s] = f.viga, M = { h: Math.max(0, Math.min(POLEA.recorrido, h)), v: Math.max(-POLEA.vel, Math.min(POLEA.vel, v)), s: Math.max(-POLEA.mesa, Math.min(POLEA.lejos, s)) }; if (!m.izada.meta && !m.izada.encima.has('yo')) Object.assign(m.izada, M); m.izada.meta = M; }
  m.salidos = Math.max(m.salidos, f.salidos); const ya = new Map(m.malos.map(e => [e.id, e]));
  m.malos = f.malos.map(q => { const e = ya.get(q.id); if (!e) return { ...q, tx: q.x, ty: q.y, t: 0, toque: 0 }; if (q.hp < e.hp) e.toque = 0.12; Object.assign(e, { tx: q.x, ty: q.y, vx: q.vx, dir: q.dir, hp: q.hp, acc: q.acc, n: q.n, lento: q.lento, quema: q.quema }); return e; });
  if (f.jefe) { const j = m.jefe; if (!j) { m.jefe = { ...f.jefe, tx: f.jefe.x, ty: f.jefe.y, tg: f.jefe.g, vy: 0, toque: 0 }; m.ev.push({ k: 'jefe', i: m.nivel.i }); }
    else { if (f.jefe.hp < j.hp) j.toque = 0.12; const nueva = j.s !== f.jefe.s || j.acc !== f.jefe.acc; if (j.acc !== 'cae') { j.acc = f.jefe.acc; j.hp = Math.min(j.hp, f.jefe.hp); } if (nueva || Math.abs(j.t - f.jefe.t) > 0.25) j.t = f.jefe.t; Object.assign(j, { s: f.jefe.s, n: f.jefe.n, dir: f.jefe.dir, max: f.jefe.max, tx: f.jefe.x, ty: f.jefe.y, tg: f.jefe.g }); } }
  for (const e of f.ev) { if (e.n <= mem.ev) continue; mem.ev = e.n; if (!mem.lista) continue; const a = e.a; if (e.k === 'b') m.ponerBala({ tipo: BALAS[a[0]] || 'saco', x: a[1], y: a[2], vx: a[3], vy: a[4], g: a[5] }); else if (e.k === 'c') { m.malos = m.malos.filter(q => q.id !== a[0]); m.caeMalo({ id: a[0], tipo: TE[a[1]] || TE[0], x: a[2], y: a[3], n: a[5] || 0 }, a[4] === yo ? 'yo' : a[4]); } }
  mem.lista = true;
}
/* oir(ruta, f) y guardar(ruta, texto): de base/store.js. llave: solo juegan juntos quienes tienen el mismo recorrido */
export function crearRed({ tribu, yo, mundo: m, oir, guardar, reservar = null, ahora = () => performance.now(), alEntrar = () => {}, alSalir = () => {} }) {
  let manda = -1, epoca = 0, seq = 0, ultima = -1, foto = null, oida = ahora(), envio = 0, envioM = 0, vuelo = 0, mem = { ev: 0 }, txt = '', latido = 0, abierta = false; const mios = new Map(), gente = new Map(); let sello = Date.now() % 1e7 * 10;
  m.lugar = yo;
  /* Registros únicos de la tribu, escritos solo si nadie lo hizo antes: «b» presupuesto de maderas, «d» proyecto elegido. Los decide el servidor, así que no importa quién coordine ni si se cae */
  if (reservar) m.enTribu = true; let pidiendo = false, pedido = -1e9, pausa = 1200;
  const unico = (k, t) => { if (t === undefined || t === null) return; if (k === 'b') { if (!m.presupuesto && (+t === 2 || +t === 4)) m.presupuesto = +t; } else if (k[0] === 'z') m.fija(+k[1], +t); else if (k === 'p') m.pacta(t); else if (k === 'r' || k[0] === 'c') m.anota(k, t); else m.confirma(t); };
  /* «z1» a «z4»: tamaño de cada zona en las sesiones con reloj. Lo propone cualquiera al caer el jefe (o al llegar tarde) y vale el primero */
  const zonaPorFijar = () => { const z = m.venceT ? m.zona + 1 : m.pideZona || [...m.provisionales][0] || 0; return z && (m.sinPlan(z) || m.esProvisional(z)) ? z : 0; };
  const registrar = t => { if (!reservar || !abierta || pidiendo || t - pedido < pausa) return; const z = zonaPorFijar(), W = m.nivel.taller && !m.taller.hecho, k = z ? 'z' + z : !W ? '' : !m.presupuesto ? 'b' : m.taller.pide ? 'd' : '', pac = k ? null : m.porPactar(), lib = k ? null : pac ? ['p', pac] : m.porAnotar(); if (lib) { const [c, v] = lib; pidiendo = true; pedido = t; pausa = 1200; reservar(tribu + '/' + c, v).then(si => { pausa = si ? 250 : 500; if (si) unico(c, v); }).catch(() => {}).finally(() => { pidiendo = false; }); return; } if (!k) return; pausa = 1200; const x = z ? String(m.tramos[z] || m.propuesta(z)) : k === 'b' ? String(m.costo()) : m.decision(); pidiendo = true; pedido = t;
    reservar(tribu + '/' + k, x).then(si => { if (si) unico(k, x); }).catch(() => {}).finally(() => { pidiendo = false; }); };   /* si otro llegó antes, su valor llega por «oir»; si falló la red, se vuelve a intentar */
  const cerrar = oir(String(tribu), (r, d) => { abierta = true;
    if (r === '/') { if (d) { unico('b', d.b); unico('d', d.d); [1, 2, 3, 4].forEach(z => unico('z' + z, d['z' + z])); unico('p', d.p); unico('r', d.r); for (let n = 1; n < 10; n++) unico('c' + n, d['c' + n]); } if (d && d.e) recibe(d.e); if (d && d.m) (Array.isArray(d.m) ? d.m.map((t, s) => [s, t]) : Object.entries(d.m)).forEach(([s, t]) => t && mios.set(N(s), t)); }
    else if (r === '/b' || r === '/d') unico(r[1], d); else if (/^\/(z[1-4]|p|r|c[1-9])$/.test(r)) unico(r.slice(1), d); else if (r === '/e') recibe(d); else if (r.startsWith('/m/')) { const s = N(r.slice(3)); if (d) mios.set(s, d); } });
  function recibe(d) { const f = leerFoto(d); if (!f) return; if (f.epoca < epoca || (f.epoca === epoca && manda >= 0 && f.de > manda)) return;
    if (f.de === yo) { if (m.modo !== 'manda' && !txt) epoca = f.epoca; return; }                    /* mi propia foto, de antes de recargar */
    if (f.epoca > epoca || f.de !== manda) { epoca = f.epoca; manda = f.de; ultima = -1; } if (f.seq <= ultima) return; ultima = f.seq; foto = f; }
  const ser = modo => { if (m.modo === modo) return; m.modo = modo; if (modo === 'manda') { manda = yo; m.nEv = Math.max(m.nEv, mem.ev + 1); m.diario = []; m.malos.forEach(e => { e.y0 = e.y0 ?? e.y; e.vy = 0; e.suelo = true; }); if (m.jefe) { m.jefe.vy = 0; m.jefe.vt = m.jefe.vt ?? RITMO * (1 - m.jefe.hp / m.jefe.max); if (m.jefe.acc === 'salta') { m.jefe.acc = 'quieto'; m.jefe.t = 0; m.jefe.y = 0; } } } else { m.malos.forEach(e => { e.tx = e.x; e.ty = e.y; }); if (m.jefe) Object.assign(m.jefe, { tx: m.jefe.x, ty: m.jefe.y, tg: m.jefe.g }); mem = { ev: 0 }; } };
  const mandar = (ruta, t) => { if (vuelo > 4) return false; vuelo++; guardar(tribu + '/' + ruta, t).catch(() => {}).finally(() => { vuelo--; }); return true; };
  return {
    get manda() { return manda; }, get epoca() { return epoca; }, get abierta() { return abierta; }, gente,
    /* Una vez por cuadro, antes de m.paso */
    tic() {
      const t = ahora(); if (t - latido > 1500) { oida = t; gente.forEach(g => { g.t = t; }); } latido = t;       /* este equipo estuvo dormido: no culpar a los demás */
      mios.forEach((d, s) => { if (s === yo) return; const q = leerMio(d); if (!q) return; let g = gente.get(s); if (!g) { g = { seq: q.seq, t: t - AUSENTE - 1, ac: Math.max(0, ...q.ac.map(a => a.n)), primera: true }; gente.set(s, g); if (abierta && !g.viejo) g.viejo = q.seq; }
        if (q.seq === g.seq && g.primera) return; if (q.seq === g.seq) return; g.seq = q.seq; g.t = t; g.primera = false;
        let o = m.otros.get(s); if (!o) { o = { s, x: q.x, y: q.y, tx: q.x, ty: q.y }; m.otros.set(s, o); alEntrar(s, o); }
        const zonaNueva = o.zona !== q.zona; Object.assign(o, { zona: q.zona, hechos: q.hechos, tx: q.x, ty: q.y, vx: q.vx, vy: q.vy, dir: q.dir, suelo: q.suelo, lee: q.lee, cansado: q.cansado, lista: q.lista, burbuja: q.burbuja, cuelga: q.cuelga, vida: q.vida, arma: q.arma, fuerza: q.fuerza, puntos: q.puntos, obra: q.obra, lleva: q.lleva, taller: q.taller, aldea: q.aldea, banco: q.banco, visto: 0 }); if (zonaNueva) { o.x = q.x; o.y = q.y; }
        if (q.ges && q.ges[0] !== g.ges && q.ges[1] >= 0 && q.ges[1] < GESTOS.length) { g.ges = q.ges[0]; o.gesto = q.ges[1]; o.gestoT = 2.8; m.ev.push({ k: 'gesto', s, i: o.gesto }); }
        for (const a of q.ac) { if (a.n <= g.ac) continue; g.ac = a.n; if (q.zona !== m.zona) continue; if (a.k === 't') { m.lanzar(s, a.a); o.atq = 0.24; } else if (m.modo !== 'sigue') m.aplicarGolpe(a.id, a.dano, s, a.arma); } });
      mios.clear(); gente.forEach((g, s) => { if (m.otros.has(s) && t - g.t > AUSENTE) { m.otros.delete(s); alSalir(s); } });
      /* ¿Quién manda? Quien publica; si se calla, el de lugar más bajo entre los presentes */
      const vivos = [yo, ...m.otros.keys()].sort((a, b) => a - b), orden = vivos.indexOf(yo);
      if (foto) { const f = foto; foto = null; oida = t; if (manda !== yo) { ser('sigue'); aplicarFoto(m, f, mem, yo); } }
      if (manda === yo) ser('manda'); else if (t - oida > (manda < 0 ? 900 : CALLA) + 600 * orden && abierta) { epoca++; seq = 0; ser('manda'); oida = t; }
      registrar(t);
      if (t - envio >= CADA) { const s = escribirMio(m, 0); if (s !== txt || t - envio > QUIETO) { if (mandar('m/' + yo, escribirMio(m, ++sello))) { txt = s; envio = t; } } }
      if (m.modo === 'manda' && t - envioM >= (m.malos.length || m.jefe || (m.nivel.tronco && (m.viga.sobre.size || Math.abs(m.viga.w) > 0.02)) || (m.nivel.polea && (m.izada.encima.size || Math.abs(m.izada.v) > 0.02)) ? CADA : QUIETO)) { if (mandar('e', escribirFoto(m, { yo, epoca, seq: seq + 1 }))) { seq++; envioM = t; } }
    },
    /* Al ganar: una última foto para que todos vean caer al jefe */
    ultima() { if (m.modo === 'manda') { vuelo = 0; mandar('e', escribirFoto(m, { yo, epoca, seq: ++seq })); } mandar('m/' + yo, escribirMio(m, ++sello)); },
    cerrar() { cerrar(); if (m.modo !== 'solo') { m.modo = 'solo'; } m.otros.clear(); }
  };
}

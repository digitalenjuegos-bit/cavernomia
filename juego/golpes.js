/* Efectos de ataque: estelas que siguen lo lanzado, sello propio de cada personaje, avisos y golpes de enemigos y jefes, y marcas en el suelo
   que se borran solas. Solo dibujo: no toca reglas, red ni nota. Todo tiene tope fijo para que cuatro jugadores no tapen la acción. */
import * as THREE from 'three';
const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a), HUMO = { f: 0, op: 0.45, crece: 2, fr: 2.4 };
/* color de la estela, del arco al lanzar y del estallido */
export const SELLO = {
  roco: { c: '#ffb45a', e(P, x, y, k) { P.echar(x, y, { f: 2, c: ['#e58a2b', '#8a5a34', '#c9a06a'], n: 6 * k, t: 0.18, v: 6.5, g: 17, d: 0.6, sube: 2.2 }); P.echar(x, y, { ...HUMO, c: ['#c9a06a', '#a9825a'], n: 3 * k, t: 0.56, v: 2, d: 0.5 }); } },
  uma: { c: '#c07bff', e(P, x, y, k) { P.echar(x, y, { f: 2, c: ['#b765e8', '#7c44ad', '#e2b6ff'], n: 9 * k, t: 0.18, est: 2.3, v: 5.5, fr: 3.2, g: 2.5, d: 0.75 }); P.echar(x, y, { f: 4, c: '#e6c4ff', luz: 1, n: 2 * k, t: 0.48, v: 2, d: 0.35, giro: 0 }); } },
  tuga: { c: '#8fe06a', e(P, x, y, k) { P.echar(x, y, { f: 3, c: '#a9f08a', luz: 0.2, op: 1, int: 1.4, t: 1.05, crece: 1.7, d: 0.34 }); P.echar(x, y, { f: 2, c: ['#4d9a4a', '#8fd06a', '#2f6b34'], n: 8 * k, t: 0.18, est: 1.7, v: 4.2, fr: 1.6, g: 6, d: 0.8, sube: 1.6 }); } },
  /* tres zarpazos */
  kiru: { c: '#dfe8ff', e(P, x, y, k, dir) { for (const i of [-1, 0, 1]) P.echar(x + i * 0.2 * dir, y + i * 0.17, { f: 1, c: '#e8efff', luz: 0.4, int: 2, t: 0.28, est: 5, giro: -dir * 0.95, d: 0.2 + i * 0.04, v: 0 }); P.echar(x, y, { f: 2, c: ['#77809a', '#c4cce0'], n: 5 * k, t: 0.13, v: 6, g: 10, d: 0.45 }); } },
  brasa: { c: '#ff7a2a', e(P, x, y, k) { P.echar(x, y, { f: 1, c: ['#ffd070', '#ff8a2a', '#ff4a12'], luz: 1, int: 2.8, n: 13 * k, t: 0.13, v: 7, g: 9, d: 0.7, sube: 1.5 }); P.echar(x, y, { f: 1, c: ['#ffa040', '#ff5a1a'], luz: 1, int: 1.5, n: 4 * k, t: 0.59, v: 1.6, sube: 1.6, crece: -0.6, d: 0.36 }); } },
  lago: { c: '#5cc4ff', e(P, x, y, k) { P.echar(x, y, { f: 3, c: '#a9e4ff', luz: 0.2, op: 1, int: 1.4, t: 0.84, crece: 2.2, d: 0.36 }); P.echar(x, y, { f: 5, c: ['#4fb4ea', '#8fdcff', '#d6f4ff'], n: 11 * k, t: 0.18, v: 5.6, g: 15, d: 0.65, sube: 2.4 }); } } };
const BALA = { moneda: ['#ffd23c', '#ff8a3a'], saco: ['#e0b070', '#8a5a34'], espina: ['#ff7aa2', '#ffc0d4'], nieve: ['#dff4ff', '#8fd4ff'], fuego: ['#ffb03a', '#ff4a1a'], hueso: ['#fff1d6', '#c9b284'] }, deBala = t => BALA[t] || BALA.hueso;
export const selloDe = p => SELLO[String(p || '').split('-')[0]] || SELLO.roco;

const dueno = q => q.de !== undefined && q.de !== 'yo';   /* lanzado por un compañero: más discreto */

export function crearGolpes(esc, P, { piso }) {
  let fino = true;
  /* ── Estelas ── una malla y una orden de dibujo: 20 cintas de 9 puntos */
  const N = 20, K = 9, pos = new Float32Array(N * K * 2 * 3), col = new Float32Array(N * K * 2 * 4), g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < N; i++) for (let k = 0; k < K - 1; k++) { const a = (i * K + k) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const aP = new THREE.BufferAttribute(pos, 3), aC = new THREE.BufferAttribute(col, 4); aP.setUsage(THREE.DynamicDrawUsage); aC.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', aP); g.setAttribute('color', aC); g.setIndex(I);
  const cinta = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); cinta.frustumCulled = false; cinta.renderOrder = 4; esc.add(cinta);
  const R = new Map(), tono = new THREE.Color(), HOJA = Array.from({ length: N }, () => null); let vacia = true;
  function estela(id, x, y, c, ancho, op = 0.75) { let r = R.get(id); if (!r) { const i = HOJA.findIndex(h => !h); if (i < 0) return true; tono.set(c); r = { i, L: [], c: [tono.r, tono.g, tono.b], ancho, op }; HOJA[i] = r; R.set(id, r); r.viva = 2; r.L.unshift([x, y]); return true; } r.viva = 2; /* la punta sigue al objeto; un punto nuevo solo cada 0,17: así lo lento también deja estela */ if (r.L.length > 1 && Math.hypot(x - r.L[1][0], y - r.L[1][1]) < 0.17) { r.L[0][0] = x; r.L[0][1] = y; } else { r.L.unshift([x, y]); if (r.L.length > K) r.L.pop(); } return false; }
  function cintas() { if (!R.size && vacia) return; vacia = !R.size; col.fill(0); for (const [id, r] of R) { if (--r.viva < 1) { r.L.pop(); r.op *= 0.8; } if (r.L.length < 2) { if (r.viva < 1) { HOJA[r.i] = null; R.delete(id); } continue; } const n = r.L.length; for (let k = 0; k < K; k++) { const q = r.L[Math.min(k, n - 1)], a = r.L[Math.max(0, Math.min(k, n - 1) - 1)], b = r.L[Math.min(n - 1, k + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1, u = Math.min(1, k / (n - 1)), w = r.ancho * (1 - u) * 0.5, v = (r.i * K + k) * 2; for (const s of [0, 1]) { const m = s ? 1 : -1, p = (v + s) * 3, c = (v + s) * 4; pos[p] = q[0] - dy / l * w * m; pos[p + 1] = q[1] + dx / l * w * m; pos[p + 2] = 0.08; col[c] = r.c[0]; col[c + 1] = r.c[1]; col[c + 2] = r.c[2]; col[c + 3] = r.op * (1 - u) * (1 - u); } } } aP.needsUpdate = aC.needsUpdate = true; }
  /* ── Marcas en el suelo ── ocho grietas que se apagan en 2,6 s; nunca cuelgan sobre un hueco */
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; { const x = cv.getContext('2d'); x.translate(128, 128); const gr = x.createRadialGradient(0, 0, 8, 0, 0, 92); gr.addColorStop(0, 'rgba(255,255,255,.62)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(-128, -128, 256, 256); x.strokeStyle = '#fff'; x.lineCap = 'round'; let s = 7; const az7 = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) { let a = i * TAU / 9 + az7() * 0.5, X = 0, Y = 0; for (let k = 0; k < 5; k++) { x.lineWidth = 9 - k * 1.7; x.beginPath(); x.moveTo(X, Y); a += (az7() - 0.5) * 0.9; const l = 12 + az7() * 13; X += Math.cos(a) * l; Y += Math.sin(a) * l; x.lineTo(X, Y); x.stroke(); } } }
  const tex = new THREE.CanvasTexture(cv), gM = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), M = Array.from({ length: 8 }, () => { const o = new THREE.Mesh(gM, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); o.visible = false; o.renderOrder = 2; esc.add(o); return { o, t: 9 }; });
  let zona = 0; const GRIETA = [['#1c1008', 0.95], ['#0c0805', 0.95], ['#2a1206', 0.95], ['#0a2a4a', 0.95], ['#ff6a1a', 0.95]];
  function marca(x, y, r) { const h = piso(x, y + 0.3); if (h < -50 || y - h > 1.6) return; while (r > 0.5 && [-0.8, 0.8].some(k => Math.abs(piso(x + k * r, h + 0.3) - h) > 0.12)) r -= 0.35; if (r <= 0.5) return; const q = M.reduce((a, b) => (b.t > a.t ? b : a)); q.t = 0; q.r = r; q.op = GRIETA[zona][1]; q.o.material.color.set(GRIETA[zona][0]); q.o.position.set(x, h + 0.09, 0.1); q.o.rotation.y = Math.random() * TAU; }
  /* sombra que crece bajo el jefe mientras cae */
  const cs = document.createElement('canvas'); cs.width = cs.height = 64; { const x = cs.getContext('2d'), gr = x.createRadialGradient(32, 32, 3, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(0.6, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  const sombra = new THREE.Mesh(gM, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false })); sombra.visible = false; sombra.renderOrder = 2; esc.add(sombra);
  const arco = (x, y, dir, c, t = 1.15, op = 0.85) => P.echar(x, y, { f: 6, c, luz: 0.3, int: 1.5, op, t, d: 0.2, crece: 0.35, giro: dir > 0 ? 0 : Math.PI, v: 0 });
  /* Llegada propia de cada jefe, por zona */
  const LLEGA = [
    (x, w) => { for (const s of [-1, 1]) P.echar(x + s * w, 0.5, { ...HUMO, c: ['#d8c090', '#b59a6a'], n: 9, t: 1, v: 6, dir: s > 0 ? 0.35 : Math.PI - 0.35, abre: 0.5, d: 1 }); P.echar(x, 0.3, { f: 2, c: ['#6d8f3a', '#8a6a3a'], n: 14, t: 0.16, v: 9, dir: Math.PI / 2, abre: 1.1, g: 16, d: 0.9 }); },
    x => { P.echar(x, 0.5, { f: 2, c: ['#4f9a3a', '#8fd05a', '#2f6b2a'], n: 24, t: 0.2, est: 1.8, v: 9, dir: Math.PI / 2, abre: 1.2, g: 5, fr: 1.6, d: 1.4 }); P.echar(x, 1, { f: 1, c: '#ffd23c', luz: 1, int: 2, n: 10, t: 0.16, v: 8, dir: Math.PI / 2, abre: 1, g: 15, d: 0.9 }); },
    (x, w) => { for (const s of [-0.8, 0, 0.8]) P.echar(x + s * w, 0.2, { f: 5, c: ['#8fdcff', '#d6f4ff', '#5cb8e8'], n: 13, t: 0.2, v: 12, dir: Math.PI / 2, abre: 0.35, g: 17, d: 1.2 }); P.echar(x, 0.6, { ...HUMO, c: '#e6f7ff', n: 8, t: 0.9, v: 4, d: 0.9 }); },
    (x, w) => { P.echar(x, 1, { ...HUMO, c: ['#eaf6ff', '#bfe0f5'], op: 0.6, n: 18, t: 1.3, v: 6, d: 1.3, xy: w }); P.echar(x, 0.3, { f: 2, c: ['#e6f7ff', '#8fcdf0'], n: 18, t: 0.2, est: 1.6, v: 10, dir: Math.PI / 2, abre: 1.1, g: 15, d: 1 }); },
    (x, w) => { for (const s of [-1, 0, 1]) P.echar(x + s * w * 0.8, 0.1, { f: 1, c: ['#ffd070', '#ff8a2a', '#ff4a12'], luz: 1, int: 2.2, n: 13, t: 0.3, v: 11, dir: Math.PI / 2, abre: 0.4, g: 14, d: 1, crece: -0.5 }); P.echar(x, 0.6, { ...HUMO, c: '#4a3a36', n: 6, t: 0.9, v: 3, sube: 2, d: 1.2 }); }];
  const J = {}, B = new Map(), acM = new Map();
  return {
    set fino(v) { fino = v; }, get fino() { return fino; }, marca, get marcas() { return M.filter(q => q.t < 2.6).length; }, get estelas() { return R.size; },
    limpia(z) { zona = z; for (const q of M) { q.t = 9; q.o.visible = false; } R.clear(); HOJA.fill(null); col.fill(0); aC.needsUpdate = true; acM.clear(); J.s = undefined; sombra.visible = false; },
    /* algo lanzado por alguien de la tribu. o: quien lo lanzó */
    tiro(id, q, quien, o) { const s = selloDe(quien); if (estela('t' + id, q.x, q.y, s.c, q.carga ? 0.8 : 0.5, dueno(q) ? 0.5 : 0.9) && o && fino) arco(o.x + q.dir * 0.75, o.y + 0.95, q.dir, s.c, q.carga ? 1.7 : 1.15, dueno(q) ? 0.5 : 1); },
    bala(id, q) { estela('b' + id, q.x, q.y, deBala(q.tipo)[0], 0.75, 0.9); if (q.tipo === 'fuego' && Math.random() < 0.35) P.echar(q.x, q.y, { f: 1, c: '#ff9a3a', luz: 1, int: 2, t: 0.12, v: 1, d: 0.4, g: -2 }); else if (q.tipo === 'nieve' && Math.random() < 0.25) P.echar(q.x, q.y, { ...HUMO, c: '#dff4ff', t: 0.22, d: 0.4 }); },
    impacto(quien, x, y, { fuerte = false, dir = 1, mio = true } = {}) { selloDe(quien).e(P, x, y, (fuerte ? 1.5 : 1) * (mio ? 1 : 0.55) * (fino ? 1 : 0.6), dir); if (fuerte) marca(x, y, 1.1); },
    evento(e) { const k = e.k;
      if (k === 'bala') { const c = deBala(e.tipo); P.echar(e.x, e.y, { f: 3, c: c[0], luz: 0.6, t: 0.5, crece: 1.5, d: 0.22 }); P.echar(e.x, e.y, { f: 1, c: c[0], luz: 1, int: 1.7, t: 0.8, d: 0.12 }); if (fino) P.echar(e.x, e.y, { f: 1, c, luz: 1, int: 1.8, n: 4, t: 0.1, v: 4, d: 0.3 }); }
      else if (k === 'rompe') { const c = deBala(e.tipo); if (e.tipo === 'nieve') P.echar(e.x, e.y + 0.1, { ...HUMO, c: '#e6f5ff', n: 5, t: 0.4, v: 2, d: 0.6 }); P.echar(e.x, e.y + 0.1, { f: e.tipo === 'fuego' ? 1 : 2, c, luz: e.tipo === 'fuego' ? 1 : 0, int: e.tipo === 'fuego' ? 2.4 : 1, n: 7, t: 0.12, v: 4.5, g: 13, d: 0.5, sube: 2 }); }
      else if (k === 'dolor') { for (const s of [-1, 1]) P.echar(e.x, e.y, { f: 1, c: '#ff5a4a', luz: 0.8, int: 1.7, t: 0.17, est: 8, giro: s * 0.8, d: 0.2, v: 0 }); P.echar(e.x, e.y, { f: 3, c: '#ff8a7a', luz: 0.5, t: 0.8, crece: 1.3, d: 0.26 }); }
      else if (k === 'derrota') marca(e.x, e.y, 1.2); },
    /* enemigos: destello de aviso antes de atacar, polvo al correr y al rodar, estela al volar en picada */
    malo(e, dt) { const a = e.acc || '', v = Math.abs(e.vx || 0), d = Math.sign(e.vx || 0) || e.dir || 1; if (acM.get(e.id) !== a) { acM.set(e.id, a); if (a === 'lanza' || a === 'abre' || a === 'aire') { P.echar(e.x, e.y + 1.9, { f: 4, c: '#ffe27a', luz: 1, int: 1.7, t: 0.85, d: 0.32, giro: 0, v: 0 }); } }
      if (e.tipo === 'especulo') { if (v + Math.abs(e.vy || 0) > 5) estela('m' + e.id, e.x - d * 0.3, e.y + 0.4, '#ffd9b0', 0.5, 0.4); }
      else if (v > 3.2 && e.y - piso(e.x, e.y + 0.2) < 0.2 && Math.random() < dt * (e.tipo === 'rodador' ? 26 : 13) * (fino ? 1 : 0.5)) { P.echar(e.x - d * 0.5, e.y + 0.12, { ...HUMO, c: ['#cbb490', '#a48c6c'], op: 0.4, t: 0.3, v: 1.4, d: 0.45, sube: 0.6 }); if (e.tipo === 'rodador' && Math.random() < 0.5) P.echar(e.x - d * 0.35, e.y + 0.1, { f: 1, c: '#ffc060', luz: 1, int: 2.4, t: 0.07, v: 4, dir: d > 0 ? 2.5 : 0.6, abre: 0.4, g: 10, d: 0.35 }); } },
    /* jefe: sale de su estado, igual en todos los equipos; nada se dispara dos veces */
    jefe(j, w, dt) { if (!j) { sombra.visible = false; J.s = undefined; return; } if (J.s !== j.s || J.acc !== j.acc) { J.s = j.s; J.acc = j.acc; J.t = -1; } const pasa = t => J.t < t && j.t >= t, y0 = Math.max(0, piso(j.x, 1)), T = j.t;
      sombra.visible = j.acc === 'entra' && T < 0.85; if (sombra.visible) { const u = Math.min(1, T / 0.8); sombra.position.set(j.x, y0 + 0.05, 0.1); sombra.scale.set(w * (0.5 + 1.1 * u), 1, w * (0.35 + 0.6 * u)); sombra.material.opacity = 0.25 + 0.55 * u; }
      if (j.acc === 'entra' && pasa(0.8) && T < 1.3) { LLEGA[zona](j.x, w); marca(j.x, y0, 3.2); }
      else if (j.acc === 'embiste' && T > 0.9) { if (fino) estela('jefe', j.x - j.dir * w * 0.5, j.y + 1.2, GRIETA[zona][0] === '#ff6a1a' ? '#ff8a3a' : '#fff1d6', 2.2, 0.28); }
      else if (j.acc === 'choca' && J.t < 0) marca(j.x + j.dir * w * 0.6, y0, 1.8);
      else if (j.acc === 'onda' && J.t < 0 && T < 0.6) marca(j.x, y0, 2.8);
      else if (j.acc === 'cae' && pasa(1.1)) marca(j.x, y0, 3.2);
      J.t = Math.max(J.t, T); },
    paso(dt) { if (dt > 0) cintas(); for (const q of M) { q.t += dt; q.o.visible = q.t < 2.6; if (q.o.visible) { const s = q.r * Math.min(1, 0.55 + q.t * 6); q.o.scale.set(s, 1, s * 0.95); q.o.material.opacity = q.op * Math.min(1, (2.6 - q.t) / 1.5); } } } };
}

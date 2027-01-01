/* Esqueleto y resortes de la tribu. La malla del cuerpo se reparte entre huesos según la posición de cada punto:
   cadera, pecho, cabeza, falda y pelo (copete, cola y dos mechones). Solo dibuja: no toca reglas ni red. */
import * as THREE from 'three';
/* Resorte amortiguado; se parte el tiempo para que no explote en equipos lentos */
export class Resorte { constructor(x = 0) { this.x = x; this.v = 0; } paso(meta, k, c, dt) { const n = Math.min(8, Math.ceil(dt / 0.012)) || 1, h = Math.min(dt, 0.1) / n; for (let i = 0; i < n; i++) { this.v += ((meta - this.x) * k - this.v * c) * h; this.x += this.v * h; } return this.x; } }
const ss = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/* hueso: [padre, x, y, z] medidos de pie, en metros del juego */
const HUESOS = { cadera: [null, 0, 0.42, 0], falda: ['cadera', 0, 0.42, 0], pecho: ['cadera', 0, 0.56, 0], cabeza: ['pecho', 0, 0.9, 0], copete: ['cabeza', 0, 1.48, -0.03], cola: ['cabeza', 0, 1.5, -0.3], mechonI: ['cabeza', -0.36, 1.2, 0.03], mechonD: ['cabeza', 0.36, 1.2, 0.03] }, ORDEN = Object.keys(HUESOS), I = Object.fromEntries(ORDEN.map((n, i) => [n, i]));
const SUELTO = { tuga: 0.15, kiru: 0.35 };   /* casco y capucha casi no se mecen */
const hechas = new WeakMap();
function repartir(geo) {
  if (hechas.has(geo)) return hechas.get(geo); const p = geo.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), W = [], lado = Math.abs(x) > 0.3 && y > 0.5, cab = lado || z < -0.36 ? 1 : ss(0.83, 0.92, y);
    if (cab > 0) { const m = ss(0.3, 0.4, Math.abs(x)) * ss(1.2, 0.9, y), co = ss(-0.38, -0.6, z), cp = ss(1.5, 1.86, y) * (1 - co), t = Math.min(1, m + co + cp); if (m) W.push([x < 0 ? I.mechonI : I.mechonD, m * cab]); if (co) W.push([I.cola, co * cab]); if (cp) W.push([I.copete, cp * cab]); W.push([I.cabeza, (1 - t) * cab]); }
    if (cab < 1) { const pe = ss(0.4, 0.66, y), fa = ss(0.42, 0.24, y), r = 1 - cab; if (pe) W.push([I.pecho, pe * r]); if (fa) W.push([I.falda, fa * r]); W.push([I.cadera, Math.max(0, 1 - pe - fa) * r]); }
    W.sort((a, b) => b[1] - a[1]); const L = W.slice(0, 4), s = L.reduce((q, w) => q + w[1], 0) || 1; L.forEach(([b, w], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = w / s; }); }
  const g = geo.clone(); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); hechas.set(geo, g); return g;
}
/* Brazo o pierna de una sola malla (renovación V1.0): tres huesos sueltos que figuras.js coloca en cada cuadro.
   cortes: alturas de las dos articulaciones · ancho: cuánto se mezclan · pivotes: alto de cada hueso de pie · lado -1: copia en espejo */
const listas = new WeakMap();
function repartirMiembro(geo, cortes, ancho, lado) {
  let d = listas.get(geo); if (!d) listas.set(geo, d = {}); if (d[lado]) return d[lado];
  const g = geo.clone(), p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const y = p.getY(i), b = ss(cortes[0] + ancho[0], cortes[0] - ancho[0], y), c = ss(cortes[1] + ancho[1], cortes[1] - ancho[1], y); si.set([0, 1, 2, 0], i * 4); sw.set([1 - b, b * (1 - c), b * c, 0], i * 4); }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  if (lado < 0) { const q = g.attributes.normal; for (let i = 0; i < n; i++) { p.setX(i, -p.getX(i)); q.setX(i, -q.getX(i)); } const ix = g.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
  return d[lado] = g;
}
export function crearMiembro(malla, { pivotes, cortes, ancho, lado }) {
  const H = pivotes.map(y => { const b = new THREE.Bone(); b.position.y = y; b.updateMatrixWorld(true); return b; }), esq = new THREE.Skeleton(H), nada = new THREE.Matrix4(), g = new THREE.Group();
  for (const o of malla.children) { const s = new THREE.SkinnedMesh(repartirMiembro(o.geometry, cortes, ancho, lado), o.material); s.castShadow = true; s.frustumCulled = false; s.bind(esq, nada); g.add(s); }
  return { g, H, suelta() { esq.dispose(); } };
}
/* cuerpo: grupo del cuerpo · malla: modelo ya armado · caras: grupos que van pegados a la cabeza */
export function crearEsqueleto(tipo, cuerpo, malla, caras) {
  const H = {}; for (const n of ORDEN) { const [pa, x, y, z] = HUESOS[n], b = H[n] = new THREE.Bone(); if (pa) { const q = HUESOS[pa]; b.position.set(x - q[1], y - q[2], z - q[3]); H[pa].add(b); } else b.position.set(x, y, z); }
  H.cadera.updateMatrixWorld(true); const esq = new THREE.Skeleton(ORDEN.map(n => H[n])), nada = new THREE.Matrix4(); cuerpo.add(H.cadera);
  for (const o of [...malla.children]) { const s = new THREE.SkinnedMesh(repartir(o.geometry), o.material); s.castShadow = o.castShadow; s.frustumCulled = false; malla.remove(o); malla.add(s); s.bind(esq, nada); }
  for (const c of caras) { H.cabeza.add(c); c.position.y -= 0.9; }
  const R = Object.fromEntries(['cox', 'coz', 'clx', 'cly', 'mx', 'mz', 'fx', 'fz', 'lx', 'ly', 'lz'].map(n => [n, new Resorte()])), k0 = SUELTO[tipo] ?? 1; let vf0 = 0, vy0 = 0;
  const lim = (x, a) => Math.max(-a, Math.min(a, x));
  return { H, suelta() { esq.dispose(); },
    /* incl: inclinación y giro que antes hacía el cuerpo entero; se reparten por la columna y la cabeza compensa para seguir mirando al frente */
    mueve({ vf, vl, vy, aire, golpe, ix, iy, iz, mira }, dt) {
      const af = lim((vf - vf0) / Math.max(dt, 0.008), 60), ay = lim((vy - vy0) / Math.max(dt, 0.008), 90); vf0 = vf; vy0 = vy; const cae = aire ? Math.max(0, -vy) : 0, sube = aire ? Math.max(0, vy) : 0;
      const lx = R.lx.paso(ix, 260, 22, dt), ly = R.ly.paso(iy, 320, 24, dt), lz = R.lz.paso(iz, 200, 17, dt);
      H.cadera.rotation.set(lx * 0.2, ly * 0.3, lz * 0.5); H.pecho.rotation.set(lx * 0.5, ly * 0.7, lz * 0.5); H.cabeza.rotation.set(-lx * 0.42, -ly * 0.72 + mira, -lz * 0.6);
      if (golpe) { R.cox.v += 5 * golpe; R.clx.v -= 7 * golpe; R.mx.v += 2 * golpe; R.mz.v += 5 * golpe; }
      H.copete.rotation.x = k0 * lim(R.cox.paso(-vf * 0.055 - af * 0.006 + sube * 0.01, 150, 8, dt), 0.75); H.copete.rotation.z = k0 * lim(R.coz.paso(vl * 0.05 + lz, 150, 8, dt), 0.5); H.copete.scale.y = 1 + k0 * lim(cae * 0.02 - sube * 0.012, 0.25);
      H.cola.rotation.x = k0 * lim(R.clx.paso(vf * 0.05 + cae * 0.09 - sube * 0.05 - ay * 0.001, 95, 6, dt), 1.1); H.cola.rotation.y = k0 * lim(R.cly.paso(-ly * 0.5 - vl * 0.06, 90, 6, dt), 0.8);
      const mx = k0 * lim(R.mx.paso(vf * 0.075 + af * 0.004, 110, 6.5, dt), 1), mz = k0 * lim(R.mz.paso(cae * 0.1, 110, 6.5, dt), 1.2); H.mechonI.rotation.set(mx, 0, -Math.max(-0.1, mz)); H.mechonD.rotation.set(mx, 0, Math.max(-0.1, mz));
      H.falda.rotation.x = lim(R.fx.paso(vf * 0.045 + af * 0.003, 160, 9, dt), 0.5); H.falda.rotation.z = lim(R.fz.paso(-vl * 0.03 - lz * 0.4, 160, 9, dt), 0.35); const v = 1 + Math.min(0.3, cae * 0.022); H.falda.scale.set(v, 1 - (v - 1) * 0.6, v);
    } };
}

/* Dibujo de la sala para proyectar: cada tribu en su fila, según cuánto recorrió, con su promedio de puntos.
   Contrato de base/sala-docente.js: { montar(caja), pintar(jugadores, sala, tono), limpiar() } */
import { puestos, tribu } from './tribus.js';
export const tonoDe = p => ({ roco: '#e58a2b', uma: '#9b5fd0', tuga: '#5db85a', kiru: '#8f9ab8', brasa: '#f0553a', lago: '#3a9be0' })[String(p || '').split('-')[0]] || '';
export function crearMapaSala() {
  let caja = null; const F = new Map(), foto = p => 'url("' + new URL('./podio/' + p + '.webp', import.meta.url).href + '")';
  return {
    montar(c) { caja = c; caja.textContent = ''; caja.classList.add('cv-mapa'); }, limpiar() { F.forEach(f => f.remove()); F.clear(); },
    pintar(js, sala) {
      const L = puestos(js, (sala && sala.eq) || {}), van = new Set(L.map(t => t.g)); F.forEach((f, g) => { if (!van.has(g)) { f.remove(); F.delete(g); } });
      L.slice().sort((a, b) => a.g - b.g).forEach(t => {
        let f = F.get(t.g); if (!f) { f = document.createElement('div'); f.className = 'fila'; f.innerHTML = '<div class="quien"><b></b><small></small></div><div class="pista"></div><div class="pts"></div>'; f.style.setProperty('--c', tribu(t.g).color); f.caras = new Map(); F.set(t.g, f); caja.append(f); }
        const pon = (e, x) => { if (e.textContent !== x) e.textContent = x; }; pon(f.querySelector('b'), t.pos + '.º ' + t.nombre); pon(f.querySelector('small'), t.gente.map(j => j.nombre).join(', ')); pon(f.querySelector('.pts'), String(t.puntos)); f.classList.toggle('primero', t.pos === 1 && t.puntos > 0);
        const pista = f.querySelector('.pista'), ya = new Set(t.gente.map(j => j.id)); f.caras.forEach((c, id) => { if (!ya.has(id)) { c.remove(); f.caras.delete(id); } });
        t.gente.forEach((j, i) => { let c = f.caras.get(j.id); if (!c) { c = document.createElement('div'); c.className = 'cara'; f.caras.set(j.id, c); pista.append(c); } if (c.dataset.p !== j.personaje && tonoDe(j.personaje)) { c.dataset.p = j.personaje; c.style.backgroundImage = foto(j.personaje); } c.style.left = 4 + 90 * Math.min(1, j.llegada > 0 ? 1 : j.prog) + (i - t.gente.length / 2) * 1.6 + '%'; c.style.opacity = j.activo ? 1 : 0.4; c.title = j.nombre; });
      });
    }
  };
}

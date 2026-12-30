/* Modelos hechos en Blender (carpeta modelos/) → juego/modelos/*.glb.
   Cada malla se llama «<grupo>__<material>__n». Si un archivo no carga, el juego sigue
   con las figuras simples armadas en código. */
import * as THREE from 'three';

const mat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0, ...o });
export const MAT = { fijo: mat(), liso: mat({ roughness: 0.85 }), tinte: mat({ roughness: 0.8 }), brillo: mat({ roughness: 0.28 }), luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };

/* Figuras vivas: un filo de luz en la silueta para que resalten sobre el fondo */
export const BORDE = { value: new THREE.Color(0, 0, 0) };   /* borde extra por zona: frío en el volcán, donde todo es naranja */
const filo = m => { m.onBeforeCompile = s => { s.uniforms.BORDE = BORDE; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 BORDE;').replace('#include <opaque_fragment>', 'float fl = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6); outgoingLight += (diffuseColor.rgb * .75 + vec3(.3, .27, .2)) * fl * smoothstep(-.35, .75, normal.y + normal.x * -.35) + BORDE * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.2);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'filo'; return m; };
const VIVO = { fijo: filo(mat()), liso: filo(mat({ roughness: 0.85 })), tinte: filo(mat({ roughness: 0.8 })), brillo: filo(mat({ roughness: 0.28 })), luz: MAT.luz }, vivos = new Set();
/* Grano fino de corteza y roca: relieve en el material, sin sumar triángulos. detalle 0 lo apaga en equipos lentos */
export const detalle = { value: 1 };
export const grano = (m, tipo) => { m.onBeforeCompile = s => { s.uniforms.detalle = detalle; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLo = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vLo; uniform float detalle; float gH = 0., gC = 0.;
    float hg(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float rg(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(hg(i), hg(i+vec3(1,0,0)), f.x), mix(hg(i+vec3(0,1,0)), hg(i+vec3(1,1,0)), f.x), f.y), mix(mix(hg(i+vec3(0,0,1)), hg(i+vec3(1,0,1)), f.x), mix(hg(i+vec3(0,1,1)), hg(i+vec3(1,1,1)), f.x), f.y), f.z); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    if (detalle > .5) { gC = 1. - smoothstep(24., 46., vViewPosition.z); if (gC > .01) { ${tipo === 'corteza'
      ? 'gC *= smoothstep(-.02, .06, vColor.r - vColor.g); float a = rg(vLo * vec3(7., 1.3, 7.)), b = rg(vLo * vec3(19., 3.2, 19.)); gH = smoothstep(.1, .5, abs(a - .5) * 2.) * .7 + b * .3; diffuseColor.rgb *= mix(1., .7 + .5 * gH, gC);'
      : 'float a = rg(vLo * 3.1 + 5.), b = rg(vLo * 12.), g = smoothstep(.0, .055, abs(a - .5)); gH = g * .55 + b * .45; diffuseColor.rgb *= mix(1., (.72 + .28 * g) * (.86 + .26 * b), gC);'} } }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    if (gC > .01) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1); vec3 gr = sign(de) * (dFdx(gH) * r1 + dFdy(gH) * r2); normal = normalize(abs(de) * normal - ${tipo === 'corteza' ? '.05' : '.035'} * gC * gr); }`); }; m.customProgramCacheKey = () => 'grano-' + tipo; return m; };
const CORTEZA = { fijo: grano(mat({ roughness: 0.82 }), 'corteza') }, ROCA = { fijo: grano(mat({ roughness: 0.86 }), 'roca'), tinte: grano(mat({ roughness: 0.86 }), 'roca') };
const GRANO = { palmera: CORTEZA, gigante: CORTEZA, tronco: CORTEZA, choza: CORTEZA, columna: ROCA, penasco: ROCA, piedra0: ROCA, piedra1: ROCA, piedra2: ROCA, totem: ROCA, puerta: ROCA, hito: ROCA };
export const materialDe = (g, m) => (GRANO[g] && GRANO[g][m]) || MAT[m] || MAT.fijo;
const grupos = new Map(), lotes = new Map();
export const hay = g => grupos.has(g);
async function leer(nombre) {
  try {
    const [{ GLTFLoader }, { mergeGeometries }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/utils/BufferGeometryUtils.js')]);
    const gltf = await new GLTFLoader().loadAsync(new URL('./modelos/' + nombre + '.glb', import.meta.url).href);
    /* El archivo viene comprimido (normales en 8 bits, color RGBA): se pasa a tres números por vértice */
    const plano = at => { const v = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { v[i * 3] = at.getX(i); v[i * 3 + 1] = at.getY(i); v[i * 3 + 2] = at.getZ(i); } return new THREE.BufferAttribute(v, 3); };
    const sueltas = {}, nuevos = [];
    gltf.scene.traverse(o => { if (!o.isMesh) return; const [g, m] = o.name.split('__'), geo = o.geometry;
      for (const k of ['normal', 'color']) geo.setAttribute(k, plano(geo.attributes[k]));
      ((sueltas[g] ||= {})[m] ||= []).push(geo); });
    for (const g in sueltas) nuevos.push([g, Object.entries(sueltas[g]).map(([m, l]) => { const geo = l.length > 1 ? mergeGeometries(l) : l[0]; if (!geo) throw new Error('modelo ' + g); return { m, geo }; })]);
    nuevos.forEach(([g, l]) => { grupos.set(g, l); if (nombre !== 'escenario') vivos.add(g); });   /* todo el archivo o nada */
    return true;
  } catch (e) { console.warn('Modelos «' + nombre + '» no disponibles:', e.message); return false; }
}
export const cargar = n => { if (!lotes.has(n)) lotes.set(n, leer(n)); return lotes.get(n); };
export const piezas = g => grupos.get(g) || [];   /* para dibujar muchas copias de una vez */
/* Grupo listo para colgar; mats cambia un material por otro ({cuerpo: …}) */
export function modelo(g, mats = {}) {
  const r = new THREE.Group(), de = vivos.has(g) ? VIVO : MAT;
  for (const { m, geo } of grupos.get(g) || []) { const o = new THREE.Mesh(geo, mats[m] || (de === MAT ? materialDe(g, m) : de[m] || de.fijo)); o.castShadow = true; r.add(o); }
  return r;
}

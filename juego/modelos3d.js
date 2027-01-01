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
/* Renovación V1.0: piel, cuero, hueso y melena en un solo material. El acabado de cada punto viene en el alfa del color
   («acab»: 0.1 piel, 0.35 cuero, 0.6 hueso, 0.85 melena). Compone el filo de luz con el relieve fino; detalle 0 apaga el relieve. */
/* Jefes: escama = placas grandes talladas (celdas); humedo = piel mojada con poros. Solo donde el acabado es piel. */
const TIPO = { escama: `
      if (oC > .01 && oP > .01) { vec3 q = vLo * 4.3, iq = floor(q), fq = fract(q); float d1 = 9., d2 = 9., id = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) for (int k = -1; k < 2; k++) { vec3 o = vec3(i, j, k), h = iq + o; vec3 r = o + .5 + .36 * (vec3(ho(h), ho(h + 31.7), ho(h + 67.3)) * 2. - 1.) - fq; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = ho(h + 11.); } else if (d < d2) d2 = d; }
        float e = smoothstep(.0, .24, sqrt(d2) - sqrt(d1)); float oE = 1. - smoothstep(.11, .5, vAc); oH += oE * e * .9; diffuseColor.rgb *= mix(1., (.74 + .26 * e) * (.93 + .14 * id), oE * oC); }`,
  humedo: `
      { float d = ro(vLo * 9.); oH += oP * smoothstep(.45, .8, d) * .5; diffuseColor.rgb *= 1. + oP * (d - .5) * .16; }` };
TIPO.escamita = TIPO.escama.replace('4.3', '7.5').replace('e * .9', 'e * .42').replace('.74 + .26 * e', '.86 + .14 * e');   /* la misma escama, a la medida de un enemigo pequeño */
const organico = (m, tipo = '') => { m.onBeforeCompile = s => { s.uniforms.BORDE = BORDE; s.uniforms.detalle = detalle;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float acab; varying float vAc; varying vec3 vLo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLo = position; vAc = acab;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    uniform vec3 BORDE; uniform float detalle; varying float vAc; varying vec3 vLo; float oH = 0., oC = 0., oP = 0., oQ = 0., oM = 0.;
    float ho(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float ro(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(ho(i), ho(i+vec3(1,0,0)), f.x), mix(ho(i+vec3(0,1,0)), ho(i+vec3(1,1,0)), f.x), f.y), mix(mix(ho(i+vec3(0,0,1)), ho(i+vec3(1,0,1)), f.x), mix(ho(i+vec3(0,1,1)), ho(i+vec3(1,1,1)), f.x), f.y), f.z); }`)
  .replace('#include <color_fragment>', `#include <color_fragment>
    oP = 1. - smoothstep(.18, .28, vAc); oQ = smoothstep(.18, .28, vAc) * (1. - smoothstep(.42, .52, vAc)); oM = smoothstep(.68, .78, vAc) * (1. - smoothstep(.9, .98, vAc));
    if (detalle > .5) { oC = 1. - smoothstep(20., 42., vViewPosition.z);
      float a = ro(vLo * 15.), b = ro(vLo * 44.), c = ro(vLo * vec3(46., 6., 46.));
      oH = oP * (a * .14 + b * .06) + oQ * (abs(a - .5) * .55 + b * .30) + oM * c * .9;
      diffuseColor.rgb *= 1. + (oP * (a - .5) * .10 + oQ * ((a - .5) * .30 + (b - .5) * .20) + oM * (c - .5) * .28);${TIPO[tipo] || ''} }`)
  .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, ${tipo === 'humedo' ? '.36' : tipo.startsWith('escam') ? '.66' : '.8'}, oP); roughnessFactor = mix(roughnessFactor, .93, oQ); roughnessFactor = mix(roughnessFactor, .74, oM);`)
  .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    if (oC > .01) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1); vec3 gr = sign(de) * (dFdx(oH) * r1 + dFdy(oH) * r2); normal = normalize(abs(de) * normal - .011 * ${TIPO[tipo] ? '1.5' : '1.'} * oC * smoothstep(.15, .5, dot(normal, normalize(vViewPosition))) * gr); }`)
  .replace('#include <opaque_fragment>', `float fl = 1. - saturate(dot(normal, normalize(vViewPosition))); outgoingLight += (diffuseColor.rgb * .75 + vec3(.3, .27, .2) * (1. - .55 * oQ)) * ${tipo ? '.35' : '1.'} * pow(fl, 2.6) * smoothstep(-.35, .75, normal.y + normal.x * -.35) + BORDE * ${tipo ? '.55' : '1.'} * (1. - .6 * oM) * pow(fl, 2.2) + diffuseColor.rgb * vec3(.20, .05, .02) * oP * fl;
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'organico' + tipo; return m; };
const VIVO2 = { ...VIVO, fijo: organico(mat({ roughness: 0.8 })) }, VIVO3 = { ...VIVO, fijo: organico(mat({ roughness: 0.8 }), 'jefe'), escama: organico(mat({ roughness: 0.7 }), 'escama'), humedo: organico(mat({ roughness: 0.4 }), 'humedo') }, VIVO4 = { ...VIVO3, escama: organico(mat({ roughness: 0.7 }), 'escamita') }, TONO = { jefes2: 1.35, malos2: 1.3 }, organicos = new Map();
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
const V1 = new Set(['tribu2', 'jefes2', 'malos2']);   /* archivos de la renovación: traen el acabado en el alfa */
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
      if (V1.has(nombre)) { const c = geo.attributes.color, a = new Float32Array(c.count); for (let i = 0; i < c.count; i++) a[i] = c.getW(i); geo.setAttribute('acab', new THREE.BufferAttribute(a, 1)); }
      for (const k of ['normal', 'color']) geo.setAttribute(k, plano(geo.attributes[k]));
      if (TONO[nombre] && m !== 'luz') { const v = geo.attributes.color.array; for (let i = 0; i < v.length; i++) v[i] = Math.pow(v[i], TONO[nombre]); }   /* jefes y enemigos reciben más luz de la zona: tono más hondo */
      ((sueltas[g] ||= {})[m] ||= []).push(geo); });
    for (const g in sueltas) nuevos.push([g, Object.entries(sueltas[g]).map(([m, l]) => { const geo = l.length > 1 ? mergeGeometries(l) : l[0]; if (!geo) throw new Error('modelo ' + g); return { m, geo }; })]);
    nuevos.forEach(([g, l]) => { grupos.set(g, l); if (nombre !== 'escenario') vivos.add(g); if (V1.has(nombre)) organicos.set(g, nombre === 'jefes2' ? VIVO3 : nombre === 'malos2' ? VIVO4 : VIVO2); });   /* todo el archivo o nada */
    return true;
  } catch (e) { console.warn('Modelos «' + nombre + '» no disponibles:', e.message); return false; }
}
export const cargar = n => { if (!lotes.has(n)) lotes.set(n, leer(n)); return lotes.get(n); };
export const piezas = g => grupos.get(g) || [];   /* para dibujar muchas copias de una vez */
/* Grupo listo para colgar; mats cambia un material por otro ({cuerpo: …}) */
export function modelo(g, mats = {}) {
  const r = new THREE.Group(), de = organicos.has(g) ? organicos.get(g) : vivos.has(g) ? VIVO : MAT;
  for (const { m, geo } of grupos.get(g) || []) { const o = new THREE.Mesh(geo, mats[m] || (de === MAT ? materialDe(g, m) : de[m] || de.fijo)); o.castShadow = true; r.add(o); }
  return r;
}

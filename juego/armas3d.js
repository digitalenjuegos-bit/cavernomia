/* Acabado realista de las armas y sus efectos. Solo dibujo: no toca reglas, red ni nota.
   Materiales: piedra, madera y lava salen de fotos escaneadas (CC0, las mismas de juego/foto); hueso, cuarzo, hielo y burbuja se calculan
   en la tarjeta gráfica y reflejan la luz real de cada zona. Efectos: llama viva, humo, brasas, polvo, astillas, vaho y destellos suaves.
   Si algo no carga, quedan las armas y chispas de antes. */
import * as THREE from 'three';
import { modelo, hay } from './modelos3d.js';
const AQUI = new URL('./armas/', import.meta.url).href, T = { value: 0 }, TAU = Math.PI * 2;
const RUIDO = 'float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float r3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y), mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }';
/* pinta: calcula col (color), rug (aspereza), alt (relieve), met (metal) y luz (brillo propio) a partir de p, el punto del modelo */
function material(clave, pinta, { mapa = null, hondo = 0.02, cristal = false, opaco = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, transparent: cristal, opacity: opaco, depthWrite: !cristal || opaco > 0.7, envMapIntensity: cristal ? 1.7 : 1.15 });
  m.onBeforeCompile = s => { s.uniforms.T = T; s.uniforms.mapaA = { value: mapa };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 aP, aN;').replace('#include <begin_vertex>', '#include <begin_vertex>\naP = position; aN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 aP, aN; uniform float T; uniform sampler2D mapaA; float rug = .6, met = 0., alt = 0.; vec3 luz = vec3(0.); ${RUIDO}
      vec3 tri(vec3 p, float k){ vec3 w = pow(abs(normalize(aN)), vec3(4.)); w /= w.x + w.y + w.z; return texture2D(mapaA, p.zy * k).rgb * w.x + texture2D(mapaA, p.xy * k).rgb * w.z + texture2D(mapaA, p.xz * k).rgb * w.y; }`)
      .replace('#include <color_fragment>', `{ vec3 p = aP, col = vColor.rgb; ${pinta} diffuseColor.rgb = col; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rug, .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met;')
      .replace('#include <normal_fragment_maps>', `{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1); vec3 g = sign(de) * (dFdx(alt) * r1 + dFdy(alt) * r2); normal = normalize(abs(de) * normal - ${hondo.toFixed(4)} * g); }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += luz;')
      .replace('#include <opaque_fragment>', cristal ? 'float fr = pow(1. - saturate(abs(dot(normal, normalize(vViewPosition)))), 2.6); diffuseColor.a = mix(diffuseColor.a, 1., fr);\n#include <opaque_fragment>' : '#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'arma-' + clave; return m;
}
/* Llama: siempre mira a la cámara y sube, aunque el arma gire */
const gLlama = new THREE.PlaneGeometry(1, 1), mLlama = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { T, fase: { value: 0 } }, vertexShader: 'varying vec2 u; varying float s; void main(){ u = uv; float e = length(modelMatrix[0].xyz); vec4 c = modelMatrix * vec4(0., 0., 0., 1.); s = c.x * .7; vec4 m = viewMatrix * c; m.xy += (position.xy + vec2(0., .32)) * vec2(.62, 1.) * e; m.z += .12; gl_Position = projectionMatrix * m; }',
  fragmentShader: `varying vec2 u; varying float s; uniform float T; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 p = vec2((u.x - .5) * 2., u.y); float t = T * 2.6 + s; float a = n(vec2(p.x * 2.2 + s, p.y * 2.6 - t * 1.5)) * .65 + n(vec2(p.x * 5., p.y * 5.5 - t * 2.6)) * .35; p.x += (a - .5) * .95 * p.y; float w = mix(.62, .06, pow(p.y, .8)) * smoothstep(0., .16, p.y); float d = 1. - abs(p.x) / max(w, .001); float f = smoothstep(0., .75, d) * smoothstep(1., .45, p.y + a * .35); vec3 c = mix(vec3(1.5, .2, .03), vec3(2.2, .95, .22), smoothstep(.1, .55, f)); c = mix(c, vec3(2.6, 2.1, 1.1), smoothstep(.55, 1., f) * smoothstep(.75, .1, p.y)); gl_FragColor = vec4(c * f, f); #include <colorspace_fragment>
    }`.replace(' #include', '\n#include') });
const mBurbuja = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { T }, vertexShader: 'varying vec3 n, v, p; void main(){ p = position + normal * (sin(position.y * 9. + T0 * 7.) + sin(position.x * 11. + T0 * 5.3)) * .008; vec4 m = modelViewMatrix * vec4(p, 1.); n = normalize(normalMatrix * normal); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }'.replace('varying', 'uniform float T; varying').replaceAll('T0', 'T'),
  fragmentShader: `varying vec3 n, v, p; uniform float T; void main(){ float c = saturate(dot(normalize(n), normalize(v))), f = pow(1. - c, 2.2); float e = p.y * 5. + sin(p.x * 6. + T * 1.3) * .8 + sin(p.z * 5. - T) * .6 + f * 6.; vec3 i = .5 + .5 * cos(e + vec3(0., 2.1, 4.2)); vec3 r = reflect(-normalize(v), normalize(n)); float b = pow(saturate(dot(r, normalize(vec3(-.45, .7, .55)))), 46.) * 1.6 + pow(saturate(dot(r, normalize(vec3(.5, -.6, .6)))), 30.) * .35; vec3 k = mix(i, vec3(1.), .3) * (f * 1.15 + .06) + b; gl_FragColor = vec4(k, clamp(f * .85 + b + .05, 0., 1.));\n#include <colorspace_fragment>\n }`.replaceAll('saturate(', 'sat(').replace('uniform float T;', 'uniform float T;\n#define sat(x) clamp(x, 0., 1.)\n') });

let R = null;   /* arma → { material de la pieza: material realista } */
export async function prepararArmas() {
  const L = new THREE.TextureLoader(), [piedra, madera, lava] = await Promise.all(['piedra', 'madera', 'lava'].map(n => L.loadAsync(AQUI + 't_' + n + '.webp').then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t; })));
  const LUM = 'float l = dot(tri(p, KK), vec3(.3, .59, .11));';
  const roca = material('piedra', LUM.replace('KK', '1.5') + 'float g = r3(p * 34.); alt = l * 2.2 + g * .35; col = mix(vec3(.11, .105, .1), vec3(.5, .47, .43), smoothstep(.02, .5, l)) * (.72 + .5 * r3(p * 4.)); col = mix(col, vec3(.2, .19, .1), smoothstep(.62, .8, r3(p * 5. + 9.)) * .4); rug = .82 + .12 * g;', { mapa: piedra, hondo: 0.03 });
  const palo = material('madera', 'vec3 t = tri(p * vec3(2.2, .7, 2.2), 1.6); float l = dot(t, vec3(.3, .59, .11)); alt = l * 2.; col = mix(vec3(.05, .025, .012), vec3(.36, .2, .1), smoothstep(.02, .42, l)); rug = .8;', { mapa: madera, hondo: 0.03 });
  const nuez = material('nuez', 'float v = r3(p * vec3(7., 26., 26.)), g = r3(p * 60.); alt = v * .7 + g * .3; col = vColor.rgb * vec3(.85, .75, .62) * (.35 + .9 * v) * (.8 + .4 * g); rug = .38 + .3 * v;', { hondo: 0.02 });
  const hueso = material('hueso', 'float v = r3(p * vec3(9., 46., 46.)), g = r3(p * 5.), z = r3(p * vec3(5., 19., 19.) + 7.); float gr = 1. - smoothstep(.0, .03, abs(z - .5)); gr *= smoothstep(.5, .75, r3(p * 6. + 3.)); alt = v * .4 - gr * .5; col = mix(vec3(.72, .58, .38), vec3(.86, .79, .64), smoothstep(.25, .75, g)) * (.8 + .25 * v); col = mix(col, vec3(.3, .19, .1), gr * .5); col = mix(col, vec3(.36, .2, .09), smoothstep(-.02, -.3, p.x + .0) * smoothstep(.35, .7, r3(p * 11.)) * .55); rug = .33 + .28 * v;', { hondo: 0.014 });
  const cuero = material('cuero', 'float g = r3(p * 70.), f = r3(p * 15.); alt = g * .5 + f * .6; met = step(1.0, vColor.r * 1.02) * step(vColor.b, .2); col = vColor.rgb * (met > .5 ? 1. : .5 + .7 * f); if (met > .5) col = vec3(1., .66, .24) * (.75 + .3 * f); rug = met > .5 ? .24 + .25 * f : .72;', { hondo: 0.02 });
  const cuarzo = material('cuarzo', 'float v = r3(p * 8.), g = r3(p * vec3(40., 6., 40.)); float b = smoothstep(.52, .8, v); alt = g * .15 + v * .2; col = mix(vec3(.5, .62, .68), vec3(.92, .95, .97), b); rug = .05 + b * .3; luz = vec3(.06, .1, .13) * (1. - b);', { cristal: true, opaco: 0.62, hondo: 0.012 });
  const hielo = material('hielo', 'float v = r3(p * 9.), z = r3(p * 15. + 4.), gr = 1. - smoothstep(0., .05, abs(z - .5)), c = smoothstep(.3, .04, length(p)); alt = v * .5 + gr * .4; col = mix(vec3(.2, .46, .68), vec3(.8, .92, 1.), max(c, gr * .7)); rug = .07 + c * .5 + v * .12; luz = vec3(.05, .13, .2) * (1. - c);', { cristal: true, opaco: 0.74, hondo: 0.014 });
  const magma = material('magma', LUM.replace('KK', '1.3') + 'float a = r3(p * 6. + 2.), b = r3(p * 13.), gr = 1. - smoothstep(.0, .09 + .05 * b, abs(a - .5)); alt = l * 2. - gr * 1.2; col = vec3(.075, .06, .058) * (.6 + 2. * l); rug = .88; float t = .75 + .25 * sin(T * 3. + a * 20.); luz = mix(vec3(1.3, .13, .01), vec3(2.6, 1.1, .22), gr * gr) * gr * t * 1.4;', { mapa: lava, hondo: 0.03 });
  R = { real0: { tinte: roca }, real1: { liso: hueso }, real2: { tinte: roca }, real3: { tinte: palo, fijo: cuero }, real4: { brillo: cuarzo }, arma5: { liso: hueso, fijo: cuero }, arma6: { tinte: nuez, fijo: cuero }, arma6_mano: { tinte: nuez, fijo: cuero }, arma7: { brillo: mBurbuja, fijo: cuero }, arma8: { brillo: hielo }, arma9: { tinte: magma } };
}
/* mano: true da el racimo de tres semillas */
export function modeloArma(i, mano = false) {
  const g = i === 6 && mano ? 'arma6_mano' : hay('real' + i) && R ? 'real' + i : 'arma' + i, r = modelo(g, (R && R[g]) || {});
  if (R && (i === 3 || i === 9)) { const f = new THREE.Mesh(gLlama, mLlama); f.position.set(0, i === 3 ? 0.14 : 0.06, 0); f.scale.setScalar(i === 3 ? 0.78 : 1.12); f.frustumCulled = false; f.renderOrder = 4; r.add(f); }
  if (i === 7) r.children.forEach(o => { o.castShadow = false; if (o.material === mBurbuja) o.renderOrder = 3; });
  return r;
}

/* ══════════ Partículas suaves ══════════  una sola malla y una sola orden de dibujo.
   forma: 0 mancha suave (humo, vaho, polvo) · 1 punto encendido · 2 astilla · 3 anillo · 4 destello en cruz · 5 gota · 6 arco del lanzamiento */
export function crearParticulas(esc, tope = 420) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const A = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(tope * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }, sitio = A('sitio', 4), forma = A('forma', 4), tono = A('tono', 4); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    /* sitio: x y z tamaño · forma: tipo, giro, estirón, luz (1 suma, 0 cubre) · tono: rgb y opacidad */
    vertexShader: 'attribute vec4 sitio, forma, tono; varying vec2 u; varying vec4 c; varying vec3 f; void main(){ u = uv * 2. - 1.; c = tono; f = vec3(forma.x, forma.w, forma.y); vec2 p = position.xy * vec2(forma.z, 1.) * sitio.w; float a = forma.y; p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p; vec4 w = viewMatrix * vec4(sitio.xyz, 1.); w.xy += p; gl_Position = projectionMatrix * w; }',
    fragmentShader: `varying vec2 u; varying vec4 c; varying vec3 f; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), q = fract(p); q = q*q*(3.-2.*q); return mix(mix(h(i), h(i+vec2(1,0)), q.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), q.x), q.y); }
      void main(){ float r = length(u), a; vec3 k = c.rgb; if (f.x < .5) { float z = n(u * 1.7 + f.z * 3.) * .6 + n(u * 4. - f.z) * .4; a = smoothstep(1., .15, r + (z - .5) * .9); a *= a * smoothstep(1., .8, r); k *= .7 + .6 * z + u.y * .15; }
        else if (f.x < 1.5) { a = exp(-r * r * 5.) * smoothstep(1., .7, r); k += c.rgb * exp(-r * r * 26.) * 1.5; }
        else if (f.x < 2.5) { float b = abs(u.y) * 1.25 + abs(u.x + u.y * .4) * .85; a = smoothstep(.95, .82, b); k *= .55 + .6 * step(u.y * .6, u.x * .5) + .3 * u.y; }
        else if (f.x < 3.5) { a = smoothstep(1., .86, r) * smoothstep(.55, .9, r) * (.6 + .5 * n(u * 4. + f.z)); }
        else if (f.x < 4.5) { vec2 v = abs(u); a = exp(-r * 5.) + max(0., .09 / (v.x * 9. + .09) - .12) * max(0., 1. - v.y) + max(0., .09 / (v.y * 9. + .09) - .12) * max(0., 1. - v.x); a *= smoothstep(1., .5, r); }
        else if (f.x > 5.5) { float w = abs(atan(u.y, u.x)); a = smoothstep(1., .9, r) * smoothstep(.45 + .24 * w, .97, r) * smoothstep(1.75, .3, w); k += a * a * .6; }
        else { a = smoothstep(1., .85, r); k = mix(k * .7, vec3(1.3), smoothstep(.4, .1, length(u - vec2(-.3, .35)))); }
        a *= c.a; if (a < .004) discard; gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - f.y)); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; esc.add(o); const V = [], C = new Map(), col = h => { if (!C.has(h)) C.set(h, new THREE.Color(h)); return C.get(h); }, az = (a, b) => a + Math.random() * (b - a);
  let parte = 1;
  /* p: { f forma, c colores, n cuántas, t tamaño, v rapidez, d duración, g caída, crece, op, luz, est estirón, sube, dir, abre, fr freno, xy dispersión } */
  function echar(x, y, p) { const N = Math.max(1, Math.round((p.n || 1) * parte)); for (let i = 0; i < N; i++) { if (V.length >= tope) V.shift(); const a = (p.dir ?? 0) + az(-1, 1) * (p.abre ?? Math.PI), s = (p.v || 0) * az(0.35, 1.15), d = (p.d || 0.5) * az(0.7, 1.25), k = col(Array.isArray(p.c) ? p.c[(Math.random() * p.c.length) | 0] : p.c); V.push({ x: x + az(-1, 1) * (p.xy || 0), y: y + az(-1, 1) * (p.xy || 0), z: 0.35 + az(-0.2, 0.35), vx: Math.cos(a) * s, vy: Math.sin(a) * s + (p.sube || 0), t: 0, d, e: (p.t || 0.2) * az(0.7, 1.3), cr: p.crece || 0, g: p.g || 0, fr: p.fr || 0, k, l: p.luz || 0, op: p.op ?? 1, f: p.f, est: p.est || 1, r: p.giro ?? Math.random() * TAU, w: p.f === 2 ? az(-14, 14) : az(-0.8, 0.8), si: !!p.sigue, int: p.int || 1 }); } }
  return { echar, get vivas() { return V.length; }, set parte(v) { parte = v; }, vaciar() { V.length = 0; }, malla: o,
    paso(dt, t) { T.value = t; for (let i = V.length - 1; i >= 0; i--) { const p = V[i]; p.t += dt; if (p.t >= p.d) { V.splice(i, 1); continue; } p.vy -= p.g * dt; const f = Math.exp(-p.fr * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.r = p.si ? Math.atan2(p.vy, p.vx) : p.r + p.w * dt; }
      V.forEach((p, i) => { const u = p.t / p.d, op = p.op * (p.f === 0 ? Math.min(1, u * 7) * (1 - u) : p.f === 2 || p.f === 5 ? Math.min(1, (1 - u) * 4) : (1 - u) * (1 - u * 0.4)); sitio.setXYZW(i, p.x, p.y, p.z, p.e * (1 + p.cr * u)); forma.setXYZW(i, p.f, p.r, p.est, p.l); tono.setXYZW(i, p.k.r * p.int, p.k.g * p.int, p.k.b * p.int, op); }); g.instanceCount = V.length; for (const a of [sitio, forma, tono]) { a.clearUpdateRanges(); a.addUpdateRange(0, V.length * 4); a.needsUpdate = true; } } };
}
/* Recetas. FUEGO y HUMO se comparten */
const FUEGO = { f: 1, c: ['#ffb44a', '#ff7a22', '#ff4a12'], luz: 1, int: 1.7 }, HUMO = { f: 0, c: ['#4a423d', '#6b615a'], op: 0.42, crece: 2.2, sube: 0.9, fr: 1.4 }, POLVO = { f: 0, c: ['#b59a78', '#8f7a60', '#cbb490'], op: 0.55, crece: 2, fr: 3.2 }, VAHO = { f: 0, c: ['#dff2ff', '#b7dcf2'], op: 0.36, crece: 1.8, fr: 2.4 };
export function estelaArma(P, i, x, y, vx, vy, dt, carga) {
  const pasa = n => Math.random() < n * dt, atras = Math.atan2(-vy, -vx), raya = (c, op) => P.echar(x - vx * 0.012, y - vy * 0.012, { f: 0, c, op, t: 0.26, est: 3.4, d: 0.16, giro: Math.atan2(vy, vx), v: 0 });
  if (i === 0) { if (pasa(16)) P.echar(x, y, { ...POLVO, op: 0.25, t: 0.2, d: 0.35 }); } else if (i === 1) { if (pasa(38)) raya('#f4e8cc', 0.3); }
  else if (i === 2) { if (pasa(46)) P.echar(x - Math.sign(vx) * 0.2, y - 0.38, { ...POLVO, t: 0.36, d: 0.6, v: 1.4, dir: atras, abre: 0.7, sube: 0.6 }); if (pasa(16)) P.echar(x, y - 0.38, { f: 2, c: ['#7d7266', '#57504a'], t: 0.07, v: 3, dir: atras + 0.6 * Math.sign(vx), abre: 0.6, g: 13, d: 0.5 }); }
  else if (i === 3 || i === 9) { if (pasa(60)) P.echar(x, y + 0.08, { ...FUEGO, t: i === 9 ? 0.42 : 0.34, d: 0.26, crece: -0.7, xy: 0.07, op: 0.75, sube: 0.8 }); if (pasa(22)) P.echar(x, y + 0.2, { ...HUMO, t: 0.26, d: 0.75 }); if (pasa(24)) P.echar(x, y, { ...FUEGO, t: 0.07, v: 1.8, d: 0.6, g: -1.5, int: 3 }); if (i === 9 && pasa(12)) P.echar(x, y, { f: 5, c: ['#ff6a1a', '#ffb040'], luz: 1, int: 2, t: 0.07, d: 0.5, g: 13, v: 1 }); }
  else if (i === 4) { if (pasa(26)) P.echar(x, y, { f: 4, c: ['#eafaff', '#bfe6ff'], luz: 1, t: 0.3, d: 0.24, xy: 0.12, giro: 0 }); if (pasa(30)) raya('#d8f2ff', 0.2); }
  else if (i === 5) { if (pasa(55)) raya('#fff4dc', 0.42); if (pasa(12)) P.echar(x, y, { ...POLVO, op: 0.3, t: 0.18, d: 0.3 }); } else if (i === 6) { if (pasa(24)) P.echar(x, y, { f: 0, c: ['#d9c46a', '#a8b04e'], op: 0.5, t: 0.12, crece: 1, d: 0.5, v: 0.4 }); }
  else if (i === 7) { if (pasa(12)) P.echar(x, y, { f: 3, c: ['#ffd9ec', '#d6ecff', '#e9ffd9'], luz: 0.6, op: 0.7, t: 0.12, d: 0.6, v: 0.6, xy: 0.25, sube: 0.4 }); }
  else if (i === 8) { if (pasa(48)) P.echar(x, y, { ...VAHO, t: 0.36, d: 0.55, xy: 0.1 }); if (pasa(22)) P.echar(x, y, { f: 4, c: '#e4f7ff', luz: 1, t: 0.17, d: 0.4, xy: 0.25, v: 0.5, giro: 0, g: 1.5 }); }
  if (carga && pasa(20)) P.echar(x, y, { f: 1, c: '#ffd890', luz: 1, t: 0.6, d: 0.14, op: 0.5 });
}
/* fuerte: el arma que más le duele a este jefe · suave: chocó contra el suelo */
export function impactoArma(P, i, x, y, { fuerte = false, suave = false } = {}) {
  const k = suave ? 0.5 : fuerte ? 1.7 : 1, e = q => P.echar(x, y, { ...q, n: (q.n || 1) * k }), chispa = (c, t = 0.9) => { if (!suave) P.echar(x, y, { f: 1, c, luz: 1, int: 1.8, t: t * (fuerte ? 1.5 : 1), d: 0.11, crece: 0.5 }); }, astilla = (c, n, t, v = 5.5) => e({ f: 2, c, n, t, v, g: 15, d: 0.65, sube: 1.6 });
  if (i === 0 || i === 2) { e({ ...POLVO, n: 6, t: 0.42, v: 2.6, d: 0.6 }); astilla(['#8a7f73', '#5d554e', '#a69a8b'], i ? 9 : 6, 0.11); chispa('#ffe2b0', 0.6); if (i === 2) e({ f: 1, c: '#ffc070', luz: 1, int: 2.6, n: 6, t: 0.06, v: 6, d: 0.3, g: 9 }); }
  else if (i === 1) { astilla(['#efe0bd', '#c9b284'], 6, 0.1); e({ ...POLVO, c: ['#e6d7b6'], n: 4, t: 0.34, v: 2, d: 0.45 }); chispa('#fff0d0', 0.6); }
  else if (i === 3 || i === 9) { const g = i === 9 ? 1.3 : 1; chispa('#ffc060', 1.5 * g); e({ ...FUEGO, n: 11 * g, t: 0.6 * g, v: 2.8, d: 0.36, crece: -0.5, sube: 1.4, fr: 2 }); e({ ...HUMO, n: 5, t: 0.55, v: 1.2, d: 1 }); e({ ...FUEGO, n: 12 * g, t: 0.065, v: 6, d: 0.7, g: 5, int: 3.2 }); if (i === 9) astilla(['#2a2020', '#41302b'], 7, 0.12); }
  else if (i === 4) { chispa('#d8f4ff', 0.9); astilla(['#dff4fb', '#a9cfe0', '#ffffff'], 9, 0.12, 6.5); e({ f: 4, c: '#f2fcff', luz: 1, n: 7, t: 0.34, v: 2.6, d: 0.4, giro: 0 }); }
  else if (i === 5) { chispa('#ffe8c0', 1.7); e({ f: 3, c: '#e9d9b8', op: 0.75, t: 0.7, crece: 3.2, d: 0.32 }); e({ ...POLVO, n: 9, t: 0.6, v: 4.4, d: 0.7 }); astilla(['#efe0bd', '#a08a62', '#6d5a44'], 10, 0.13, 7.5); }
  else if (i === 6) { astilla(['#7a5a34', '#4a3423', '#b98a48'], 6, 0.1); e({ f: 0, c: ['#d9c46a', '#a8b04e'], op: 0.6, n: 5, t: 0.36, crece: 1.6, v: 1.8, d: 0.6, fr: 3 }); }
  else if (i === 7) { e({ f: 3, c: ['#ffd9ec', '#d6ecff'], luz: 0.7, t: 0.9, crece: 1.1, d: 0.2 }); e({ f: 5, c: ['#f3dcec', '#d3e8f8'], op: 0.75, n: 13, t: 0.075, v: 5, d: 0.5, g: 12 }); e({ f: 4, c: '#ffd46a', luz: 1, int: 1.6, n: 4, t: 0.4, v: 2, d: 0.4, giro: 0 }); }
  else if (i === 8) { chispa('#c4eaff', 0.9); e({ ...VAHO, n: 7, t: 0.65, v: 2.4, d: 0.8 }); astilla(['#e6f7ff', '#9fd2ec', '#ffffff'], 9, 0.12); e({ f: 4, c: '#f0fbff', luz: 1, n: 6, t: 0.24, v: 2.6, d: 0.6, giro: 0, g: 2 }); }
  if (fuerte) P.echar(x, y, { f: 3, c: '#ffe6a8', luz: 0.8, t: 0.9, crece: 3.6, d: 0.36 });
}
/* Lo que se queda en un enemigo o jefe: quemadura o frío */
export function quedaEn(P, que, x, y, w, h, dt) { const s = () => [x + (Math.random() - 0.5) * 2 * w, y + Math.random() * h];
  if (que === 'fuego') { if (Math.random() < 34 * dt) P.echar(...s(), { ...FUEGO, t: 0.4, d: 0.34, crece: -0.6, sube: 1.8, op: 0.8 }); if (Math.random() < 10 * dt) P.echar(x, y + h, { ...HUMO, t: 0.36, d: 0.9 }); } else { if (Math.random() < 14 * dt) P.echar(...s(), { ...VAHO, t: 0.4, d: 0.8, sube: -0.3 }); if (Math.random() < 10 * dt) P.echar(...s(), { f: 4, c: '#e9f9ff', luz: 1, t: 0.2, d: 0.5, giro: 0 }); } }

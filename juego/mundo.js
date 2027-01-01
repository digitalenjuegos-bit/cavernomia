/* ══════════════════════════════════════════════════════════════════════════
   CAVERNOMÍA · reglas del mundo, sin pantalla ni red (se prueba con node qa/mundo-test.mjs).
   Unidades: metros y segundos. x avanza a la derecha, y sube. Cada equipo mueve su propio cuerpo y decide el daño que
   recibe; quien «manda» en la tribu lleva enemigos y jefes (ver red.js). La nota nunca depende de nada de este archivo.
   ══════════════════════════════════════════════════════════════════════════ */
import { tramosValidos, topeTramos, faseFeria } from './sesion.js';
import { crearMercado, BRIO_X } from './mercado.js';
export const GRAV = 34, SALTO = 14.2, DOBLE = 12.4, VEL = 7, PASO = 1 / 60, VIDA = 6, ALTO = 1.5, MEDIO = 0.36;
export const ESPERA_TOTEM = 40, CORREA = 17, ESPERA_JEFE = 7, RITMO = 20, DESCANSO = 5;

import { temasDe, listaDe, listaZonas } from './sesion.js';
export const ZONAS = [
  { id: 'valle', nombre: 'Valle de la Escasez', idea: 'Todo alcanza para poco: hay que elegir.', jefe: 'Escasaurio' },
  { id: 'selva', nombre: 'Selva del Monopolio', idea: 'Un solo dueño fija el precio.', jefe: 'Sapo Monopolio' },
  { id: 'rio', nombre: 'Río de la Inflación', idea: 'Los precios suben como la corriente.', jefe: 'Inflapez' },
  { id: 'hielo', nombre: 'Cueva de la Recesión', idea: 'La economía se enfría.', jefe: 'Oso Recesión' },
  { id: 'volcan', nombre: 'Volcán de la Deuda', idea: 'Los intereses hierven bajo tus pies.', jefe: 'Cangrejo Deuda' }];
/* cad: segundos entre lanzamientos · dano por golpe */
export const ARMAS = [
  { id: 'piedra', nombre: 'Piedra', v: 14, sube: 4.2, g: 22, dano: 1, cad: 0.34, vida: 1.2, r: 0.24 },
  { id: 'bumeran', nombre: 'Hueso bumerán', v: 25, sube: 0.6, g: 0, dano: 1.2, cad: 0.4, vida: 1.15, r: 0.36, vuelve: true, pasa: true },
  { id: 'rueda', nombre: 'Rueda de piedra', v: 11, sube: 2, g: 30, dano: 2, cad: 0.52, vida: 1.9, r: 0.42, rueda: true, pasa: true },
  { id: 'antorcha', nombre: 'Antorcha', v: 15, sube: 5, g: 24, dano: 2, cad: 0.44, vida: 1.3, r: 0.34 },
  { id: 'cristal', nombre: 'Cristal de cuarzo', v: 21, sube: 0.4, g: 0, dano: 1.7, cad: 0.34, vida: 0.95, r: 0.28 },
  /* 5 + zona: las que dejan los jefes. Gastan energía, no se cargan y siguen contigo aunque falles una pregunta */
  { id: 'colmillo', nombre: 'Colmillo único', v: 25, sube: 0.8, g: 4, dano: 5, cad: 0.62, vida: 1.1, r: 0.36, gasta: 3, idea: 'Un solo golpe enorme, pero gasta mucha energía: elige bien cuándo usarlo.' },
  { id: 'semillas', nombre: 'Semillas de la competencia', v: 17, sube: 1.5, g: 9, dano: 1.1, cad: 0.42, vida: 0.85, r: 0.28, gasta: 2, abanico: [-3.2, 0, 3.2], idea: 'Tres a la vez, como varios vendedores en lugar de uno. Atraviesan el escudo de Don Barrera.' },
  { id: 'burbuja', nombre: 'Burbuja de precios', v: 10, sube: 0, g: 0, dano: 1.2, cad: 0.5, vida: 1.5, r: 0.3, gasta: 2, crece: 1.6, idea: 'Crece mientras vuela, como los precios: de lejos golpea mucho más.' },
  { id: 'escarcha', nombre: 'Escarcha', v: 16, sube: 0.3, g: 0, dano: 1.3, cad: 0.46, vida: 0.8, r: 0.45, gasta: 2, pasa: true, enfria: 3, idea: 'Enfría a los enemigos y los vuelve lentos, como una recesión frena la economía.' },
  { id: 'brasa', nombre: 'Brasa de intereses', v: 15, sube: 5, g: 24, dano: 1, cad: 0.55, vida: 1.3, r: 0.36, gasta: 3, quema: true, idea: 'Se queda ardiendo y cada quemadura duele más, como una deuda sin pagar.' }];
export const ENERGIA = 12, DEBIL_X = 1.5;
export const GESTOS = ['¡Ayuda!', '¡Vamos!', '¡Espérenme!', '¡Bien hecho!'];
export const FUERZA = [1, 1, 1.35, 1.75];   /* según la racha: nivel 1, 2 y 3 */
export const TIPOS_E = {
  acaparador: { nombre: 'Acaparador', hp: 2, w: 0.5, h: 1.6, v: 1.9, puntos: 2 },
  preciosaurio: { nombre: 'Preciosaurio', hp: 1, w: 0.55, h: 1.1, v: 5.2, puntos: 2 },
  especulo: { nombre: 'Especulodáctilo', hp: 1, w: 0.7, h: 0.7, v: 3.2, puntos: 3, vuela: true },
  rodador: { nombre: 'Rodaimpuesto', hp: 3, w: 0.55, h: 1.05, v: 3.8, puntos: 3 },
  /* Uno propio por zona: se vence entendiendo su concepto */
  ladron: { nombre: 'Robafruta', hp: 1, w: 0.45, h: 1.15, v: 4.7, puntos: 2, idea: 'Robafruta se lleva la única fruta. ¡Alcánzalo antes de que se la coma!' },
  barrera: { nombre: 'Don Barrera', hp: 3, w: 0.55, h: 1.5, v: 1.3, puntos: 3, idea: 'Don Barrera cierra la entrada, como un monopolio. Pasa por encima, golpea al bajar el escudo o usa el lanzamiento fuerte.' },
  globo: { nombre: 'Globoprecio', hp: 1, w: 0.45, h: 0.95, v: 2.2, puntos: 3, idea: 'Globoprecio crece mientras lo dejas, como los precios. ¡Atácalo pronto!' },
  freno: { nombre: 'Pingüifreno', hp: 2, w: 0.45, h: 1.3, v: 1.8, puntos: 3, idea: 'Pingüifreno enfría la economía: su soplo te vuelve lento. La antorcha le hace el doble.' },
  interes: { nombre: 'Interés', hp: 3, w: 0.45, h: 1.05, v: 3, puntos: 3, idea: 'La deuda sin pagar genera intereses: véncela pronto o se multiplica.' },
  mora: { nombre: 'Interesito', hp: 1, w: 0.3, h: 0.7, v: 3.6, puntos: 1 } };
/* El globo crece: nivel 0 a 3 */
export const GLOBO = [1, 1.35, 1.7, 2.1], CRECE = 2.6, COME = 9, MORA = 4.5, SOPLO = 3.6;
/* ══════════ Obstáculo propio de cada zona ══════════  Todos avisan antes, siguen el reloj común de la tribu (nada viaja por la red) y quitan una sola vida.
   La primera vez salen fáciles y sin enemigos; después vuelven con una vuelta más. */
export const OBST = {
  tambor: 'Salta sobre el tambor: te lanza hacia la fruta. El camino de abajo es más corto: tú eliges.',
  colgado: 'El tronco se mece siempre igual. Espera a que se aleje y pasa.',
  marea: 'La marea sube y baja las balsas. Salta cuando estén a tu altura.',
  hielo: 'El hielo cruje antes de romperse. Písalo y sigue: luego se vuelve a formar.',
  fuego: 'Cada llama sale más alta que la anterior, como una deuda con intereses. Pasa cuando se apague.' };
/* ══════════ El paso del monopolista ══════════  (piloto, solo en la Selva) Un único puente con peaje y tres troncos para construir otro.
   Ruta baja: el suelo. Ruta alta: las ramas. Pagar es voluntario y nada de esto toca la nota. Colocar un tronco es para siempre (obra.mask solo suma),
   así que la tribu no necesita pulsar a la vez ni que alguien mande. Solo: bastan dos troncos. Si tardan, una tribu vecina trae los que faltan. */
export const PEAJE = 10, PEAJE_C = 1, CORREA_PASO = 38, VECINOS = [60, 15], PASO_IDEA = 'Un solo puente y un solo dueño: Don Barrera cobra lo que quiere. Paga, o busca troncos en el suelo y en las ramas para construir otro.';
/* ══════════ El taller de los recursos limitados ══════════  (versión de pruebas, solo en el Valle de la Escasez) Seis maderas y dos proyectos de cuatro:
   escalera al atajo (1) o taller de herramientas (2). Solo: tres maderas y proyectos de dos. Nunca alcanza para ambos y el camino de abajo siempre está abierto.
   Cada madera guarda [versión, sitio]: gana la versión más alta y, si empatan, el sitio mayor; así todos llegan a lo mismo sin que nadie mande. */
export const FILO = 40, FILO_X = 2, MADERAS = 6, TALLER_IDEA = 'Tenemos recursos limitados. ¿Qué construiremos? La madera alcanza para un solo proyecto: la escalera o el taller.', COSTO_OP = 'El costo de oportunidad es la mejor alternativa a la que renuncias cuando eliges.';
/* ══════════ La carrera contra los precios ══════════  (versión de pruebas, solo en el Río de la Inflación) Doce monedas de la tribu, tres puestos y precios que suben en tres fases.
   Todo sale de un libro común: «r» (cuándo empezó y cuánto dura cada fase) y «c1», «c2»… (una compra o una bolsa de monedas por renglón). Cada renglón se escribe una sola vez y
   lleva producto y precio juntos: quien logra escribir el siguiente ya conocía todos los anteriores, así que el saldo nunca queda en negativo ni se compra dos veces lo mismo.
   Varios compañeros pueden comprar a la vez en puestos distintos. Una tribu rápida puede completar la cesta antes de la primera subida. Con las tres bolsas siempre alcanza, aun a los precios más altos. */
export const PRODUCTOS = [{ id: 'madera', nombre: 'Madera', p: [2, 3, 4] }, { id: 'cuerda', nombre: 'Cuerda', p: [3, 4, 6] }, { id: 'provisiones', nombre: 'Provisiones', p: [3, 5, 8] }];
export const MONEDAS = 12, BOLSA = 2, VIGENCIA = 4, SOLO_X = 1.3, FERIA_IDEA = 'Tenemos 12 monedas. Consigamos los suministros antes de que aumenten los precios.';
/* ══════════ La liana ══════════  (prototipo, solo en la Selva) Agarre automático en el aire, balanceo con izquierda y derecha, y se suelta con el salto.
   Un péndulo sencillo: a = ángulo (0 colgando recto), w = velocidad de giro. Cada quien tiene el suyo: la cuerda no viaja por la red, solo el cuerpo y una bandera.
   Todo lo que se puede ajustar está aquí */
export const LIANA = { largo: 5.4, alto: 11.45, mano: 1.6, maximo: 1, g: 20, empuja: 6, frena: 5, roce: 0.14, inicio: 5, agarre: 1.3, desde: 0.5, impulso: 1, premio: 1.15, sube: 4.5, espera: 0.45, olvido: 10, justo: [0.45, 0.9] };
/* ══════════ El tronco basculante ══════════  (prototipo, solo en el Valle) Se inclina con el peso de quienes están encima y de una roca que se empuja caminando.
   a = ángulo (positivo: sube el lado derecho), w = velocidad de giro, s = dónde está la roca a lo largo del tronco. Quien manda en la tribu envía a, w y s con la foto de siempre; los demás calculan igual y se corrigen poco a poco. Todo lo ajustable está aquí */
export const TRONCO = { largo: 3.7, alto: 1.75, grosor: 0.34, maximo: 25 * Math.PI / 180, acel: 8.5, inercia: 9, freno: 1.7, tope: 1.5, persona: 1, roca: 1.9, rocaR: 0.52, rocaMin: -0.7, rocaMax: 3, empuje: 2.6, golpe: 0.16, impulso: 0.8, impulsoMax: 3.6, peldano: 0.42, corrige: 1.4, pega: 0.15 };
/* Altura de la cara de arriba en x. Las puntas están gastadas: bajan en los últimos 70 cm para poder subirse andando */
export const troncoY = (P, a, x) => { const d = x - P.x, fin = TRONCO.largo * Math.cos(a) - Math.abs(d); return P.py + d * Math.tan(a) + TRONCO.grosor * Math.min(1, Math.max(0.1, fin / 0.7)); };
/* ══════════ La polea ══════════  (prototipo, solo en el Río) Dos plataformas unidas por una cuerda: baja la que pesa más y la otra sube lo mismo.
   h = cuánto ha subido la A, a la izquierda (la B está a recorrido - h), v = velocidad, s = dónde está la cesta de piedras, medido desde el centro de la mesa. En reposo las dos quedan a ras de la mesa.
   La cesta se empuja caminando y solo pasa a la B, que entonces baja. Si todos se van, todo vuelve despacio a su sitio: la cesta nunca se pierde. Todo lo ajustable está aquí */
export const POLEA = { lejos: 4.2, ancho: 3.4, mesa: 2.2, recorrido: 5, piso: 0.2, vel: 1.9, acel: 2.4, freno: 2.2, igual: 0.35, persona: 1, cesta: 2, cestaR: 0.5, empuje: 2.4, pasa: 2.3, peldano: 0.4, vuelve: 6, despacio: 0.9, corrige: 1.6 };
export const poleaY = (P, h, lado) => P.y + POLEA.piso + (lado ? POLEA.recorrido - h : h);
/* ══════════ La aldea congelada ══════════  (Cueva de la Recesión) Tres talleres listos para trabajar, pero sin pedidos: falta demanda, no máquinas ni leña.
   Cada aldeano entrega su pedido, su taller produce enseguida y el producto vuelve a quien lo pidió. mask = lo que ya ocurrió: bits 0 a 2, pedido recibido en el taller; bits 3 a 5, producto entregado.
   Solo suma, así que dos personas a la vez nunca chocan. Lo que alguien lleva en la mano (0 a 2 pedido, 3 a 5 producto) viaja con esa persona: si se desconecta o se va, vuelve a su sitio */
export const PEDIDOS = [{ nombre: 'herramientas', de: 'El taller de herramientas' }, { nombre: 'alimentos', de: 'El taller de alimentos' }, { nombre: 'ropa de abrigo', de: 'El taller de ropa' }], FABRICA = 0.7, AYUDA = 2;
export const ALDEA_IDEA = 'Los talleres pueden producir, pero nadie les hace pedidos. Lleva el pedido de cada aldeano a su taller y vuelve con el producto.', ALDEA_FIN = 'Cuando aumenta la demanda de bienes, las empresas pueden recuperar producción y empleo.';
/* ══════════ El préstamo del volcán ══════════  (Volcán de la Deuda) Una pasarela segura cuesta 6 monedas. Se pide prestado y se devuelve con intereses, se paga con monedas propias o se sigue por el camino de siempre.
   La elección la registra el servidor una sola vez («p» en red.js): 1 préstamo, 2 recursos propios. Las monedas van en bolsas numeradas: g = bolsas halladas, d = bolsas devueltas. Son marcas que solo suman:
   una bolsa no se puede hallar ni devolver dos veces. La deuda no pasa a otra partida ni toca puntos anteriores, vidas, armas o nota */
export const PRESTAMO = { acceso: 6, capital: 6, interes: 2, bolsa: 2, avisa: 7, espera: 5 }, BOLSAS_V = [3, 4];   /* bolsas antes y después de la pasarela */
export const BANCO_IDEA = 'Puedes pagar el acceso ahora con recursos prestados o conseguir tus propias monedas. También puedes seguir por abajo.', BANCO_FIN = ['', 'Devolvimos el capital más los intereses. El crédito nos permitió utilizar recursos antes de tenerlos.', 'Conseguimos financiar el acceso sin pagar intereses.'];
const unos = k => { let n = 0; for (; k; k &= k - 1) n++; return n; };
const cuenta = k => (k & 1) + (k >> 1 & 1) + (k >> 2 & 1);
export const CRUJE = 0.8, VUELVE = 3.4, LARGO_T = 5.4;
export const colgadoEn = (p, t) => { const a = 0.74 * Math.sin(1.55 * t + p.f); return { a, x: p.x + LARGO_T * Math.sin(a), y: p.y + 7 - LARGO_T * Math.cos(a) }; };
/* Llama: 0,9 s de aviso, 0,9 s encendida y descanso. Tres alturas y vuelve a empezar */
export const LLAMAS = [1.1, 1.8, 2.6];
export const fuegoEn = (q, t) => { const u = (((t + q.t) % 11.4) + 11.4) % 11.4, k = Math.floor(u / 3.8), c = u - k * 3.8; return { alto: LLAMAS[k], k, ...(c < 0.9 ? { avisa: c / 0.9 } : c < 1.8 ? { arde: (c - 0.9) / 0.9 } : {}) }; };
/* Placa de hielo: null = entera · 0 a 1 = crujiendo · 2 = rota */
export const hieloEn = (p, t) => { if (p.toca == null) return null; const d = t - p.toca; if (d < 0 || d > VUELVE) { p.toca = null; return null; } return d < CRUJE ? d / CRUJE : 2; };
export const repisaY = (p, t) => p.sube ? p.y + p.sube * Math.sin(p.vel * t + p.f) : p.y;
export const cajaE = e => { const E = TIPOS_E[e.tipo], g = e.tipo === 'globo' ? GLOBO[e.n || 0] : 1; return { w: E.w * g, h: E.h * g }; };
export const JEFES = [
  { nombre: 'Escasaurio', hp: 24, w: 2.1, h: 3.8, v: 2.6, hace: ['embiste', 'lanza', 'anda'], bala: 'hueso' },
  { nombre: 'Sapo Monopolio', hp: 28, w: 2.2, h: 3, v: 2, hace: ['salta', 'lanza', 'salta'], bala: 'moneda' },
  { nombre: 'Inflapez', hp: 30, w: 1.6, h: 3.2, v: 2.4, hace: ['crece', 'lanza', 'anda'], bala: 'espina', flota: true },
  { nombre: 'Oso Recesión', hp: 34, w: 2, h: 4, v: 2.8, hace: ['embiste', 'lluvia', 'salta'], bala: 'nieve' },
  { nombre: 'Cangrejo Deuda', hp: 40, w: 2.6, h: 2.8, v: 3, hace: ['lluvia', 'embiste', 'lanza', 'salta'], bala: 'fuego' }];
export const DUDA = 0.95, NIVELES = { suave: 0.8, normal: 1, dificil: 1.22 };

export function azarDe(txt) { let h = 2166136261; for (const c of String(txt)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const cuantasZonas = (N, pide = 0) => temasDe(pide) ? listaDe(N, pide).length : Math.max(1, Math.min(5, N, Number(pide) || (N < 6 ? 3 : N < 10 ? 4 : 5)));
/* Cuántos tótems hay en cada zona: uno por pregunta, repartidos parejo */
export const reparto = (N, Z) => Array.from({ length: Z }, (_, i) => Math.floor(N / Z) + (i < N % Z ? 1 : 0));

/* ══════════ Enemigos ══════════  Cantidad por zona para un jugador en unos 122 m de camino; cada compañero suma 2 (mas: 1, 2 o 3 = solo salen si hay
   al menos esos compañeros). Van en grupos de papeles distintos, con descanso antes de cada tótem. TOPE_E: máximo a la vez cerca de la tribu, según cuántos son */
export const APINADOS = 5, CANTIDAD = [8, 9, 10, 11, 12], POR_AMIGO = 2, VIDA_AMIGO = 0.15, TOPE_E = [4, 5, 6, 6];
const SEPARA = [0, 7, 3.2, 2.3, 2.2];   /* metros entre los de un grupo: al principio llegan casi de uno en uno */
const Lz = 'acaparador', Co = 'preciosaurio', Vo = 'especulo', Ro = 'rodador', La = 'ladron', Ba = 'barrera', Gl = 'globo', Fr = 'freno', In = 'interes';
const GRUPOS = [[[Co], [La], [Lz]], [[Vo, Ba], [Co, Vo], [Vo, Lz]], [[Ro, Lz], [Co, Vo], [Gl, Co]], [[Fr, Co, Vo], [Ro, Lz, Vo], [Fr, Ro]], [[In, Lz, Vo], [Co, Ro, Vo], [In, Vo]]];
function poblar(i, S, T, arena, E, calma, peligros, quieto = null) {   /* quieto: de dónde a dónde va el mercado, que es un lugar tranquilo y no cuenta para la cantidad */
  const tramos = T.map((t, k) => ({ a: k ? T[k - 1].puerta + 4 : 11, b: t.x - 7 })).flatMap(q => (quieto && quieto[0] > q.a && (quieto[1] < q.b || (i === 4 && quieto[0] < q.b)) ? [{ a: q.a, b: quieto[0] }, { a: quieto[1], b: q.b }] : [q])).filter(q => q.b - q.a > 3), util = tramos.reduce((n, q) => n + q.b - q.a, 0); if (!util) return;
  const f = (arena.x0 - (quieto ? quieto[1] - quieto[0] : 0)) / 122, punto = u => { let d = u * util; for (const q of tramos) { if (d <= q.b - q.a) return [q.a + d, q]; d -= q.b - q.a; } const q = tramos.at(-1); return [q.b, q]; };
  /* busca suelo firme cerca, sin salir del tramo ni ponerse encima de otro */
  const vuela = T.vuela || null, huecos = S.slice(1).map((o, k) => ({ x: (S[k].x1 + o.x0) / 2, w: o.x0 - S[k].x1, y: Math.max(S[k].y, o.y) })).filter(h => h.w > 1.5 && !(vuela && h.x > vuela[0] && h.x < vuela[1]) && !(h.x > calma[0] && h.x < calma[1]));
  /* Sin amontonar: se busca sitio sin pasar de APINADOS enemigos en diez metros; solo si no lo hay en toda la zona se admite uno más apretado */
  let firme = true; const lleno = p => { if (!firme) return false; const c = E.map(e => e.x).filter(x => Math.abs(x - p) < 10).concat(p); return c.some(a => a <= p && c.filter(x => x >= a && x < a + 10).length > APINADOS); };
  const pone = (tipo, x, q, mas) => { if (tipo === Vo && i) { const h = huecos.filter(h => h.x > q.a && h.x < q.b && Math.abs(h.x - x) < 11 && !E.some(e => e.tipo === Vo && Math.abs(e.x - h.x) < 3) && !lleno(h.x + 1.5)).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (h) { E.push({ tipo, x: +(h.x + 1.5).toFixed(2), y: h.y + 4, mas }); return true; } }   /* el volador acecha sobre los huecos: ahí es donde exige */
    for (let k = 0; k < 40; k++) { const p = x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.6; if (p < q.a || p > q.b + 1 || (vuela && tipo === Vo && p > vuela[0] && p < vuela[1]) || (p > calma[0] && p < calma[1]) || peligros.some(z => Math.abs(z - p) < 1.8) || E.some(e => e.tipo !== Vo && tipo !== Vo && Math.abs(e.x - p) < 1.1) || lleno(p)) continue; const s = S.find(o => p > o.x0 + 1.2 && p < o.x1 - 1.2); if (!s) continue; E.push({ tipo, x: +p.toFixed(2), y: s.y + (tipo === Vo ? 3.6 : 0), mas }); return true; } return false; };
  const prueba = (tipo, x, q, mas) => pone(tipo, x, q, mas) || tramos.some(o => [0.5, 0.15, 0.85].some(u => (o !== q || firme) && pone(tipo, o.a + (o.b - o.a) * u, o, mas))), coloca = (...a) => { firme = true; if (prueba(...a)) return true; firme = false; return prueba(...a); };
  const total = Math.max(3, Math.round(CANTIDAD[i] * f)), L = []; for (let n = 0, g = 0; n < total; g++) { const G = GRUPOS[i][g % GRUPOS[i].length].slice(0, total - n); L.push(G); n += G.length; }
  L.forEach((G, g) => { const [x, q] = punto((g + 0.5) / L.length); G.forEach((tipo, k) => coloca(tipo, x + (k - (G.length - 1) / 2) * SEPARA[i], q, 0)); });
  const par = Math.max(1, Math.round(POR_AMIGO * f)); for (let c = 1; c <= 3; c++) for (let k = 0; k < par; k++) { const [x, q] = punto(((c - 1 + k * 3 + 0.9) / (par * 3)) % 1), G = GRUPOS[i][(k + c) % GRUPOS[i].length]; coloca(G[(c + k) % G.length], x + 1.2, q, c); }
}
/* ══════════ Niveles: iguales para toda la tribu (misma semilla) ══════════ */
/* tam: tramos antes de cada tótem en las sesiones con reloj (juego/sesion.js). Con 0, el recorrido normal de siempre */
export function crearNivel(i, totems, desde, semilla, tam = 0) {
  const r = azarDe(semilla + '|' + i + (tam ? '|t' + tam : '')), S = [], R = [], T = [], E = [], F = [], G = [], C = [], O = []; let x = -4, y = 0;
  const suelo = w => { const u = S.at(-1); if (u && u.y === y && Math.abs(u.x1 - x) < 1e-6) u.x1 = x + w; else S.push({ x0: x, x1: x + w, y }); x += w; }, hueco = w => { x += w; };
  const repisa = (a, b, h, mas = {}) => { R.push({ x0: a, x1: b, y: h, ...mas }); return h; }, fruta = (a, b) => F.push({ x: a, y: b, t: Math.floor(r() * 5) });
  const tramos = {
    llano() { const a = x; suelo(13); fruta(a + 4, y + 1.1); fruta(a + 9.5, y + 2.9); },
    hueco() { suelo(4.5); const a = x; hueco(2.6 + r() * 0.8); fruta(a + 1.4, y + 2.6); suelo(7); },
    gradas() { suelo(3); const y0 = y; y += 1.4; suelo(4); y += 1.4; suelo(5); fruta(x - 2.5, y + 1.1); y = y0; suelo(5); },
    repisas() { const a = x; suelo(15); repisa(a + 2.5, a + 6, y + 2.5); repisa(a + 7, a + 10.5, y + 4.7); fruta(a + 8, y + 5.7); fruta(a + 9.6, y + 5.7); fruta(a + 4.2, y + 3.5); },
    puente() { suelo(3.5); const a = x, w = 9.5; hueco(w); if (r() < 0.5 || i === 0) { repisa(a + 1.3, a + 3.7, y + 0.5); repisa(a + 5.8, a + 8.2, y + 0.9); fruta(a + 7, y + 2); } else { repisa(a + 2.9, a + 6.6, y + 0.4, { amp: 2, vel: 1.1 }); fruta(a + 4.7, y + 2.6); } suelo(4.5); },
    chorro() { suelo(5); G.push({ x: x - 1.6, y }); const y0 = y; y += 4.2; suelo(8); fruta(x - 5, y + 1.1); fruta(x - 6.5, y + 1.1); y = y0 + 2.6; suelo(3); y = y0; suelo(3); },
    caidas() { const a = x; suelo(14); for (let k = 0; k < 3; k++) C.push({ x: a + 3.5 + k * 3.4, y, t: k * 0.9 }); fruta(a + 6.9, y + 1.1); fruta(a + 10.3, y + 1.1); },
    /* los propios de cada zona: n = 0 es la primera vez */
    tambor(n) { const a = x; if (!n) { suelo(16); O.push({ que: 'tambor', x: a + 4.5, y }); repisa(a + 6.2, a + 11.4, y + 5.3); [7, 8.4, 9.8].forEach(d => fruta(a + d, y + 6.3)); fruta(a + 4.5, y + 3.8); } else { suelo(5.5); O.push({ que: 'tambor', x: x - 1.5, y }); hueco(5); [0.8, 2.4, 4].forEach((d, k) => fruta(a + 5.5 + d, y + 4.6 + (k === 1 ? 0.7 : 0))); suelo(6); O.push({ que: 'tambor', x: x - 3, y }); repisa(x - 1.4, x + 2.6, y + 5.3); fruta(x + 0.6, y + 6.3); suelo(4); } },
    colgado(n) { const a = x, s = +(r() * 6).toFixed(2); suelo(n ? 21 : 14); O.push({ que: 'colgado', x: a + 7, y, f: s }); fruta(a + 7, y + 1.1); if (n) { O.push({ que: 'colgado', x: a + 14.6, y, f: s + 2.1 }); fruta(a + 10.8, y + 1.1); } },
    marea(n) { suelo(4); const a = x, s = +(r() * 6).toFixed(2), B = (d, h, k) => repisa(a + d, a + d + 2.8, y + h, { sube: n ? 1.15 : 0.7, vel: 1.25, f: s + k * 1.7 }); if (!n) { hueco(8.6); B(1, 0.3, 0); B(4.9, 0.3, 1); fruta(a + 6.3, y + 2.6); } else { hueco(12.4); B(1, 0.4, 0); B(4.8, 0.7, 1); B(8.6, 0.4, 2); fruta(a + 6.2, y + 3.4); fruta(a + 10, y + 3); } suelo(4.5); },
    hielo(n) { suelo(4); const a = x, H = n ? [0.2, 1.1, 1.9, 0.8] : [0.1, 0.1]; hueco(H.length * 2.9 + 0.8); H.forEach((h, k) => { repisa(a + 0.8 + k * 2.9, a + 2.9 + k * 2.9, y + h, { hielo: true, toca: null }); if (k) fruta(a + 1.85 + k * 2.9, y + h + 1.1); }); suelo(4.5); },
    fuego(n) { const a = x, s = +(r() * 11).toFixed(2); suelo(n ? 17 : 13); (n ? [4, 8.5, 13] : [6.5]).forEach((d, k) => O.push({ que: 'fuego', x: a + d, y, t: s - k * 1.3 })); if (n) { fruta(a + 6.2, y + 1.1); fruta(a + 10.7, y + 1.1); } else fruta(a + 9, y + 1.1); } };
  /* Tramos de exploración, solo en sesiones con reloj: el camino de abajo siempre está abierto y por arriba hay más fruta */
  Object.assign(tramos, {
    torre() { const a = x; suelo(17); repisa(a + 2.5, a + 5.5, y + 2.4); repisa(a + 6.5, a + 9.3, y + 4.8); repisa(a + 2.6, a + 5.6, y + 7.1); repisa(a + 10.4, a + 15, y + 6.9); [3.4, 4.6].forEach(d => fruta(a + d, y + 8.1)); [11.6, 12.8, 14].forEach(d => fruta(a + d, y + 7.9)); },
    copas() { const a = x; suelo(8); hueco(2.6); suelo(9); hueco(2.6); suelo(6.5); repisa(a + 3.5, a + 6.5, y + 2.5); repisa(a + 7.6, a + 12.4, y + 4.7); repisa(a + 14, a + 18.2, y + 5.3); repisa(a + 19.8, a + 23.6, y + 4.1); [9, 10.8, 15.2, 17, 21.6].forEach((d, k) => fruta(a + d, y + [5.7, 5.7, 6.3, 6.3, 5.1][k])); fruta(a + 15, y + 1.1); },
    islas() { const y0 = y; suelo(4); [0.9, 0, 1.2].forEach((h, k) => { hueco(2.3 + r() * 0.5); y = y0 + h; suelo(4.2); fruta(x - 2.1, y + (k === 1 ? 2.8 : 1.1)); }); y = y0; suelo(4); },
    terraza() { const y0 = y, a = x; suelo(3.5); y += 1.4; suelo(3.5); y += 1.4; suelo(9); repisa(x - 7.5, x - 4, y + 2.5); repisa(x - 3.2, x + 0.6, y + 4.6); fruta(x - 5.8, y + 3.5); fruta(x - 2, y + 5.6); fruta(x - 0.8, y + 5.6); y -= 1.4; suelo(3.5); y = y0; suelo(3.5); } });
  let paso = null;
  tramos.paso = () => { const a = x, y0 = y; suelo(19); repisa(a + 2.5, a + 6, y + 2.5); repisa(a + 7.5, a + 11, y + 5); repisa(a + 2, a + 5.4, y + 7.6); const alta = repisa(a + 13.2, a + 16.4, y + 8.3); repisa(a + 15, a + 19, y + 3); O.push({ que: 'tambor', x: a + 12.1, y });
    const b = x; hueco(14); repisa(b, b + 14, y, { peaje: true, no: true }); for (let k = 0; k < 3; k++) repisa(b + k * 14 / 3, b + (k + 1) * 14 / 3, y + 3, { tabla: k, no: true }); suelo(7); fruta(a + 4.2, y + 3.5); fruta(x - 3, y + 1.1); fruta(x - 4.6, y + 1.1);
    paso = { x0: a, x1: x, y: y0, borde: b, otro: b + 14, reja: b - 0.5, obra: b - 4, troncos: [{ x: a + 9.6, y: y0 }, { x: a + 9.3, y: y0 + 5 }, { x: a + 3.4, y: y0 + 7.6 }], alta: { x: a + 14.8, y: alta } }; };
  let taller = null;
  tramos.taller = () => { const a = x, y0 = y; suelo(21); repisa(a + 4, a + 7.5, y + 2.5); repisa(a + 8.8, a + 12, y + 4.9); repisa(a + 2, a + 5, y + 7.4); repisa(a + 13.4, a + 15.8, y + 7.2);
    repisa(a + 16.5, a + 18.3, y + 1.5, { atajo: 1, no: true }); repisa(a + 17.9, a + 19.7, y + 3.1, { atajo: 1, no: true }); repisa(a + 19.3, a + 21.1, y + 4.7, { atajo: 1, no: true }); repisa(a + 21, a + 34.6, y + 5.6, { atajo: 2, no: true }); repisa(a + 26, a + 29, y + 9, { atajo: 2, no: true });
    hueco(2.9); fruta(a + 22.4, y + 2.6); suelo(4.4); hueco(2.9); suelo(5.4); fruta(a + 32.5, y + 1.1);
    taller = { x0: a, x1: x, y: y0, sitios: [null, { x: a + 17.2 }, { x: a + 12.4 }], maderas: [{ x: a + 3, y: y0 }, { x: a + 5.8, y: y0 + 2.5 }, { x: a + 9.2, y: y0 }, { x: a + 10.4, y: y0 + 4.9 }, { x: a + 3.5, y: y0 + 7.4 }, { x: a + 14.6, y: y0 + 7.2 }], premio: [[24, 6.7], [31, 6.7], [26.6, 10.1], [27.5, 10.1], [28.4, 10.1]].map(([d, h], k) => ({ x: a + d, y: y0 + h, t: k })) }; };
  let feria = null;
  tramos.feria = () => { const a = x, y0 = y; suelo(20); repisa(a + 3, a + 6.6, y + 2.5); repisa(a + 8.5, a + 12.3, y + 4.9); repisa(a + 3.2, a + 6.4, y + 7.3); repisa(a + 14, a + 18, y + 7.2);
    const b = x; hueco(13); repisa(b + 1.2, b + 4.4, y + 6.8); repisa(b - 1.2, b + 2, y + 2.4); repisa(b + 4.4, b + 8.2, y + 2.4); repisa(b + 10.6, b + 14, y + 2.4); repisa(b + 4.8, b + 8.2, y + 0.2, { amp: 4.6, vel: 0.8, feria: true, no: true }); suelo(4); fruta(b + 11.8, y + 3.5);
    feria = { x0: a, x1: x, y: y0, borde: b, otro: b + 13, puestos: [{ x: a + 13, y: y0 }, { x: a + 10.4, y: y0 + 4.9 }, { x: a + 16, y: y0 + 7.2 }], bolsas: [{ x: a + 4.6, y: y0 + 7.3 }, { x: b + 6.3, y: y0 + 2.4 }, { x: b + 2.8, y: y0 + 6.8 }], premio: [2.4, 4.6, 6.8, 9, 11.2].map((d, k) => ({ x: b + d, y: y0 + 1.3, t: k })) }; };
  /* La liana: abajo, dos saltos normales con una isla en medio. Arriba, una rama de salida, la liana, una rama alta y, hacia atrás, el mirador escondido */
  let liana = null;
  tramos.liana = () => { const a = x, y0 = y; suelo(9); hueco(2.6); suelo(5.2); hueco(2.6); suelo(7); const px = a + 14.2; repisa(a + 6, a + 10, y + 2.5); repisa(px + 5.4, px + 11.2, y + 6); repisa(a + 2.6, a + 6.2, y + 8, { mirador: true });
    fruta(px, y + 1.1); [6.4, 7.6, 8.8].forEach(d => fruta(px + d, y + 7)); [3.5, 4.4, 5.3].forEach(d => fruta(a + d, y + 9)); [-0.55, 0, 0.55].forEach(g => fruta(px + Math.sin(g) * LIANA.largo, y + LIANA.alto - Math.cos(g) * LIANA.largo - 0.4)); T.vuela = [px - 9, px + 9];
    liana = { x0: a, x1: x, y: y0, x: px, py: y0 + LIANA.alto, mirador: { x0: a + 2.6, x1: a + 6.2, y: y0 + 8 } }; };
  /* El tronco: abajo, el camino de siempre, llano. Arriba, una mesa de piedra con el tronco en medio y, sobre la punta izquierda, el saliente escondido */
  let tronco = null;
  tramos.tronco = () => { const a = x, y0 = y; suelo(23); const Y = y + 2.5, px = a + 12; repisa(a + 4, a + 20, Y); tronco = { x0: a, x1: x, y: y0, mesa: Y, x: px, py: Y + TRONCO.alto, cima: { x0: px - 9.4, x1: px - 4.6, y: y0 + 9.7 } }; repisa(tronco.cima.x0, tronco.cima.x1, tronco.cima.y, { cima: true }); R.push({ x0: px - TRONCO.largo, x1: px + TRONCO.largo, y: tronco.py, tronco: true });
    [1, 2.2, 3.4].forEach(d => fruta(tronco.cima.x0 + d, tronco.cima.y + 1)); fruta(px + 6.4, Y + 1); fruta(px - 6.4, Y + 1); };
  /* La polea: abajo, el camino de siempre, llano. Arriba, la mesa con la cesta entre las dos plataformas y, sobre la de la izquierda, el saliente escondido */
  let polea = null;
  tramos.polea = () => { const a = x, y0 = y; suelo(24); const px = a + 12.5, Y = y0 + POLEA.piso + POLEA.recorrido / 2, w = POLEA.ancho / 2; repisa(px - POLEA.mesa, px + POLEA.mesa, Y); polea = { x0: a, x1: x, y: y0, mesa: Y, x: px, cima: { x0: px - 7.6, x1: px - 3.2, y: y0 + 9.6 } }; repisa(polea.cima.x0, polea.cima.x1, polea.cima.y, { alto: true }); for (const k of [0, 1]) { const c = px + (k ? 1 : -1) * POLEA.lejos; R.push({ x0: c - w, x1: c + w, y: Y, polea: k + 1 }); }
    [1, 2.2, 3.4].forEach(d => fruta(polea.cima.x0 + d, polea.cima.y + 1)); fruta(px + POLEA.lejos, y0 + 1); fruta(px + 9, y0 + 1.1); };
  /* La aldea: abajo, el camino de siempre, llano, con los tres talleres. Arriba, los aldeanos. En las sesiones cortas va más apretada; en las largas, más separada (sale del tamaño de la zona, que se fija antes de entrar) */
  let aldea = null;
  tramos.aldea = () => { const a = x, y0 = y, K = tam && tam <= 2 ? 1 : tam > 5 ? 1.35 : 1.15, en = d => a + d * K, r = (d, w, h, mas) => repisa(en(d) - w / 2, en(d) + w / 2, y0 + h, mas); suelo(33 * K);
    const corta = tam && tam <= 2; r(10.6, 3.6, 2.5); if (!corta) r(5.2, 4.6, 4.9); r(15.6, 4.4, 4.9); r(21.6, 3.6, 2.5); if (!corta) r(27, 4.6, 4.9); r(21.4, 4, 7.4, { aldea: true, no: true });
    aldea = { x0: a, x1: x, y: y0, talleres: [5.6, 16.4, 27.4].map(d => ({ x: en(d), y: y0 })), corta: !!corta, gente: corta ? [{ x: en(10.6) + 0.2, y: y0 + 2.5 }, { x: en(21.6) + 0.2, y: y0 + 2.5 }, { x: en(15.6), y: y0 + 4.9 }] : [{ x: en(15.6) + 0.5, y: y0 + 4.9 }, { x: en(27) + 0.6, y: y0 + 4.9 }, { x: en(5.2) - 0.6, y: y0 + 4.9 }], premio: [-1.3, -0.45, 0.45, 1.3].map((d, k) => ({ x: en(21.4) + d, y: y0 + 8.4, t: k })) }; };
  /* El préstamo: el prestamista y la taquilla, un brazo de lava con islas y rocas que caen, y del otro lado el depósito. La pasarela pasa por encima. Las monedas están repartidas a los dos lados */
  let banco = null;
  tramos.banco = () => { const a = x, y0 = y, K = tam && tam <= 2 ? 0.9 : tam > 5 ? 1.2 : 1, W = 15 * K, r = (c, w, h, mas) => repisa(c - w / 2, c + w / 2, y0 + h, mas); suelo(W);
    r(a + 8.6 * K, 3.2, 2.5); r(a + 4.4 * K, 3.6, 4.9); r(a + 9.4 * K, 3.4, 7.3); r(a + 4.2 * K, 3.2, 9.7); const b = x, h = Math.min(3.1, 2.9 * K), s = (19 * K - 3 * h) / 2; for (let k = 0; k < 2; k++) { hueco(h); y = y0 + k * 1.1; for (const u of [0.3, 0.74]) C.push({ x: x + s * u, y, t: k * 1.7 + u * 1.6 }); suelo(s); y = y0; } hueco(h); const c = x;
    repisa(b - 2.6, c + 1.6, y0 + 2.5, { atajo: true, pacto: true, no: true }); suelo(12 * K); r(c + 6.4 * K, 3.2, 2.5); r(c + 9.8 * K, 3.4, 4.9);
    banco = { x0: a, x1: x, y: y0, borde: b, otro: c, caja: { x: a + 4.6 * K, y: y0 }, taquilla: { x: b - 2.9, y: y0 }, deposito: { x: c + 3, y: y0 }, bolsas: [[a + 3.6 * K, 4.9], [a + 9.9 * K, 7.3], [a + 3.8 * K, 9.7], [c + 6.9 * K, 2.5], [c + 10.3 * K, 4.9], [c + 7.4 * K, 0], [c + 10.9 * K, 0]].map(([x, h]) => ({ x, y: y0 + h })), premio: [0, 1, 2, 3].map(k => ({ x: c + 5 + k * 1.1, y: y0 + 1.2, t: k })) }; };
  const PROPIA = ['tambor', 'colgado', 'marea', 'hielo', 'fuego'][i];
  const MENU = [['llano', 'gradas', 'hueco', 'repisas', 'puente'], ['repisas', 'puente', 'gradas', 'llano', 'puente'], ['chorro', 'puente', 'hueco', 'repisas', 'chorro'], ['caidas', 'gradas', 'puente', 'repisas', 'caidas'], ['puente', 'caidas', 'chorro', 'hueco', 'gradas']][i].concat(i === 1 ? [] : PROPIA);
  if (tam > 2) MENU.push('torre', 'copas', 'islas', 'terraza');
  suelo(10); let ultimo = '', antes = '';
  const largo = tam || (totems <= 1 ? 4 : totems === 2 ? 3 : 2);   /* tramos antes de cada tótem: con pocas preguntas, más recorrido entre ellas */
  let veces = 0, calma = [0, 0];
  for (let k = 0; k < totems; k++) {
    const solaL = i < 3 && !k && totems < 2, van = solaL ? Math.max(3, largo) : tam && !k ? Math.max(2, largo) : largo;   /* los retos del taller, del puente y del mercado siempre caben */
    for (let q = 0; q < van; q++) { let n; do n = MENU[Math.floor(r() * MENU.length)]; while (n === ultimo || (tam > 2 && n === antes)); antes = ultimo; if (!k && !q) n = PROPIA; else if (i === 1 && !k && q === 1) n = 'paso'; else if (i === 1 && !liana && (k ? !q : q === 2)) n = 'liana'; else if (i === 0 && !k && q === 1) n = 'taller'; else if ((i === 0 || i === 4) && !tronco && (k ? !q : q === 2)) n = 'tronco'; else if (i === 2 && !k && q === 1) n = 'feria'; else if (i === 3 && !k && q === 1) n = 'aldea'; else if (i === 4 && !k && q === 1) n = 'banco'; else if ((i === 2 || i === 3) && !polea && (k ? !q : q === 2)) n = 'polea'; else if (k === totems - 1 && q === van - 1 && veces < 2 && ultimo !== PROPIA) n = PROPIA; ultimo = n; const x0 = x; tramos[n](n === PROPIA ? veces++ : 0); if (n === PROPIA && veces === 1) calma = [x0, x]; }
    y = 0; const a = x; suelo(9); T.push({ k: desde + k, x: a + 3.5, y, puerta: a + 7 });
  }
  suelo(3); const arena = { x0: x, x1: x + 25, y }; suelo(25); repisa(arena.x0 + 4.2, arena.x0 + 8.2, y + 3); repisa(arena.x1 - 8.2, arena.x1 - 4.2, y + 3);
  poblar(i, S, T, arena, E, calma, O.flatMap(o => o.que === 'colgado' ? [o.x - 1.8, o.x, o.x + 1.8] : [o.x]).concat(paso ? [paso.borde - 4, paso.borde - 2.4, paso.borde - 0.8, paso.otro + 1] : [], taller ? [11, 13, 15, 17, 19, 20.5].map(d => taller.x0 + d) : [], feria ? Array.from({ length: 15 }, (_, k) => feria.x0 + k * 2.7) : [], aldea ? Array.from({ length: 18 }, (_, k) => aldea.x0 + (aldea.x1 - aldea.x0) * k / 17) : [], banco ? Array.from({ length: 22 }, (_, k) => banco.x0 + (banco.x1 - banco.x0) * k / 21) : [], [polea, tronco].flatMap(q => (q ? [-3.4, -1.7, 0, 1.7, 3.4].map(d => q.x + d) : []))), feria ? [feria.x0, feria.x1] : aldea ? [aldea.x0, aldea.x1] : banco ? [banco.x0, banco.x1] : null);
  /* Pintura rupestre: una por zona, opcional y en alto (pide doble salto). Usa su propio azar para no alterar el resto del nivel */
  const rp = azarDe(semilla + '|pintura|' + i), lejos = p => p > 14 && p < arena.x0 - 6 && !T.some(t => p > t.x - 4 && p < t.puerta + 3) && !C.some(c => Math.abs(c.x - p) < 1.6) && !O.some(o => Math.abs(o.x - p) < (o.que === 'colgado' ? 5 : 2));
  const sitios = [...R.filter(p => !p.amp && !p.sube && !p.hielo && !p.atajo && p.y <= 2.6).map(p => ({ x: (p.x0 + p.x1) / 2, y: p.y })), ...S.filter(s => s.y <= 1.5 && s.x1 - s.x0 > 4).map(s => ({ x: (s.x0 + s.x1) / 2, y: s.y }))].filter(q => lejos(q.x) && !(tronco && q.x > tronco.x0 && q.x < tronco.x1) && !(aldea && q.x > aldea.x0 - 1 && q.x < aldea.x1 + 1) && !(banco && q.x > banco.x0 - 1 && q.x < banco.x1 + 1) && !(polea && q.x > polea.x0 && q.x < polea.x1) && !(taller && q.x > taller.x0 - 1 && q.x < taller.x1 + 1) && !(feria && q.x > feria.x0 - 1 && q.x < feria.x1 + 1)), q0 = sitios.length ? sitios[Math.floor(rp() * sitios.length)] : { x: arena.x0 - 3, y: 0 };
  const pintura = paso ? { x: paso.alta.x, y: +(paso.alta.y + 5.3).toFixed(2), base: paso.alta.y } : { x: +q0.x.toFixed(2), y: +(q0.y + 5.3).toFixed(2), base: q0.y };
  E.sort((a, b) => a.x - b.x).forEach((e, n) => { e.id = n; }); F.forEach((f, n) => { f.id = n; });
  return { i, tam, suelos: S, repisas: R, totems: T, malos: E, frutas: F, chorros: G, caidas: C, obst: O, calma, paso, taller, feria, liana, tronco, polea, aldea, banco, pintura, arena, inicio: { x: 1, y: 0 }, largo: x };
}
export const crearNiveles = (N, pide, semilla, tramos = null) => { const Z = cuantasZonas(N, pide), L = temasDe(pide) || listaZonas(Z); let d = 0; return reparto(N, Z).map((t, i) => { const n = crearNivel(L[i], t, d, semilla, tramos ? tramos[i] || tramos[0] : 0); d += t; return n; }); };
export const repisaEn = (p, t) => { const d = p.amp ? p.amp * Math.sin(p.vel * t) : 0; return [p.x0 + d, p.x1 + d]; };
/* Chorro: 1,3 s arriba de cada 3,2 · Caída: avisa 0,8 s, cae 0,45 y descansa */
export const chorroOn = (g, t) => (t + g.x * 0.37) % 3.2 < 1.3;
export const caidaEn = (c, t) => { const q = (t + c.t) % 3.4; return q < 0.8 ? { avisa: q / 0.8 } : q < 1.25 ? { cae: (q - 0.8) / 0.45 } : {}; };
/* Dónde caen las rocas de la lluvia de un jefe */
export const lluvia = (j, a) => { const r = azarDe('ll' + j.s); return Array.from({ length: 6 }, (_, i) => ({ x: a.x0 + 1.5 + (a.x1 - a.x0 - 3) * (i + 0.15 + r() * 0.7) / 6, t: DUDA + (i % 3) * 0.32 })); };

/* Segundos que se espera el tamaño de la próxima zona si falla internet; después se sigue con uno provisional */
export const ESPERA_PLAN = 20;
/* ══════════ Mundo ══════════ */
/* tramos: solo en sesiones con reloj. Lista con los tramos por tótem de cada zona ya decidida; las demás quedan pendientes hasta llegar a ellas */
export function crearMundo({ N, semilla = 'x', zonas = 0, nivel = 'normal', zona = 0, hechos = 0, reloj = null, tramos = null, provisionales = [], ganado = 0, credito = 0 }) {
  const niveles = crearNiveles(N, zonas, semilla, tramos), dif = NIVELES[nivel] || 1;
  const m = {
    N, niveles, zona: 0, t: 0, modo: 'solo', ev: [], diario: [], acciones: [], nEv: 1, nAc: 1, otros: new Map(), hechos, malos: [], salidos: 0, jefe: null, tiros: [], balas: [], frutas: [], lluviaFrutas: [], puesto: [], merc: null, final: false, venceT: 0, puertaT: {}, idTiro: 1,
    compania: 1, presupuesto: 0, enTribu: false, puntos: 0, golpes: 0, vencidos: 0, cansancios: 0, comidas: 0, pisotones: 0, ayudas: 0, firmes: 0, logrosM: new Set(), pinturas: new Set(), vistos: new Set(), cansZ: 0, nGesto: Math.floor(Math.random() * 9e5),
    yo: { x: 1, y: 0, vx: 0, vy: 0, dir: 1, suelo: true, doble: false, coyote: 0, buffer: 0, vida: VIDA, inv: 1, cansado: 0, arma: 0, fuerza: 1, espera: 0, carga: 0, atq: 0, lee: false, burbuja: 0, atras: 0, bajaT: 0, seguro: { x: 1, y: 0 }, giro: 0, esp: 0, ener: ENERGIA, get mano() { return this.esp || this.arma; } }, extra: [],
    get nivel() { return niveles[m.zona]; }, get Z() { return niveles.length; }
  };
  const yo = m.yo, ve = (k, o = {}) => m.ev.push({ k, ...o }), dice = (k, o) => { m.diario.push({ n: m.nEv++, t: m.t, k, ...o }); }, hago = (k, o) => { m.acciones.push({ n: m.nAc++, t: m.t, k, ...o }); };
  const gente = () => [...m.otros.values()].filter(o => o.zona === m.zona), corren = () => gente().filter(o => !o.lee), cuantos = () => 1 + m.otros.size;
  m.gente = gente; const mercado = crearMercado(m, { ve, vida: VIDA });

  /* Arsenal: las armas de los jefes ya vencidos (se deduce de la zona: sirve igual al recargar o al entrar tarde) */
  m.arsenal = () => [...new Set([...niveles.slice(0, m.zona + (m.venceT ? 1 : 0)).map(n => 5 + n.i), ...m.extra])];
  m.equipa = a => { if (a && !m.arsenal().includes(a)) return false; if (a && yo.ener < ARMAS[a].gasta) { ve('sinener', { arma: a }); return false; } if (yo.esp === a) return false; yo.esp = a; yo.carga = 0; yo.lista = false; ve('equipa', { arma: yo.mano }); return true; };
  m.cambia = d => { const L = [0, ...m.arsenal().filter(a => yo.ener >= ARMAS[a].gasta)]; if (L.length < 2) { if (m.arsenal().length) ve('sinener', {}); return false; } return m.equipa(L[(Math.max(0, L.indexOf(yo.esp)) + d + L.length) % L.length]); };
  m.debil = () => 5 + (m.zona ? niveles[m.zona - 1].i : 4);   /* a cada jefe le duele más el arma del anterior; al primero, la del último */
  const energia = n => { yo.ener = Math.min(ENERGIA, yo.ener + n); };

  /* Sesiones con reloj: el tamaño de cada zona se decide una sola vez, antes de entrar. Una zona empezada no cambia nunca; la única
     excepción es quien se quedó sin internet y siguió con un tamaño provisional: al volver toma el de su tribu y reaparece en su último tótem */
  m.tramos = tramos ? niveles.map((_, i) => tramos[i] || 0) : null; m.pideZona = 0; m.propone = null; const prov = m.provisionales = new Set(tramos ? provisionales.filter(z => tramos[z]) : []); m.ganado = ganado; m.credito = credito;
  /* Puntos de aventura de esta zona. Si hay que rehacerla al volver con la tribu, lo ya ganado en ella no se cobra dos veces.
     ganado y credito se guardan con el avance: recargar entre medio tampoco lo permite */
  const gana = n => { const u = Math.min(m.credito, n); m.credito -= u; m.ganado += n - u; m.puntos += n - u; };
  m.sinPlan = z => !!m.tramos && z > 0 && z < niveles.length && !m.tramos[z];
  /* Tres estados por zona: pendiente (sinPlan), provisional (en la lista, que se guarda con el avance) y confirmada por el servidor, que siempre manda */
  m.esProvisional = z => prov.has(z);
  m.fija = (z, n, temporal = false) => { n = Number(n); const L = niveles[z]; if (!m.tramos || !L || !z || !tramosValidos(n, L.totems.length)) return false;
    if (m.tramos[z]) { if (!prov.has(z) || temporal) return false; prov.delete(z); ve('confirma', { z }); if (m.tramos[z] === n) return true; } else if (temporal) prov.add(z);
    m.tramos[z] = n; niveles[z] = crearNivel(L.i, L.totems.length, L.totems[0].k, semilla, n); if (m.pideZona === z) m.pideZona = 0; ve('plan', { z, n }); if (m.zona === z) { const g = m.ganado, V = { vida: yo.vida, ener: yo.ener }; m.irA(z); m.ganado = g; m.credito = g; Object.assign(yo, V); } return true; };
  const propia = m.propuesta = z => { const n = (m.propone && m.propone(z)) || m.tramos[0]; return Math.max(1, Math.min(topeTramos(niveles[z].totems.length), Math.round(n) || 1)); };
  m.irA = (z, h = m.hechos) => { yo.liana = null; yo.vuelo = false; m.cuerda = { a: 0, w: 0 }; m.viga = { a: TRONCO.maximo, w: 0, s: TRONCO.rocaMin, sobre: new Map(), meta: null }; m.izada = { h: POLEA.recorrido / 2, v: 0, s: 0, solas: 0, pesa: [0, 0], encima: new Set(), meta: null }; if (m.sinPlan(z)) m.fija(z, propia(z), m.enTribu); m.ganado = 0; m.credito = 0; m.zona = Math.max(0, Math.min(niveles.length - 1, z)); m.hechos = h; m.malos = []; m.salidos = 0; m.jefe = null; m.tiros = []; m.balas = []; m.venceT = 0; m.puertaT = {}; m.lluviaFrutas = []; m.puesto = []; m.merc = null; m.cansZ = 0; yo.brio = 0; m.obra = { mask: 0, lleva: -1, pago: false, t: 0, hecho: false }; m.taller = { reg: Array.from({ length: MADERAS }, () => [0, 0]), lleva: -1, hecho: 0, aporto: false, filo: 0, tomo: false, premio: false, pide: 0, acta: '' }; m.feriaP = false; m.aldea = { mask: 0, lleva: -1, hecho: false, aporto: false, carga: 0, listo: [0, 0, 0] }; m.frutas = m.nivel.frutas.map(f => ({ ...f }));
    Object.assign(yo, { x: m.nivel.inicio.x, y: 0, vx: 0, vy: 0, suelo: true, dir: 1, inv: 1.5, atras: 0, burbuja: 0, cansado: 0, seguro: { x: 1, y: 0 } }); yo.vida = Math.max(yo.vida, VIDA);
    /* quien vuelve a entrar aparece en su último tótem */
    const T = m.nivel.totems.filter(t => t.k < h).at(-1); if (T) { yo.x = T.x; yo.seguro = { x: T.x, y: 0 }; m.salidos = m.nivel.malos.filter(e => e.x < T.x + 3).length; } ve('zona', { z: m.zona }); };

  /* ── Suelo ── */
  const sueloEn = x => { for (const s of m.nivel.suelos) if (x >= s.x0 && x <= s.x1) return s.y; return -99; };
  m.sueloEn = sueloEn;
  function mover(o, dt, w) {   /* choca con escalones y aterriza en suelos y repisas */
    const x0 = o.x; o.x += o.vx * dt; const borde = o.x + Math.sign(o.vx) * w, alt = sueloEn(borde); if (o.vx && alt > o.y + 0.3) { o.x = x0; o.pared = true; if (o === yo && !o.suelo && alt - o.y < 1 && o.vy < 6) o.vy = Math.sqrt(2 * GRAV * (alt - o.y + 0.25)); /* se agarra del borde */ } else o.pared = false;
    const y0 = o.y, pisaba = o.suelo; o.vy = Math.max(-26, o.vy - GRAV * dt); o.y += o.vy * dt; o.suelo = false; let piso = Math.max(sueloEn(o.x - w * 0.6), sueloEn(o.x + w * 0.6)); if (piso > y0 + 0.31) piso = sueloEn(o.x);
    const Q = m.nivel.tronco; if (Q && Math.abs(o.x - Q.x) < TRONCO.largo + 1 && viga(o, x0, y0, pisaba, w)) return;
    const Po = m.nivel.polea; if (Po && Math.abs(Math.abs(o.x - Po.x) - POLEA.lejos) < POLEA.ancho && izar(o, y0, pisaba, w)) return;
    if (o.vy <= 0) { if (o.y <= piso && y0 >= piso - 0.31) { o.y = piso; o.vy = 0; o.suelo = true; o.sobre = null; }
      else if (!(o.bajaT > 0)) for (const p of m.nivel.repisas) { if (p.no || p.tronco || p.polea || p.hielo && hieloEn(p, m.t) === 2) continue; const [a, b] = repisaEn(p, m.t), py = repisaY(p, m.t); if (o.x > a - w * 0.6 && o.x < b + w * 0.6 && ((y0 >= py - (p.sube ? 0.12 : 0.05) && o.y <= py) || (p.sube && pisaba && o.sobre === p && Math.abs(y0 - py) < 0.4))) { o.y = py; o.vy = 0; o.suelo = true; o.sobre = p; break; } } }
  }

  /* ── La polea ── pisar sus plataformas y moverlas con el peso */
  let platos = null; const lasDos = () => platos && platos.de === m.nivel ? platos.p : (platos = { de: m.nivel, p: m.nivel.repisas.filter(p => p.polea) }).p;
  function izar(o, y0, pisaba, w) { if (o.vy > 0 || o.bajaT > 0) return false; const Q = m.nivel.polea, H = m.izada.h; for (const p of lasDos()) { if (o.x < p.x0 - w * 0.6 || o.x > p.x1 + w * 0.6) continue; const py = poleaY(Q, H, p.polea - 1);
      if (pisaba && o.sobre === p ? Math.abs(y0 - py) < 0.6 : (pisaba && py >= y0 && py - y0 <= POLEA.peldano) || (y0 >= py - 0.1 && o.y <= py + 0.02)) { o.y = py; o.vy = 0; o.suelo = true; o.sobre = p; return true; } } return false; }
  function pasoPolea(dt) { const Q = m.nivel.polea, B = m.izada; if (!Q) return; const D = lasDos(), C = POLEA, mitad = C.recorrido / 2, pesa = [0, 0], quienes = new Set(); let cerca = false;
    const mira = (s, x, y, vx, firme, sobre) => { const d = x - Q.x; if (Math.abs(d) < C.lejos + C.ancho && y > Q.y + 1) cerca = true; if (!firme) return; const k = d > 0 ? 1 : 0;
      if (sobre !== undefined ? sobre && sobre.polea === k + 1 : Math.abs(Math.abs(d) - C.lejos) < C.ancho / 2 + 0.2 && y > Q.y + C.piso / 2 && y < Q.y + C.recorrido + 1.4) { pesa[k] += C.persona; quienes.add(s); cerca = true; if (!B.encima.has(s)) ve('polea', { x, y: poleaY(Q, B.h, k) }); }
      /* la cesta se empuja al caminar contra ella, solo mientras está en la mesa */ const f = B.s - d, r = C.cestaR + 0.36; if (B.s < C.pasa && Math.abs(y - Q.mesa) < 0.7 && Math.abs(f) < r && vx * f > 0.1) { const n = d + Math.sign(f) * r; B.s += Math.max(-C.empuje * dt, Math.min(C.empuje * dt, n - B.s)); } };
    if (!yo.burbuja) mira('yo', yo.x, yo.y, yo.vx, yo.suelo, yo.sobre || null);
    for (const [s, o] of m.otros) { o.plato = 0; if (o.zona !== m.zona || o.burbuja) continue; mira(s, o.x, o.ty, o.vx, o.suelo); if (quienes.has(s)) o.plato = o.x > Q.x ? 2 : 1; }
    const yB = poleaY(Q, B.h, 1), ras = Math.abs(yB - Q.mesa) < 0.45; B.s = Math.max(-C.mesa + C.cestaR, B.s); if (B.s < C.pasa && !ras) B.s = Math.min(B.s, C.mesa - C.cestaR);   /* si la plataforma no está a ras, la cesta no se cae: espera en el borde */
    const enB = B.s >= C.pasa; if (enB && !B.vuelta) { if (B.s < C.lejos) { B.s = Math.min(C.lejos, B.s + C.empuje * dt); if (B.s >= C.lejos) ve('cesta', { x: Q.x + B.s, y: yB }); } pesa[1] += C.cesta; }
    B.encima = quienes; B.pesa = pesa; B.solas = cerca ? 0 : B.solas + dt; const neto = pesa[1] - pesa[0]; let meta = 0;
    if (B.solas > C.vuelve) {   /* nadie cerca: todo vuelve despacio a ras de la mesa, y la cesta a su centro */ const f = mitad - B.h; meta = Math.sign(f) * Math.min(C.despacio, Math.abs(f) * 3); B.vuelta = true; if (Math.abs(f) < 0.05 && Math.abs(B.s) > 0.01) B.s -= Math.sign(B.s) * Math.min(Math.abs(B.s), C.despacio * dt); }
    else { B.vuelta = false; if (Math.abs(neto) > C.igual) { const libre = neto > 0 ? C.recorrido - B.h : B.h; meta = Math.sign(neto) * Math.min(C.vel, Math.sqrt(2 * C.freno * Math.max(0, libre)) * 0.92); } }
    const cambio = meta - B.v, a = (Math.abs(meta) < Math.abs(B.v) ? C.freno * 2.2 : C.acel) * dt; B.v += Math.max(-a, Math.min(a, cambio)); const antes = B.h; B.h += B.v * dt;
    if (B.h <= 0 || B.h >= C.recorrido) { B.h = Math.max(0, Math.min(C.recorrido, B.h)); if (Math.abs(antes - B.h) > 1e-6) ve('posa', { x: Q.x + (B.h ? C.lejos : -C.lejos), y: Q.y + C.piso }); B.v = 0; }
    const M = B.meta; if (M && m.modo === 'sigue') { const v = C.corrige * dt, k = Math.min(1, dt * 5); M.h = Math.max(0, Math.min(C.recorrido, M.h + M.v * dt)); B.h += Math.max(-v, Math.min(v, (M.h - B.h) * k)); B.v += (M.v - B.v) * k; B.s += Math.max(-4 * dt, Math.min(4 * dt, (M.s - B.s) * k)); }
    /* mi propio contacto: los pies van con la plataforma y la cesta no se atraviesa */ if (yo.suelo && yo.sobre && yo.sobre.polea) yo.y = poleaY(Q, B.h, yo.sobre.polea - 1);
    const f = B.s - (yo.x - Q.x), r = C.cestaR + 0.3; if (B.s < C.pasa && Math.abs(f) < r && Math.abs(yo.y - Q.mesa) < 0.8) { yo.x += Math.max(-7 * dt, Math.min(7 * dt, Q.x + B.s - Math.sign(f || 1) * r - yo.x)); if (yo.vx * f > 0) yo.vx = Math.sign(yo.vx) * Math.min(Math.abs(yo.vx), C.empuje); } }
  /* ── El tronco ── pisarlo, rodear su cara baja y moverlo. Solo toca al personaje cuando está junto a él; el resto de las colisiones no cambia */
  let pieza = null; const laViga = () => pieza && pieza.de === m.nivel ? pieza.p : (pieza = { de: m.nivel, p: m.nivel.repisas.find(p => p.tronco) }).p;
  function viga(o, x0, y0, pisaba, w) { const Q = m.nivel.tronco, B = m.viga, L = TRONCO.largo * Math.cos(B.a), d = o.x - Q.x, T = laViga(), dentro = Math.abs(d) < L + w * 0.3, encima = pisaba && o.sobre === T;
    if (!dentro) return false; const py = troncoY(Q, B.a, o.x);
    if (o.vy <= 0 && !(o.bajaT > 0)) { const sube = pisaba && !encima && Math.abs(x0 - Q.x) > L - 0.9 && py - y0 <= TRONCO.peldano && py >= y0 - 0.05;   /* desde la mesa se sube andando por la punta baja */
      if (encima ? Math.abs(y0 - py) < 0.5 : sube || (y0 >= py - 0.1 && o.y <= py + 0.02)) { o.y = py; o.vy = 0; o.suelo = true; o.sobre = T; return true; } }
    /* por debajo: si no cabe de pie, no se atraviesa. Desde fuera es un tope; desde dentro empuja con suavidad hacia el centro, donde sí cabe */
    const techo = py - TRONCO.grosor * 2 - y0; if (pisaba && y0 > Q.mesa - 0.1 && y0 < py && techo < 1.05) { if (Math.abs(x0 - Q.x) >= Math.abs(d)) { o.x = x0; if (o.vx) o.vx = 0; } else { o.x = x0 - Math.sign(d) * 0.03; o.vx = 0; } o.pared = true; }
    return false; }
  m.velViga = x => { const Q = m.nivel.tronco, d = x - Q.x; return m.viga.w * d / Math.cos(m.viga.a) ** 2; };
  function pasoViga(dt) { const Q = m.nivel.tronco, B = m.viga; if (!Q) return; const T = laViga(), P = []; if (yo.suelo && yo.sobre === T && !yo.burbuja) P.push(['yo', yo.x, yo.vx]);
    /* Un compañero llega con retraso: su altura es la del tronco de hace un momento. Por eso no se compara con la inclinación de ahora: si pisa firme, por encima de la mesa y a lo ancho del tronco, está sobre él, pesa y se dibuja apoyado en la madera */
    const alto = TRONCO.largo * Math.sin(TRONCO.maximo) + TRONCO.grosor + 0.5; for (const [s, o] of m.otros) { const d = o.x - Q.x, cima = Q.cima.y - 0.3; o.viga = false; if (o.zona !== m.zona || !o.suelo || o.burbuja || Math.abs(d) >= TRONCO.largo * Math.cos(B.a) + 0.2 || o.ty < Q.mesa + TRONCO.pega || o.ty > Math.min(cima, Q.py + alto)) continue; o.viga = true; P.push([s, o.x, o.vx]); }
    let t = TRONCO.roca * B.s, I = TRONCO.inercia + TRONCO.roca * B.s * B.s; const ahora = new Map();
    for (const [s, x, vx] of P) { const d = Math.max(-TRONCO.largo, Math.min(TRONCO.largo, (x - Q.x) / Math.cos(B.a))); t += TRONCO.persona * d; I += TRONCO.persona * d * d; ahora.set(s, d); if (!B.sobre.has(s)) { B.w -= TRONCO.golpe * d / 3; if (Math.abs(d) > 1.5) ve('viga', { x, y: troncoY(Q, B.a, x) }); }
      /* la roca: se empuja al caminar contra ella */ const f = B.s - d, r = TRONCO.rocaR + 0.36; if (Math.abs(f) < r && vx * f > 0.1) { const n = d + Math.sign(f) * r, paso = Math.max(-TRONCO.empuje * dt, Math.min(TRONCO.empuje * dt, n - B.s)); B.s = Math.max(TRONCO.rocaMin, Math.min(TRONCO.rocaMax, B.s + paso)); B.rueda = true; } }
    B.sobre = ahora; B.w += (-TRONCO.acel * t / I * Math.cos(B.a) - TRONCO.freno * B.w) * dt; B.w = Math.max(-TRONCO.tope, Math.min(TRONCO.tope, B.w)); B.a += B.w * dt;
    if (Math.abs(B.a) >= TRONCO.maximo) { const v = Math.abs(B.w); B.a = Math.sign(B.a) * TRONCO.maximo; if (B.w * B.a > 0) { if (v > 0.35) ve('toca', { x: Q.x - Math.sign(B.a) * TRONCO.largo * 0.9, y: Q.mesa }); B.w = v > 0.5 ? -B.w * 0.18 : 0; } }
    const M = B.meta; if (M && m.modo === 'sigue') { const k = Math.min(1, dt * 5), v = TRONCO.corrige * dt; M.a = Math.max(-TRONCO.maximo, Math.min(TRONCO.maximo, M.a + M.w * dt)); /* sin tirones: la corrección nunca va más rápido que el propio tronco */ B.a += Math.max(-v, Math.min(v, (M.a - B.a) * k)); B.w += (M.w - B.w) * k; B.s += (M.s - B.s) * Math.min(1, dt * (ahora.has('yo') && Math.abs(M.s - B.s) < 0.6 ? 1.2 : 5)); }
    /* mi propio contacto con la roca: no se atraviesa */ if (ahora.has('yo')) { const d = ahora.get('yo'), f = B.s - d, r = TRONCO.rocaR + 0.3; if (Math.abs(f) < r && yo.y < troncoY(Q, B.a, yo.x) + TRONCO.rocaR) { const fx = Q.x + (B.s - Math.sign(f || 1) * r) * Math.cos(B.a) - yo.x; yo.x += Math.max(-7 * dt, Math.min(7 * dt, fx)); if (yo.vx * f > 0) yo.vx = Math.sign(yo.vx) * Math.min(Math.abs(yo.vx), TRONCO.empuje); } yo.y = troncoY(Q, B.a, yo.x);
      /* la roca ya no avanza y se sigue empujando: pasa por encima con un saltito */ const fin = (B.s >= TRONCO.rocaMax - 0.01 && f > 0) || (B.s <= TRONCO.rocaMin + 0.01 && f < 0); yo.topeT = fin && Math.abs(f) < r + 0.12 && Math.sign(f) === yo.empuja ? (yo.topeT || 0) + dt : 0; if (yo.topeT > 0.22) { yo.topeT = 0; yo.vy = 9.5; yo.y += 0.03; yo.suelo = false; yo.sobre = null; yo.lanzado = true; yo.coyote = 0; ve('salto', { x: yo.x, y: yo.y }); } } }

  /* ── Daño propio ── */
  m.herir = (n = 1, dx = 0) => { if (yo.inv > 0 || yo.cansado || yo.lee || yo.burbuja || m.final || m.venceT) return false; zafa(); yo.vida -= n; yo.inv = 1.4; yo.vy = 7; { /* el golpe nunca te lanza a un hueco: si detrás no hay suelo, el empujón se anula, y siempre recuperas el doble salto */ const cae = d => d && [0.8, 1.6, 2.4].some(k => sueloEn(yo.x + d * k) < -50); if (cae(dx)) dx = 0; yo.doble = false; } yo.vx = dx * 6; yo.golpeT = 0.22; yo.carga = 0; ve('dolor', { x: yo.x, y: yo.y + 0.8 });
    if (yo.vida <= 0) { yo.vida = 0; yo.cansado = DESCANSO; m.cansancios++; m.cansZ++; ve('cansado', { x: yo.x, y: yo.y }); } return true; };
  function caer() { ve('caer', { x: yo.x, y: yo.y }); yo.x = yo.seguro.x; yo.y = yo.seguro.y; yo.vx = yo.vy = 0; yo.suelo = true; yo.inv = 0; m.herir(1); yo.vy = 0; yo.inv = 2; if (Math.abs(yo.seguro.x - cae.x) < 3) cae.n++; else cae = { x: yo.seguro.x, n: 1 }; if (cae.n >= 3 && !yo.cansado) cruza(); }
  /* Tres caídas en el mismo hueco: una burbuja lo cruza, sin pasar por encima de un tótem, una puerta o el jefe */
  let cae = { x: -99, n: 0 };
  function cruza() { const L = m.nivel, T = L.totems.find(t => t.k >= m.hechos), P = L.totems.find(t => t.puerta > yo.x && !m.puerta(t).abierta), tope = Math.min(T ? T.x - 1 : 1e9, P ? P.puerta - 1 : 1e9, L.arena.x0 - 1); let x = yo.x, hueco = false; for (; x < tope; x += 0.25) { const s = sueloEn(x); if (s < -50) hueco = true; else if (hueco && sueloEn(x + 0.8) === s && sueloEn(x + 1.4) === s) { m.burbuja(x + 0.8, s + 0.1, true); cae = { x: -99, n: 0 }; return; } } }

  /* ── La liana ── devuelve true mientras cuelga: entonces el péndulo mueve el cuerpo y no la gravedad */
  function suelta(salto) { const q = yo.liana; if (!q) return; const r = q.r, v = q.w * r, sube = q.a * q.w > 0, bien = salto && sube && Math.abs(q.a) >= LIANA.justo[0] && Math.abs(q.a) <= LIANA.justo[1] && Math.abs(v) > 3, k = bien ? LIANA.premio : salto ? LIANA.impulso : 1;
    yo.vx = v * Math.cos(q.a) * k; yo.vy = v * Math.sin(q.a) * k + (salto ? LIANA.sube : 0); if (salto) yo.vy = Math.max(yo.vy, LIANA.sube); yo.liana = null; yo.sueltaT = LIANA.espera; yo.vuelo = true; yo.lanzado = true; yo.doble = false; yo.coyote = 0; yo.buffer = 0; if (salto) { yo.giro = bien ? 0.45 : 0; ve('suelta', { x: yo.x, y: yo.y, bien }); } }
  m.suelta = suelta;
  /* Salidas que no decide el jugador (daño, rescate, cansancio, pregunta, Consejo, final, inactividad): cae recto y no se vuelve a agarrar hasta pisar suelo */
  function zafa() { if (!yo.liana) return; yo.liana = null; yo.vuelo = false; yo.giro = 0; yo.buffer = 0; yo.sueltaT = LIANA.espera; yo.sinLiana = true; yo.lanzado = true; yo.vx *= 0.3; yo.vy = Math.min(0, yo.vy); }
  m.zafa = zafa;
  function colgar(dt, e) { const P = m.nivel.liana, C = m.cuerda; if (!P) return false; if (yo.sueltaT > 0) yo.sueltaT -= dt; if (yo.suelo) yo.sinLiana = false; const q = yo.liana;
    if (!q) { /* la cuerda libre sigue su vaivén y se calma sola */ C.w += (-(LIANA.g / LIANA.largo) * Math.sin(C.a) - C.w * 0.9) * dt; C.a += C.w * dt;
      if (yo.suelo || yo.sinLiana || yo.sueltaT > 0 || yo.golpeT > 0 || e.abajo || Math.abs(yo.x - P.x) > LIANA.largo + 1) return false; const dx = yo.x - P.x, dy = P.py - (yo.y + LIANA.mano), sx = Math.sin(C.a), cy = Math.cos(C.a), u = dx * sx + dy * cy, lejos = Math.abs(dx * cy - dy * sx); if (u < LIANA.largo * LIANA.desde || u > LIANA.largo + LIANA.agarre || lejos > LIANA.agarre) return false;
      const a = Math.atan2(dx, dy), r = Math.hypot(dx, dy); let v = yo.vx * Math.cos(a) + yo.vy * Math.sin(a) * 0.5; const s = Math.sign(e.x || yo.vx || yo.dir) || 1; if (Math.abs(v) < LIANA.inicio) v = s * LIANA.inicio; v = Math.max(-9, Math.min(9, v));
      yo.liana = { a, w: v / r, r, t: 0 }; yo.vuelo = false; yo.giro = 0; yo.buffer = 0; yo.saltaba = true; ve('agarra', { x: P.x + Math.sin(a) * r, y: P.py - Math.cos(a) * r }); return true; }
    q.t += dt; q.quieto = e.x || e.salta || e.ataca || e.abajo ? 0 : (q.quieto || 0) + dt; if (q.quieto > LIANA.olvido && Math.abs(q.a) < 0.3) { zafa(); yo.vx = 0; return true; } /* sin tocar nada: cae sobre la isla, al pasar por el centro */ if (e.abajo) { suelta(false); return true; } if (e.salta && !yo.saltaba) { suelta(true); return true; }
    q.r += (LIANA.largo - 0.2 - q.r) * Math.min(1, dt * 6); const x = e.x || 0, favor = x * q.w >= 0; q.w += (-(LIANA.g / q.r) * Math.sin(q.a) + x * (favor ? LIANA.empuja : LIANA.frena) * Math.cos(q.a) / q.r - LIANA.roce * q.w) * dt; q.a += q.w * dt; if (Math.abs(q.a) > LIANA.maximo) { q.a = Math.sign(q.a) * LIANA.maximo; q.w *= q.a * q.w > 0 ? 0.0 : 1; }
    C.a = q.a; C.w = q.w; const nx = P.x + Math.sin(q.a) * q.r, ny = P.py - Math.cos(q.a) * q.r - LIANA.mano, k = Math.min(1, q.t / 0.12); /* al agarrarse el cuerpo se acomoda en una décima de segundo */ yo.x += (nx - yo.x) * (k < 1 ? 0.45 : 1); yo.y += (ny - yo.y) * (k < 1 ? 0.45 : 1); yo.vx = q.w * q.r * Math.cos(q.a); yo.vy = q.w * q.r * Math.sin(q.a); yo.suelo = false; yo.sobre = null; yo.coyote = 0; yo.lanzado = true; if (Math.abs(q.w) > 0.6) yo.dir = q.w > 0 ? 1 : -1; return true; }

  /* ── Tótems: uno por pregunta. La puerta espera a la tribu, con un máximo ── */
  m.toca = () => { if (yo.lee || yo.cansado || yo.burbuja || !yo.suelo || m.final || m.venceT) return null; return m.nivel.totems.find(t => t.k >= m.hechos && yo.x >= t.x - 0.9) || null; };
  m.listo = (T, ok, racha) => { yo.lee = false; m.hechos = Math.max(m.hechos, T.k + 1); yo.inv = 2; if (ok) { const tope = yo.arma >= 4; yo.arma = Math.min(4, yo.arma + 1); /* de menor a mayor: acertar nunca da un arma peor */ yo.fuerza = Math.min(3, racha); yo.vida = Math.min(VIDA, yo.vida + (tope ? VIDA : 2)); energia(tope ? ENERGIA : 6); m.puntos += 15 + Math.min(3, racha) * 2; ve('premio', { x: yo.x, y: yo.y, arma: yo.arma }); } else { yo.arma = 0; yo.fuerza = 1; ve('sinpremio', { x: yo.x, y: yo.y }); } };
  m.puerta = T => { if (m.hechos <= T.k) return { abierta: false }; const faltan = gente().filter(o => o.hechos === T.k); if (!faltan.length) return { abierta: true }; const q = (m.puertaT[T.k] = m.puertaT[T.k] || { t: ESPERA_TOTEM, f: 0 }); return { abierta: q.t <= 0, faltan, queda: q.t }; };
  const cierra = () => m.nivel.totems.find(T => !m.puerta(T).abierta) || null;

  /* ── Lanzar ── */
  m.lanzar = (de, a) => { const A = ARMAS[a.arma] || ARMAS[0], arriba = a.up ? 1 : 0, g = a.carga ? 1.6 : 1;
    for (const ab of A.abanico || [0]) m.tiros.push({ id: m.idTiro++, de, mio: de === 'yo', A, arma: a.arma, x: a.x, y: a.y, vx: arriba ? a.dir * A.v * 0.28 : a.dir * A.v, vy: (arriba ? A.v * 0.95 : A.sube) + ab, dir: a.dir, t: 0, r: A.r * g, carga: a.carga, dano: +(A.dano * FUERZA[a.fuerza] * (a.carga ? 2.3 : 1)).toFixed(1), fuerza: a.fuerza, ya: new Set() }); ve('tira', { x: a.x, y: a.y, dir: a.dir, arma: a.arma, carga: a.carga, de }); };
  function atacar(up, carga) { if (yo.esp && yo.ener < ARMAS[yo.esp].gasta) { yo.esp = 0; ve('sinener', {}); } if (yo.esp) { yo.ener -= ARMAS[yo.esp].gasta; carga = false; } const a = { arma: yo.mano, fuerza: yo.esp ? 1 : yo.fuerza, x: +(yo.x + yo.dir * 0.5).toFixed(2), y: +(yo.y + 1).toFixed(2), dir: yo.dir, up: up ? 1 : 0, carga: carga ? 1 : 0 }; yo.espera = ARMAS[a.arma].cad * (carga ? 1.5 : 1); yo.atq = 0.24; m.lanzar('yo', a); hago('t', { a }); }

  /* ── Golpes a enemigos: los detecta quien lanzó; los aplica quien manda ── */
  const cajaJefe = j => { const J = JEFES[m.nivel.i], g = j.g || 1; return j.acc === 'embiste' && j.t > DUDA ? { w: J.w, h: Math.min(J.h, 2.6), y: j.y } : { w: J.w * g, h: J.h * g, y: j.y - (J.flota ? J.h * (g - 1) / 2 : 0) }; };
  m.cajaJefe = cajaJefe;
  const golpear = (id, dano0, x, y, arma = 0) => { const fuerte = id === 'j' && arma === m.debil(), dano = Math.min(9, +(dano0 * Math.max(yo.brio > 0 ? BRIO_X : 1, m.taller.filo > 0 && id !== 'j' ? FILO_X : 1) * (fuerte ? DEBIL_X : 1)).toFixed(1)); m.golpes++; ve('golpe', { x, y, dano, jefe: id === 'j', arma, fuerte }); if (m.modo === 'sigue') hago('g', { id, dano, arma }); else m.aplicarGolpe(id, dano, 'yo', arma); };
  m.aplicarGolpe = (id, dano, quien, arma = 0) => { const A = ARMAS[arma] || ARMAS[0];
    if (id === 'j') { const j = m.jefe; if (!j || j.acc === 'entra' || j.acc === 'cae' || !(j.hp > 0)) return; if (j.hp / j.max < 1 - (j.vt ?? 99) / RITMO) dano *= arma && arma === m.debil() ? 0.8 : 0.25; if (arma && arma === m.debil() && !(j.aguanta > m.t) && ['quieto', 'anda', 'lanza', 'lluvia'].includes(j.acc)) { j.aguanta = m.t + 5; j.acc = 'choca'; j.t = 0; j.s++; j.ya = 0; }   /* el arma que le duele lo marea, como mucho cada 5 s */ if (A.quema) j.quema = { n: 0, t: 0.6 };   /* coraza: con armas fuertes o tribu grande la pelea dura lo justo para vivir el concepto */ j.hp = Math.max(0, +(j.hp - dano).toFixed(1)); j.toque = 0.12; if (!j.hp) { j.acc = 'cae'; j.t = 0; m.balas = []; dice('vence', {}); } return; }
    const e = m.malos.find(q => q.id === id); if (!e) return; if (A.enfria) e.lento = A.enfria; if (A.quema) e.quema = { n: 0, t: 0.6, quien }; e.hp -= dano; e.toque = 0.15; if (e.hp <= 0) { m.malos = m.malos.filter(q => q !== e); dice('cae', { id, tipo: e.tipo, x: e.x, y: e.y, quien, niv: e.n || 0 });   /* nunca «n»: es el número de orden del aviso */ m.caeMalo(e, quien); } };
  m.caeMalo = (e, quien) => { ve('derrota', { x: e.x, y: e.y, tipo: e.tipo, mio: quien === 'yo' }); if (e.tipo === 'ladron' && !e.n) { m.lluviaFrutas.push({ x: +e.x.toFixed(2), y: e.y + 1, vy: 6, t: (e.id || 0) % 5 }); ve('mercado', { que: 'rescata', x: e.x, y: e.y + 1 }); } if (quien === 'yo') { gana(TIPOS_E[e.tipo].puntos); m.vencidos++; } };
  /* El escudo solo para lo que llega de frente. El lanzamiento fuerte lo rompe */
  const tapa = (e, q) => e.tipo === 'barrera' && e.acc !== 'abre' && !q.carga && !q.A.abanico && q.vx * e.dir < 0;
  const contra = (x, y, r) => { for (const e of m.malos) { const E = cajaE(e); if (Math.abs(e.x - x) < E.w + r && y > e.y - r && y < e.y + E.h + r) return e.id; } const j = m.jefe; if (j && j.hp > 0 && j.acc !== 'entra') { const c = cajaJefe(j); if (Math.abs(j.x - x) < c.w + r * 0.6 && y > c.y - r && y < c.y + c.h + r * 0.5) return 'j'; } return null; };

  /* ── Enemigos (solo quien manda) ── */
  const blancos = () => [...(yo.lee || yo.cansado ? [] : [yo]), ...corren().filter(o => !o.cansado)], cerca = x => blancos().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || null;
  function bala(tipo, x, y, vx, vy, g = 16) { const b = { tipo, x: +x.toFixed(2), y: +y.toFixed(2), vx: +vx.toFixed(1), vy: +vy.toFixed(1), g }; m.ponerBala(b); dice('bala', b); }
  m.ponerBala = b => { m.balas.push({ ...b, id: m.idTiro++, t: 0 }); ve('bala', { x: b.x, y: b.y, tipo: b.tipo }); };
  /* Comportamiento del enemigo propio de cada zona. e.viva: segundos desde que alguien lo tiene cerca. e.n y e.acc viajan por la red */
  const QUIETOS = new Set(['acaparador', 'barrera', 'globo', 'freno']);
  const PROPIO = {
    /* Escasez: huye con la fruta; acorralado tiembla. Si pasan 9 s se la come y entonces persigue */
    ladron(e, b, d, v, dt) { if (e.n) { e.acc = ''; e.dir = Math.abs(d) > 4 || !e.vx ? Math.sign(d) || e.dir : e.dir; e.vx = e.dir * v * 0.85; return; } if (e.viva > COME) { e.n = 1; e.acc = ''; return; }
      const huye = -Math.sign(d) || 1, sig = e.x + huye * 0.9, corral = sueloEn(sig) < e.y - 1.7 || sueloEn(sig) > e.y + 1.7 || sig > paredM - 0.6 || sig < 0.5; e.dir = huye; if (Math.abs(d) > 9) { e.vx = 0; e.acc = ''; } else if (corral) { e.vx = 0; e.acc = 'corral'; e.dir = -huye; } else { e.vx = huye * v; e.acc = ''; } },
    /* Monopolio: avanza tapado y solo cambia de lado al empezar cada vuelta; luego baja el escudo y cobra */
    barrera(e, b, d, v) { const c = e.t % 3.6; if (c < 2.3) { if (e.acc === 'abre' || !e.ini) { e.ini = 1; e.dir = Math.sign(d) || e.dir; } e.acc = ''; e.ya = false; e.vx = d * e.dir > 1.6 ? e.dir * v : 0; } else { e.acc = 'abre'; e.vx = 0; if (!e.ya && c > 2.75) { e.ya = true; bala('moneda', e.x + e.dir * 0.6, e.y + 1.2, Math.max(-9, Math.min(9, d / 0.8)), 6); } } },
    /* Inflación: cada 2,6 s sube un nivel, con más cuerpo y más vida */
    globo(e, b, d, v, dt) { const n = Math.min(3, Math.max(e.n || 0, Math.floor((e.viva || 0) / CRECE))); if (n > (e.n || 0)) { e.n = n; e.hp += 1; } e.dir = Math.sign(d) || e.dir; e.vx = Math.abs(d) > 0.4 ? e.dir * v * (1 - 0.16 * (e.n || 0)) : 0; },
    /* Recesión: toma aire (aviso) y sopla frío hacia delante */
    freno(e, b, d, v) { const c = e.t % 3.6; if (c < 1.9) { e.acc = ''; e.dir = Math.sign(d) || e.dir; e.vx = Math.abs(d) > 2 ? e.dir * v : 0; } else { e.vx = 0; e.acc = c < 2.6 ? 'aire' : 'sopla'; } },
    /* Deuda: salta hacia el jugador; cada 4,5 s sin vencerla nace un interesito, dos como máximo */
    interes(e, b, d, v, dt) { salta(e, d, v); e.hijos = e.hijos || 0; e.acc = e.hijos < 2 && e.viva > MORA * (e.hijos + 1) - 0.8 ? 'aire' : ''; if (e.hijos < 2 && e.viva > MORA * (e.hijos + 1)) { const id = 1000 + e.id * 4 + e.hijos++; if (!m.malos.some(q => q.id === id)) nacen.push({ id, tipo: 'mora', x: e.x, y: e.y + 0.2, vx: 0, vy: 9, dir: e.dir, hp: 1, t: 0, y0: e.y, x0: e.x, suelo: false, acc: '' }); } },
    mora(e, b, d, v) { salta(e, d, v); } };
  const salta = (e, d, v) => { if (e.t % 1.15 < 0.45) { e.vx = 0; e.sal = false; if (Math.abs(d) > 0.6) e.dir = Math.sign(d); } else if (!e.sal) { e.sal = true; e.vy = 9.5; e.vx = e.dir * v; } else if (e.suelo) e.vx = 0; };
  /* Brasa: tres quemaduras, cada una más fuerte. La lleva quien manda */
  const arde = (o, id, dt) => { const q = o.quema; if (!q) return; q.t -= dt; if (q.t > 0) return; q.t = 0.6; q.n++; if (q.n >= 3) o.quema = null; m.aplicarGolpe(id, q.n * 0.5, q.quien); };
  let paredM = 999; const nacen = [];
  function pasoMalos(dt) {
    const L = m.nivel, frente = Math.max(yo.lee ? -99 : yo.x, ...corren().map(o => o.x), -50);
    const tope = TOPE_E[Math.min(4, cuantos()) - 1], cercaDe = () => m.malos.filter(e => e.x > frente - 14 && e.x < frente + 17).length;
    while (m.salidos < L.malos.length && L.malos[m.salidos].x < frente + 15) { const q = L.malos[m.salidos], E = TIPOS_E[q.tipo]; if (q.mas >= cuantos()) { m.salidos++; continue; }
      if (cercaDe() >= tope) break;   /* espera su turno: entra cuando caiga otro */ m.salidos++;
      let x = q.x, y = q.y; if (x < frente + 11) { /* le tocó esperar: entra por delante, fuera de la vista, si ahí hay suelo y no pasa la puerta */ const T = cierra(), fin = (T ? T.x - 5 : L.arena.x0) - 1; x = 0; for (let p = frente + 12.5; p < Math.min(fin, frente + 16); p += 0.5) { const s = sueloEn(p); if (s > -50 && sueloEn(p - 1) === s && sueloEn(p + 1) === s) { x = p; y = s + (E.vuela ? 3.6 : 0); break; } } if (!x) continue; }
      m.malos.push({ id: q.id, tipo: q.tipo, x, y, vx: 0, vy: 0, dir: -1, hp: Math.round(E.hp * (1 + (cuantos() - 1) * VIDA_AMIGO)), t: q.id * 0.7 % 2, y0: y, x0: x, suelo: true, acc: '' }); }
    for (const e of [...m.malos]) arde(e, e.id, dt);
    const dt0 = dt, cerrada = cierra(), pared = paredM = cerrada ? cerrada.puerta : L.arena.x0;
    for (const e of m.malos) { if (e.lento > 0) e.lento -= dt0; const dt = e.lento > 0 ? dt0 * 0.35 : dt0; const E = TIPOS_E[e.tipo], b = cerca(e.x), v = E.v * dif; e.t += dt; if (e.toque > 0) e.toque -= dt; const d = b ? b.x - e.x : 0;
      if (E.vuela) { const baja = e.t % 4.4 > 3 && b && Math.abs(d) < 7; if (!baja) e.meta = null; else if (e.meta == null) e.meta = b.y + 0.5; if (Math.abs(d) > 2.5) e.dir = Math.sign(d) || -1; e.x += e.dir * v * (baja ? 1.7 : 1) * dt; const ym = baja ? e.meta : e.y0 + Math.sin(e.t * 2.4) * 0.6; e.y += (ym - e.y) * Math.min(1, dt * (baja ? 3.2 : 2.2)); }
      else { if (b && Math.abs(d) < 11) e.viva = (e.viva || 0) + dt; if (b && Math.abs(d) < 13 && e.suelo) { if (e.tipo === 'acaparador') { e.dir = Math.sign(d) || e.dir; const c = e.t % 2.8; if (c < 0.55) { e.vx = 0; e.acc = 'lanza'; if (!e.ya && c > 0.32) { e.ya = true; const T = 0.85; bala('saco', e.x + e.dir * 0.5, e.y + 1.5, Math.max(-9, Math.min(9, d / T)), 6.6); } } else { e.ya = false; e.acc = ''; e.vx = Math.abs(d) > 4 ? e.dir * v : 0; } }
            else if (PROPIO[e.tipo]) PROPIO[e.tipo](e, b, d, v, dt);
            else if (e.tipo === 'preciosaurio') { if (Math.abs(d) > 5 || !e.vx) e.dir = Math.sign(d) || e.dir; e.vx = e.dir * v; } else { if (!e.vx) e.dir = Math.sign(d) || -1; e.vx = e.dir * v; } }
        /* no se tiran a los huecos ni cruzan la puerta */
        const sig = e.x + Math.sign(e.vx) * 0.7; if (e.vx && (sueloEn(sig) < e.y - 1.7 || sig > pared - 0.4 || sig < 0)) { e.dir = -e.dir; e.vx = QUIETOS.has(e.tipo) ? 0 : e.dir * v; if (QUIETOS.has(e.tipo)) e.dir = -e.dir; } mover(e, dt, E.w * 0.7); if (e.pared && e.suelo) { if (e.tipo === 'preciosaurio' || e.tipo === 'interes' || e.tipo === 'mora' || e.tipo === 'ladron') e.vy = 11; else if (QUIETOS.has(e.tipo)) e.vx = 0; else { e.dir = -e.dir; e.vx = -e.vx; } } }
    }
    if (nacen.length) m.malos.push(...nacen.splice(0));
    m.malos = m.malos.filter(e => e.y > -8 && e.x > frente - 34 && e.x < frente + 30);
  }

  /* ── Jefe (solo quien manda decide; los demás avanzan el reloj de la acción) ── */
  const dentro = x => x > m.nivel.arena.x0 + 0.6;
  function pasoJefe(dt) {
    const a = m.nivel.arena, J = JEFES[m.nivel.i]; let j = m.jefe;
    if (!j) { const L = blancos(), hay = L.filter(o => dentro(o.x)).length; if (!hay) { m.jefeT = 0; return; } m.jefeT = (m.jefeT || 0) + dt; if (hay < L.length && m.jefeT < ESPERA_JEFE) return;
      const max = Math.round(J.hp * (1 + (cuantos() - 1) * 0.62) * (0.7 + 0.3 * dif)); m.jefe = j = { hp: max, max, x: a.x1 - 5, y: J.flota ? 1.4 : 0, dir: -1, acc: 'entra', t: 0, n: 0, s: 0, g: 1, vy: 0, vt: 0 }; m.malos = []; dice('jefe', {}); ve('jefe', { i: m.nivel.i }); return; }
    j.t += dt; if (j.acc !== 'entra' && j.vt !== undefined) j.vt += dt; if (j.toque > 0) j.toque -= dt; const rabia = 1 + 0.35 * (1 - j.hp / j.max), b = cerca(j.x), cambia = acc => { j.acc = acc; j.t = 0; j.s++; j.ya = 0; }, lim = () => { const w = J.w; if (j.x < a.x0 + w) { j.x = a.x0 + w; return true; } if (j.x > a.x1 - w) { j.x = a.x1 - w; return true; } return false; };
    arde(j, 'j', dt); if (j.acc === 'cae') return;
    if (j.acc === 'entra') { if (j.t > 2.2) cambia('quieto'); return; }
    if (j.acc === 'quieto') { if (b) j.dir = Math.sign(b.x - j.x) || j.dir; if (j.t > 0.9 / dif / rabia && b) cambia(J.hace[j.n++ % J.hace.length]); return; }
    if (j.acc === 'anda') { if (b) j.dir = Math.sign(b.x - j.x) || j.dir; j.x += j.dir * J.v * dif * rabia * dt; if (J.flota) j.y = 1.4 + Math.sin(j.t * 3) * 0.9; lim(); if (j.t > 1.9) cambia('quieto'); return; }
    if (j.acc === 'embiste') { if (j.t < DUDA) return; j.x += j.dir * 13 * (0.85 + 0.15 * dif) * dt; if (lim() || j.t > DUDA + 1.8) cambia('choca'); return; }
    if (j.acc === 'choca') { if (j.t > 1.1) cambia('quieto'); return; }   /* mareado: momento para golpear */
    if (j.acc === 'salta') { if (j.t < DUDA * 0.8) { j.meta = b ? b.x : j.x; j.de = j.x; return; } const u = Math.min(1, (j.t - DUDA * 0.8) / 0.85), me = Math.max(a.x0 + J.w, Math.min(a.x1 - J.w, j.meta ?? j.x)); j.x = (j.de ?? j.x) + (me - (j.de ?? j.x)) * u; j.y = 4 * u * (1 - u) * 4.6; if (u >= 1) { j.y = 0; cambia('onda'); } return; }
    if (j.acc === 'onda') { if (j.t > 1.3) cambia('quieto'); return; }
    if (j.acc === 'lanza') { const n = 3 + (j.hp < j.max / 2 ? 1 : 0); if (j.ya < n && j.t > 0.6 + j.ya * 0.3) { const d = b ? b.x - j.x : j.dir * 6, y = j.y + J.h * 0.7; if (J.flota) { for (let k = 0; k < 4; k++) { const q = Math.PI * (0.12 + 0.76 * (k + (j.ya % 2) * 0.5) / 4) + Math.PI; bala(J.bala, j.x, y, Math.cos(q) * 7, Math.sin(q) * -3, 9); } j.ya += 1.5; } else { bala(J.bala, j.x + j.dir * J.w * 0.8, y, Math.max(-12, Math.min(12, d / 0.95 + (j.ya - 1) * 2.4)), 5.4); j.ya++; } } if (j.t > 0.9 + n * 0.3) cambia('quieto'); return; }
    if (j.acc === 'crece') { j.g = 1 + 0.75 * Math.min(1, Math.max(0, j.t - 0.5) / 0.9) * (j.t > 3.1 ? Math.max(0, 1 - (j.t - 3.1) / 0.5) : 1); if (b && j.t > 1.4 && j.t < 3.1) { j.x += Math.sign(b.x - j.x) * 3 * rabia * dt; j.y += (Math.max(0.4, Math.min(3.4, b.y - 0.4)) - j.y) * dt * 1.2; lim(); } if (j.t > 3.7) { j.g = 1; cambia('quieto'); } return; }
    if (j.acc === 'lluvia') { if (j.t > DUDA + 1.6) cambia('quieto'); }
  }
  function peligroJefe() { const j = m.jefe; if (!j || !(j.hp > 0) || j.acc === 'entra') return; const c = cajaJefe(j);
    if (Math.abs(yo.x - j.x) < c.w * 0.82 + MEDIO && yo.y < c.y + c.h * 0.86 && yo.y + ALTO > c.y + 0.1) m.herir(1, Math.sign(yo.x - j.x) || 1);
    if (j.acc === 'onda' && Math.abs(Math.abs(yo.x - j.x) - j.t * 9.5) < 0.6 && yo.y < 0.75) m.herir(1, Math.sign(yo.x - j.x) || 1);
    if (j.acc === 'lluvia') for (const q of lluvia(j, m.nivel.arena)) { const u = (j.t - q.t) / 0.42; if (u > 0.45 && u < 1.05 && Math.abs(yo.x - q.x) < 0.95) { const y = 9 * (1 - u); if (yo.y + ALTO > y && yo.y < y + 1) m.herir(1, Math.sign(yo.x - q.x) || 1); } } }

  /* ── Burbuja: alcanza a la tribu cuando alguien queda muy atrás ── */
  m.burbuja = (x, y, cruza = false) => { yo.burbuja = 0.9; yo.bx = yo.x; yo.by = yo.y; yo.ax = x; yo.ay = y; yo.atras = 0; ve('burbuja', { x: yo.x, y: yo.y, cruza }); };
  /* En el tramo del puente la tribu puede separarse más: hay dos rutas y troncos por buscar */
  const correa = x => { const P = m.nivel.paso, W = m.nivel.taller, K = m.nivel.feria || m.nivel.aldea || m.nivel.banco; return (K && x > K.x0 - 2 && x < K.x1) || (P && x > P.x0 - 2 && x < P.otro + 1) || (W && x > W.x0 - 2 && x < W.x0 + 21) ? CORREA_PASO : CORREA; };
  /* ── El paso del monopolista ── */
  m.precio = () => (m.obra.hecho ? PEAJE_C : PEAJE);
  m.troncoDe = k => gente().find(o => o.lleva === k) || null;
  m.faltan = () => Math.max(0, (cuantos() === 1 ? 2 : 3) - cuenta(m.obra.mask));
  m.sumaObra = (mask, quien) => { const P = m.nivel.paso, O = m.obra, nuevo = mask & 7 & ~O.mask; if (!P || !nuevo) return; O.mask |= nuevo; if (O.lleva >= 0 && O.mask >> O.lleva & 1) O.lleva = -1;
    if (!O.hecho && (O.mask === 7 || cuenta(O.mask) >= (cuantos() === 1 ? 2 : 3))) { O.mask = 7; O.hecho = true; ve('obra', { que: 'hecho', x: P.borde + 2, y: P.y + 3 }); if (yo.x < P.x1 + 20 && !m.vistos.has('puente')) { m.vistos.add('puente'); gana(5); for (let k = 0; k < 5; k++) m.lluviaFrutas.push({ x: P.borde - 3 - k * 2.4, y: P.y + 9, vy: 0, t: k }); } }
    else if (!O.hecho) ve('obra', { que: 'pone', quien, x: P.borde, y: P.y + 3, van: cuenta(O.mask), faltan: m.faltan() }); };
  m.puedePagar = () => { const P = m.nivel.paso; return !!P && !m.obra.pago && yo.suelo && !yo.lee && !yo.cansado && yo.y < P.y + 0.5 && yo.x > P.borde - 3.2 && yo.x < P.borde; };
  function paga(e) { const baja = !!e.abajo && !yo.agacha; yo.agacha = !!e.abajo; if (!baja || !m.puedePagar()) return; yo.buffer = 0; yo.saltaba = true; const n = m.precio(), P = m.nivel.paso; if (yo.ener < n) { ve('obra', { que: 'nopuede', x: yo.x, y: yo.y, precio: n }); return; } yo.ener -= n; if (yo.esp && yo.ener < ARMAS[yo.esp].gasta) yo.esp = 0; m.obra.pago = true; ve('obra', { que: 'paga', x: P.reja, y: P.y + 1, precio: n }); }
  function obrar(dt) { const P = m.nivel.paso, O = m.obra; if (!P) return; for (const o of gente()) if (o.obra) m.sumaObra(o.obra, o.s);
    if (!yo.lee && !yo.cansado && !yo.burbuja) { if (!O.hecho && O.lleva < 0) { const k = P.troncos.findIndex((q, k) => !(O.mask >> k & 1) && !m.troncoDe(k) && Math.abs(q.x - yo.x) < 0.9 && Math.abs(q.y - yo.y) < 1.1); if (k >= 0) { O.lleva = k; ve('obra', { que: 'toma', x: yo.x, y: yo.y + 1 }); } }
      if (O.lleva >= 0 && yo.x > P.x1) O.lleva = -1; if (O.lleva >= 0 && yo.suelo && yo.x > P.obra && yo.x < P.borde + 0.6) { const k = O.lleva; O.lleva = -1; m.sumaObra(1 << k, 'yo'); } }
    if (!O.hecho && yo.x > P.x0 && yo.x < P.otro) { O.t += dt; if (!m.vistos.has('paso') && !yo.lee) { m.vistos.add('paso'); ve('conoce', { paso: true }); } if (O.t > VECINOS[0]) { O.t -= VECINOS[1]; const k = [0, 1, 2].find(k => !(O.mask >> k & 1) && k !== O.lleva && !m.troncoDe(k)); if (k !== undefined) m.sumaObra(1 << k, 'vecinos'); } }
    /* el puente de Don Barrera sale del agua para quien pagó, y mientras alguien lo cruza */
    for (const p of m.nivel.repisas) if (p.tabla !== undefined) p.no = !(O.hecho || cuenta(O.mask) > p.tabla); else if (p.peaje) { const en = o => o.x > p.x0 - 0.3 && o.x < p.x1 + 0.3 && o.y > p.y - 0.5 && o.y < p.y + 2.6; p.no = !(O.pago || (!p.no && en(yo)) || gente().some(o => o.y < p.y + 0.4 && o.suelo && o.x > p.x0 + 0.3 && en(o))); } }

  /* ── El préstamo del volcán ── */
  /* Vive fuera de la zona (irA no lo borra): un solo préstamo por tribu y partida, aunque se rehaga el Volcán */
  const TOTAL = PRESTAMO.capital + PRESTAMO.interes, CUPO = TOTAL / PRESTAMO.bolsa, TODAS = (1 << BOLSAS_V[0] + BOLSAS_V[1]) - 1; m.banco = { g: 0, d: 0, pacto: 0, quien: -1, aporto: false, hecho: false, aviso: -99, pide: null };
  m.devuelto = () => (m.banco.pacto === 1 ? Math.min(CUPO, unos(m.banco.d)) * PRESTAMO.bolsa : 0); m.deuda = () => (m.banco.pacto === 1 ? TOTAL - m.devuelto() : 0);
  m.monedas = () => Math.max(0, unos(m.banco.g) * PRESTAMO.bolsa - m.devuelto() - (m.banco.pacto === 2 ? PRESTAMO.acceso : 0));   /* al entrar tarde, la elección puede llegar antes que las bolsas */
  const cercaB = () => { const W = m.nivel.banco; return !!W && yo.x > W.x0 - 6 && yo.x < W.x1 + 6; };
  const cierraB = () => { const B = m.banco; if (B.hecho || !(B.pacto === 2 || (B.pacto === 1 && !m.deuda()))) return; B.hecho = true; const W = m.nivel.banco; if (W && !m.vistos.has('bancoF')) { m.vistos.add('bancoF'); m.frutas.push(...W.premio.map(f => ({ ...f }))); } if (B.aporto && !m.vistos.has('banco5')) { m.vistos.add('banco5'); gana(5); } if (cercaB()) ve('banco', { que: 'hecho', p: B.pacto, x: B.pacto === 1 ? W.deposito.x : W.taquilla.x, y: W.y + 1.5 }); else ve('confirma'); };
  m.sumaBanco = (g, d, quien) => { const B = m.banco; g &= TODAS; d &= TODAS; g |= d; const ng = g & ~B.g, nd = d & ~B.d; if (!ng && !nd) return; B.g |= g; B.d |= d; if (cercaB()) { if (ng) for (let j = 0; j < 7; j++) if (ng >> j & 1) ve('banco', { que: 'bolsa', quien, ...m.nivel.banco.bolsas[j] }); if (nd) ve('banco', { que: 'devuelve', quien, n: unos(nd) * PRESTAMO.bolsa, queda: m.deuda(), x: m.nivel.banco.deposito.x, y: m.nivel.banco.y + 1 }); } cierraB(); };
  /* El registro del servidor: «1.lugar» o «2.lugar». El primero vale para siempre */
  m.pacta = v => { const B = m.banco, q = /^([12])\.(\d+)$/.exec(String(v ?? '')); if (!q || B.pacto) return; const mia = B.pide; B.pide = null; B.pacto = +q[1]; B.quien = +q[2]; if (B.pacto === 2 && B.quien === lugar()) B.aporto = true; const W = m.nivel.banco; if (cercaB()) ve('banco', { que: 'pacto', p: B.pacto, s: B.quien, otro: !!mia && mia.v !== String(v), x: W.borde, y: W.y + 2.5 }); cierraB(); };
  m.porPactar = () => (m.banco.pide && !m.banco.pacto ? m.banco.pide.v : null);
  m.textoBanco = () => (m.banco.g ? 'v' + m.banco.g + '.' + m.banco.d : '');
  const libreB = () => !yo.lee && !yo.cansado && !yo.burbuja, enSuelo = q => yo.suelo && Math.abs(q.x - yo.x) < 1.5 && Math.abs(q.y - yo.y) < 0.6;
  const enBanco = () => { const W = m.nivel.banco, B = m.banco; if (!libreB() || B.pide || B.hecho) return null; if (!B.pacto) { if (enSuelo(W.caja)) return { que: m.t - B.aviso < PRESTAMO.avisa ? 'aceptar' : 'pedir' }; return enSuelo(W.taquilla) ? { que: 'pagar' } : null; } return enSuelo(W.deposito) && m.monedas() > 0 ? { que: 'devolver' } : null; };
  function financia(e) { const baja = !!e.abajo && !yo.agacha; yo.agacha = !!e.abajo; const q = baja && enBanco(); if (!q) return; const B = m.banco; yo.buffer = 0; yo.saltaba = true;
    if (q.que === 'pedir') { B.aviso = m.t; ve('banco', { que: 'aviso' }); return; }
    if (q.que === 'devolver') { let n = m.deuda() / PRESTAMO.bolsa, d = 0; for (let j = 0; j < 7 && n > 0; j++) if (B.g >> j & 1 && !(B.d >> j & 1)) { d |= 1 << j; n--; } B.aporto = true; m.sumaBanco(0, d, 'yo'); return; }
    if (q.que === 'pagar' && m.monedas() < PRESTAMO.acceso) { ve('banco', { que: 'faltan', n: PRESTAMO.acceso - m.monedas() }); return; }
    const v = (q.que === 'pagar' ? 2 : 1) + '.' + lugar(); if (m.enTribu) B.pide = { v, en: m.t }; else m.pacta(v); }
  function bancar() { const W = m.nivel.banco, B = m.banco; if (B.pide && m.t - B.pide.en > PRESTAMO.espera) { B.pide = null; ve('banco', { que: 'red' }); } if (!W) return; for (const o of gente()) if (o.banco) m.sumaBanco(o.banco[0], o.banco[1], o.s); cierraB();
    if (!enSuelo(W.caja)) B.aviso = -99; const abre = B.pacto > 0; for (const p of m.nivel.repisas) if (p.pacto) p.no = !abre;
    if (libreB() && yo.x > W.x0 && yo.x < W.x1) { if (!abre && yo.x < W.borde && !m.vistos.has('banco')) { m.vistos.add('banco'); ve('conoce', { banco: true }); } if (!B.hecho) W.bolsas.forEach((q, j) => { if (!(B.g >> j & 1) && Math.abs(q.x - yo.x) < 0.9 && yo.y > q.y - 0.5 && yo.y < q.y + 1.1) { B.aporto = true; m.sumaBanco(1 << j, 0, 'yo'); } }); } }
  /* ── La aldea congelada ── */
  const sitioDe = c => { const A = m.nivel.aldea; return c < 3 ? A.gente[c] : A.talleres[c - 3]; }, pideA = c => { const A = m.nivel.aldea; return c < 3 ? A.talleres[c] : A.gente[c - 3]; };
  m.hayEn = c => { const B = m.aldea, k = c % 3; return !!m.nivel.aldea && !(B.mask >> c & 1) && (c < 3 || !!(B.mask >> k & 1) && B.listo[k] >= FABRICA) && B.lleva !== c && !m.troncoDe(c); };
  m.activos = () => cuenta(m.aldea.mask & 7);
  m.sumaAldea = (mask, quien) => { const A = m.nivel.aldea, B = m.aldea; if (!A) return; mask &= 63; mask |= mask >> 3; const nuevo = mask & ~B.mask; if (!nuevo) return; B.mask |= nuevo; if (B.lleva >= 0 && B.mask >> B.lleva & 1) B.lleva = -1;
    for (let c = 0; c < 6; c++) if (nuevo >> c & 1) { const q = pideA(c); ve('aldea', { que: c < 3 ? 'recibe' : 'entrega', cual: c % 3, quien, primera: c < 3 && cuenta(B.mask & 7) === 1, x: q.x, y: q.y + 1.2 }); }
    if (!B.hecho && B.mask === 63) { B.hecho = true; if (!m.vistos.has('aldeaF')) { m.vistos.add('aldeaF'); m.frutas.push(...A.premio.map(f => ({ ...f }))); } if (B.aporto && !m.vistos.has('aldea5')) { m.vistos.add('aldea5'); gana(5); } ve('aldea', { que: 'hecho', x: A.talleres[1].x, y: A.y + 2 }); } };
  m.textoAldea = () => (m.nivel.aldea && (m.aldea.mask || m.aldea.lleva >= 0) ? 'a' + m.aldea.mask + ',' + m.aldea.lleva : '');
  function aldear(dt) { const A = m.nivel.aldea, B = m.aldea; if (!A) return; for (const o of gente()) if (o.aldea) m.sumaAldea(o.aldea, o.s); for (let k = 0; k < 3; k++) if (B.mask >> k & 1) B.listo[k] += dt;
    if (B.lleva >= 0) { const o = m.troncoDe(B.lleva); if (yo.x > A.x1 + 2 || yo.x < A.x0 - 8 || (o && m.lugar !== undefined && o.s < m.lugar)) B.lleva = -1; }   /* quien se aleja lo devuelve; si dos lo tomaron a la vez, se lo queda el de lugar más bajo */
    if (B.lleva >= 0 && !yo.burbuja && Math.abs(yo.vx) > 0.5 && (B.carga += dt) >= AYUDA) B.aporto = true;   /* llevar algo dos segundos, caminando, ya es participar */
    if (!yo.lee && !yo.cansado && !yo.burbuja) { const junto = (q, w) => Math.abs(q.x - yo.x) < w && Math.abs(q.y - yo.y) < 0.7;
      if (B.lleva >= 0 && yo.suelo && junto(pideA(B.lleva), 1.1)) { const c = B.lleva; B.lleva = -1; B.aporto = true; m.sumaAldea(1 << c, 'yo'); }
      else if (B.lleva < 0 && !B.hecho) for (let c = 5; c >= 0; c--) if (m.hayEn(c) && junto(sitioDe(c), 1)) { B.lleva = c; ve('aldea', { que: 'toma', c, cual: c % 3, x: yo.x, y: yo.y + 1 }); break; }
      if (!B.hecho && yo.x > A.x0 + 1 && yo.x < A.x1 && !m.vistos.has('aldea')) { m.vistos.add('aldea'); ve('conoce', { aldea: true }); } }
    for (const p of m.nivel.repisas) if (p.aldea) p.no = !B.hecho; }
  /* ── El taller de los recursos limitados ── */
  /* Presupuesto: sale de cuántos eran al formar la tribu (m.compania) y queda registrado una sola vez (m.presupuesto). Ni conexiones tardías, ni caídas, ni recargas lo cambian */
  m.costo = () => m.presupuesto || ((m.compania || 1) > 1 ? 4 : 2); const solo = () => m.costo() === 2, enSitio = z => m.taller.reg.filter(r => r[1] === z).length; m.puestas = enSitio;
  m.hayMadera = k => !m.taller.hecho && !m.taller.reg[k][1] && (!solo() || k < 3) && m.taller.lleva !== k && !m.troncoDe(k);
  /* Tres momentos: construcción · decisión pendiente (pide) · proyecto confirmado (hecho). Puntos, fruta, herramientas y atajo solo existen en el último, y de ahí no se sale */
  const termina = z => { const W = m.nivel.taller, O = m.taller; if (O.hecho) return; O.hecho = z; O.pide = 0; O.lleva = -1; ve('taller', { que: 'hecho', z, x: W.sitios[z].x, y: W.y + 1.5 });
    if (O.aporto && !m.vistos.has('taller5')) { m.vistos.add('taller5'); gana(5); } if (z === 1 && !O.premio) { O.premio = true; m.frutas.push(...W.premio.map(f => ({ ...f }))); } };
  /* La decisión: proyecto y maderas que usa. En tribu la registra el servidor una sola vez (red.js) y todos obedecen ese registro; jugando solo vale al instante */
  m.decision = () => m.taller.acta;   /* se congela al decidir: lo que otros muevan mientras viaja no la altera */
  m.confirma = t => { const O = m.taller, q = /^([12])([01]{6})$/.exec(String(t)); if (!q || !m.nivel.taller || O.hecho) return false; O.reg.forEach((r, k) => { r[1] = q[2][k] === '1' ? +q[1] : 0; }); termina(+q[1]); return true; };
  /* Con empate se espera otra madera */
  const revisa = () => { const O = m.taller; if (O.hecho || O.pide) return; const a = enSitio(1), b = enSitio(2), n = m.costo(); if (Math.max(a, b) < n || a === b || (m.enTribu && !m.presupuesto)) return; O.pide = a > b ? 1 : 2; O.acta = O.pide + O.reg.map(r => (r[1] === O.pide ? 1 : 0)).join(''); if (!m.enTribu) m.confirma(m.decision()); };
  const fija = (k, z) => { const r = m.taller.reg[k]; r[0]++; r[1] = z; };
  m.textoTaller = () => { const O = m.taller; return O.hecho || O.lleva >= 0 || O.reg.some(r => r[0]) ? 'w' + O.reg.map(r => (r[0] * 3 + r[1]).toString(36)).join('.') + ',' + O.lleva + ',' + O.hecho : ''; };
  /* Lo que cuentan los demás: solo maderas. Nunca se acepta de un compañero que algo está terminado: eso lo dice el registro */
  m.sumaTaller = t => { const O = m.taller; if (!m.nivel.taller || O.hecho || typeof t !== 'string' || t[0] !== 'w') return; const L = t.slice(1).split(',')[0].split('.'); if (L.length !== MADERAS) return;
    const van = enSitio(1) + enSitio(2); L.forEach((c, k) => { const n = parseInt(c, 36); if (!(n >= 0 && n < 1e6)) return; const v = Math.floor(n / 3), z = n % 3, r = O.reg[k]; if (v > r[0] || (v === r[0] && z > r[1])) { r[0] = v; r[1] = z; if (z && O.lleva === k) O.lleva = -1; } }); if (enSitio(1) + enSitio(2) > van) ve('taller', { que: 'pone', x: yo.x, otro: true }); };
  /* Al recargar: mi propia copia guardada, que solo dice «terminado» si ya estaba confirmado */
  m.recupera = t => { m.sumaTaller(t); const h = +String(t).split(',')[2]; if (h === 1 || h === 2) termina(h); };
  /* Qué puede hacer aquí con la tecla de abajo: poner la madera que lleva o retirar una ya puesta */
  m.hace = () => { if (m.nivel.feria) return enPuesto(); if (m.nivel.banco) return enBanco(); const W = m.nivel.taller, O = m.taller; if (!W || O.hecho || O.pide || !yo.suelo || yo.lee || yo.cansado || yo.burbuja || yo.y > W.y + 0.5) return null; const z = [1, 2].find(z => Math.abs(W.sitios[z].x - yo.x) < 1.6); if (!z) return null; if (O.lleva >= 0) return { que: 'poner', z }; return enSitio(z) ? { que: 'retirar', z } : null; };
  function usa(e) { const baja = !!e.abajo && !yo.agacha; yo.agacha = !!e.abajo; const q = baja && m.hace(); if (!q) return; const O = m.taller, W = m.nivel.taller; yo.buffer = 0; yo.saltaba = true;
    if (q.que === 'poner') { fija(O.lleva, q.z); O.lleva = -1; O.aporto = true; ve('taller', { que: 'pone', z: q.z, x: W.sitios[q.z].x, y: W.y + 0.6 }); revisa(); } else { const k = O.reg.findLastIndex(r => r[1] === q.z); fija(k, 0); O.lleva = k; ve('taller', { que: 'retira', z: q.z, x: yo.x, y: yo.y + 1 }); } }
  function tallar(dt) { const W = m.nivel.taller, O = m.taller; if (O.filo > 0) O.filo = Math.max(0, O.filo - dt); if (!W) return; for (const o of gente()) if (o.taller) m.sumaTaller(o.taller); revisa();
    if (O.lleva >= 0) { const o = m.troncoDe(O.lleva); if (yo.x > W.x1 || yo.x < W.x0 - 8 || (o && m.lugar !== undefined && o.s < m.lugar)) O.lleva = -1; }   /* dos la tomaron a la vez: se la queda el de lugar más bajo */
    if (!yo.lee && !yo.cansado && !yo.burbuja) { if (!O.hecho && O.lleva < 0) { const k = W.maderas.findIndex((q, k) => m.hayMadera(k) && Math.abs(q.x - yo.x) < 0.9 && Math.abs(q.y - yo.y) < 1.1); if (k >= 0) { O.lleva = k; ve('taller', { que: 'toma', x: yo.x, y: yo.y + 1 }); } }
      if (O.hecho === 2 && !O.tomo && Math.abs(W.sitios[2].x - yo.x) < 1.2 && yo.y < W.y + 2) { O.tomo = true; O.filo = FILO; ve('taller', { que: 'filo', x: yo.x, y: yo.y + 1 }); }
      if (!O.hecho && yo.x > W.x0 && yo.x < W.x0 + 21 && !m.vistos.has('taller')) { m.vistos.add('taller'); ve('conoce', { taller: true }); } }
    for (const p of m.nivel.repisas) if (p.atajo) p.no = O.hecho !== 1; }

  /* ── La carrera contra los precios ── */
  /* El libro vive fuera de la zona (irA no lo borra): rehacer el Río o llegar tarde da siempre las mismas cuentas */
  const libro = m.libro = { r: null, c: [] }; let pideR = null, pide = null, faseV = 0; m.segFase = faseFeria(0);
  const RENGLON = /^(?:([0-2])([1-3])\.(\d+)\.(\d+(?:\.\d)?)|b([0-2])\.(\d+))$/, lugar = () => m.lugar ?? 0;
  const cuentas = () => { const F = { saldo: MONEDAS, tiene: [0, 0, 0], bolsas: [false, false, false], n: 0, aporto: false, hecho: false };
    for (let n = 1; libro.c[n]; n++) { F.n = n; const q = RENGLON.exec(libro.c[n]); if (!q) continue; if (q[5] !== undefined) { if (!F.bolsas[q[5]]) { F.bolsas[q[5]] = true; F.saldo += BOLSA; if (+q[6] === lugar()) F.aporto = true; } } else { const k = +q[1], p = PRODUCTOS[k].p[q[2] - 1]; if (F.tiene[k] || F.saldo < p) continue; F.saldo -= p; F.tiene[k] = p; if (+q[3] === lugar()) F.aporto = true; } }
    F.hecho = F.tiene.every(Boolean); return F; };
  m.feria = cuentas(); m.vaFeria = () => (libro.r ? Math.max(0, m.t - libro.r.t0) : 0); m.fase = () => (libro.r ? Math.min(2, Math.floor(m.vaFeria() / libro.r.P)) : 0);
  m.precioDe = k => PRODUCTOS[k].p[m.fase()]; m.subeEn = () => (libro.r && m.fase() < 2 ? Math.ceil((m.fase() + 1) * libro.r.P - m.vaFeria()) : 0);
  m.comprando = () => !!pide;
  const cercaF = () => { const W = m.nivel.feria; return !!W && yo.x > W.x0 - 6 && yo.x < W.x1 + 6; }, sirve = v => { const q = RENGLON.exec(v), F = m.feria; if (q[5] !== undefined) return !F.bolsas[q[5]]; return !F.tiene[q[1]] && F.saldo >= PRODUCTOS[q[1]].p[q[2] - 1]; };
  /* Un renglón del libro, venga de este equipo, de un compañero o de una recarga. El primero que llega a cada lugar es el que vale */
  m.anota = (k, v) => { v = String(v ?? ''); if (k === 'r') { const q = /^(-?\d+(?:\.\d+)?),(\d+)$/.exec(v); if (!q || libro.r || !(+q[2] > 0)) return; libro.r = { t0: +q[1], P: +q[2] }; pideR = null; faseV = m.fase(); return; }
    const n = +k.slice(1), q = RENGLON.exec(v); if (!(n >= 1 && n <= 9) || !q || libro.c[n]) return; const A = m.feria; libro.c[n] = v; if (pide && pide.v === v) pide = null; const F = m.feria = cuentas();
    if (cercaF()) { if (q[5] !== undefined) { if (!A.bolsas[q[5]] && F.bolsas[q[5]]) ve('feria', { que: 'bolsa', s: +q[6], ...m.nivel.feria.bolsas[q[5]] }); } else if (!A.tiene[q[1]] && F.tiene[q[1]]) ve('feria', { que: 'compra', cual: +q[1], precio: F.tiene[q[1]], s: +q[3], ...m.nivel.feria.puestos[q[1]] }); }
    if (pide && !sirve(pide.v)) { if (pide.v[0] !== 'b') ve('feria', { que: 'tarde' }); pide = null; } };
  /* Lo que hay que escribir ahora en el servidor (red.js). Jugando solo vale al instante */
  m.porAnotar = () => (pideR && !libro.r ? ['r', pideR] : pide && libro.r ? ['c' + (m.feria.n + 1), pide.v] : null);
  const pedir = v => { if (!m.enTribu) { m.anota('c' + (m.feria.n + 1), v); return; } pide = { v, en: m.t }; };
  const enPuesto = () => { const W = m.nivel.feria, F = m.feria; if (!libro.r || F.hecho || pide || !yo.suelo || yo.lee || yo.cansado || yo.burbuja) return null; const k = W.puestos.findIndex((q, k) => !F.tiene[k] && Math.abs(q.x - yo.x) < 1.5 && Math.abs(q.y - yo.y) < 0.6); return k < 0 ? null : { que: 'comprar', k, precio: m.precioDe(k) }; };
  function compra(e) { const baja = !!e.abajo && !yo.agacha; yo.agacha = !!e.abajo; const q = baja && enPuesto(); if (!q) return; yo.buffer = 0; yo.saltaba = true; if (m.feria.saldo < q.precio) { ve('feria', { que: 'nopuede', cual: q.k, precio: q.precio }); return; } pedir(q.k + '' + (m.fase() + 1) + '.' + lugar() + '.' + m.vaFeria().toFixed(1)); }
  function feriar() { /* el precio que vio el comprador vale VIGENCIA segundos; después hay que volver a pulsar y rige el de ahora */ if (pide && m.t - pide.en > VIGENCIA) { pide = null; ve('feria', { que: 'red' }); } const W = m.nivel.feria; if (!W) return; const F = m.feria, libre = !yo.lee && !yo.cansado && !yo.burbuja, en = yo.x > W.x0 && yo.x < W.x1;
    if (en && libre) { if (!libro.r && !pideR) { pideR = m.t.toFixed(1) + ',' + Math.round(m.segFase * ((m.compania || 1) > 1 ? 1 : SOLO_X)); if (!m.enTribu) m.anota('r', pideR); } if (!F.hecho && !m.vistos.has('feria')) { m.vistos.add('feria'); ve('conoce', { feria: true }); }
      if (libro.r && !pide && !F.hecho) { const j = W.bolsas.findIndex((q, j) => !F.bolsas[j] && Math.abs(q.x - yo.x) < 0.9 && Math.abs(q.y - yo.y) < 1.1); if (j >= 0) pedir('b' + j + '.' + lugar()); } }
    const f = m.fase(); if (f > faseV) { faseV = f; if (en && !F.hecho) ve('feria', { que: 'sube', f }); }
    if (F.hecho && !m.feriaP) { m.feriaP = true; if (!m.vistos.has('feriaF')) { m.vistos.add('feriaF'); m.frutas.push(...W.premio.map(q => ({ ...q }))); } if (F.aporto && !m.vistos.has('feria5')) { m.vistos.add('feria5'); gana(5); } if (cercaF()) ve('feria', { que: 'hecho', pago: F.tiene.reduce((a, b) => a + b, 0), luego: m.fase() < 2 ? PRODUCTOS.reduce((a, p) => a + p.p[m.fase() + 1], 0) : 0, x: W.borde + 6.5, y: W.y + 1 }); else ve('confirma'); }
    for (const p of m.nivel.repisas) if (p.feria) p.no = !F.hecho; }

  function juntos(dt) {
    const L = corren(); if (!L.length || yo.lee || yo.burbuja || m.venceT) { yo.atras = 0; return; }
    const lider = L.reduce((a, b) => (b.x > a.x ? b : a)), enArena = dentro(lider.x) && !dentro(yo.x) && (m.jefe || lider.enArena > 4); const T = cierra();
    if ((lider.x - yo.x > correa(yo.x) && !(T && lider.x < T.puerta && yo.x > T.x - 2)) || enArena) { yo.atras += dt; if (yo.atras > (enArena ? 1.5 : 1.1)) { const s = lider.suelo ? lider.y : Math.max(0, sueloEn(lider.x)); m.burbuja(lider.x - 0.8 > m.nivel.arena.x0 || !enArena ? lider.x : m.nivel.arena.x0 + 1.5, s + 0.1); } } else yo.atras = 0;
  }

  /* Gestos para la tribu: frases fijas, sin texto libre. No pasan por las acciones: nunca pueden golpear */
  m.gesto = i => { if (yo.gestoT > 1.4 || !(i >= 0 && i < GESTOS.length)) return false; yo.gesto = i; yo.gestoT = 2.8; m.nGesto++; ve('gesto', { s: 'yo', i }); return true; };

  /* ── Un paso ── e = { x: -1..1, salta, ataca, arriba, abajo } ── */
  m.paso = (dt, e = {}) => {
    m.t = reloj ? reloj() : m.t + dt; if (yo.liana && (m.final || yo.burbuja > 0 || yo.cansado > 0 || yo.lee)) zafa(); if (m.final) return; const L = m.nivel;
    if (yo.inv > 0) yo.inv -= dt; if (yo.espera > 0) yo.espera -= dt; if (yo.atq > 0) yo.atq -= dt; if (yo.golpeT > 0) yo.golpeT -= dt; if (yo.bajaT > 0) yo.bajaT -= dt;
    for (const o of m.otros.values()) { o.enArena = o.zona === m.zona && dentro(o.x) ? (o.enArena || 0) + dt : 0; }
    for (const k in m.puertaT) if (m.puertaT[k].t > 0) m.puertaT[k].t -= dt;
    if (yo.burbuja > 0) { yo.burbuja = Math.max(0, yo.burbuja - dt); const u = 1 - yo.burbuja / 0.9, s = u * u * (3 - 2 * u); yo.x = yo.bx + (yo.ax - yo.bx) * s; yo.y = yo.by + (yo.ay - yo.by) * s + Math.sin(u * Math.PI) * 2.5; yo.vx = yo.vy = 0; if (!yo.burbuja) { if (sueloEn(yo.ax) > -50) yo.seguro = { x: yo.ax, y: sueloEn(yo.ax) }; yo.inv = 1.5; } }
    else if (yo.cansado > 0) { const ayuda = corren().some(o => !o.cansado && Math.hypot(o.x - yo.x, o.y - yo.y) < 1.7); yo.cansado -= dt * (ayuda ? 4 : 1); yo.vx = 0; mover(yo, dt, MEDIO); if (yo.y < -6) { yo.x = yo.seguro.x; yo.y = yo.seguro.y; yo.vy = 0; } if (yo.cansado <= 0) { yo.cansado = 0; yo.vida = Math.min(VIDA, 3 + m.cansZ); yo.inv = 2.5 + Math.min(3, m.cansZ - 1) * 0.6; /* quien se cansa varias veces en una zona vuelve con más vida y protección: solo cambia su propio cuerpo */ ve('levanta', { x: yo.x, y: yo.y, ayuda }); } }
    else if (!yo.lee) { const xA = yo.x; if (L.paso) paga(e); else if (L.taller) usa(e); else if (L.feria) compra(e); else if (L.banco) financia(e); const cuelga = colgar(dt, e);
      const meta = (yo.golpeT > 0 ? yo.vx / VEL : e.x || 0) * VEL * (yo.carga > 0.3 ? 0.75 : 1) * (yo.frio > 0 ? 0.65 : 1); if (yo.vuelo && (yo.suelo || yo.golpeT > 0)) yo.vuelo = false; if (!cuelga) yo.vx += yo.vuelo ? (Math.sign(e.x || 0) === -Math.sign(yo.vx) ? (meta - yo.vx) * Math.min(1, dt * 4) : Math.abs(yo.vx) < VEL ? (meta - yo.vx) * Math.min(1, dt * (e.x ? 5 : 2.4)) : e.x ? 0 : -yo.vx * Math.min(1, dt * 2.4)) : (meta - yo.vx) * Math.min(1, dt * (yo.suelo ? 16 : 9)); if (e.x && !cuelga) yo.dir = e.x > 0 ? 1 : -1;
      if (yo.sobre && yo.sobre.amp && yo.suelo) yo.x += yo.sobre.amp * (Math.sin(yo.sobre.vel * m.t) - Math.sin(yo.sobre.vel * (m.t - dt)));
      if (e.salta && !yo.saltaba && !cuelga) yo.buffer = 0.13; yo.saltaba = !!e.salta; if (yo.buffer > 0) yo.buffer -= dt; if (yo.suelo) { yo.coyote = 0.1; yo.doble = false; } else yo.coyote -= dt;
      if (yo.buffer > 0) { if (e.abajo && yo.suelo && yo.sobre) { yo.bajaT = 0.25; yo.buffer = 0; yo.y -= 0.06; } else if (yo.coyote > 0) { yo.vy = SALTO + (yo.sobre && yo.sobre.tronco ? Math.max(0, Math.min(TRONCO.impulsoMax, m.velViga(yo.x) * TRONCO.impulso)) : 0); yo.coyote = 0; yo.buffer = 0; ve('salto', { x: yo.x, y: yo.y }); } else if (!yo.doble) { yo.vy = DOBLE; yo.doble = true; yo.buffer = 0; yo.giro = 0.45; ve('doble', { x: yo.x, y: yo.y }); } }
      if (yo.giro > 0) yo.giro -= dt; if (yo.vy <= 6) yo.lanzado = false; if (!e.salta && yo.vy > 6 && !yo.doble && !yo.lanzado) yo.vy -= 40 * dt;   /* salto corto si suelta */
      const antes = yo.suelo, vy = yo.vy; if (!cuelga) mover(yo, dt, MEDIO); if (yo.suelo && !antes && vy < -7) ve('cae', { x: yo.x, y: yo.y });
      if (yo.suelo && !yo.sobre && sueloEn(yo.x - 0.7) === yo.y && sueloEn(yo.x + 0.7) === yo.y) yo.seguro = { x: yo.x, y: yo.y };
      /* bordes: puerta del tótem, compañeros lejos, arena cerrada */
      const T = cierra(), otros = corren(), tope = T ? T.puerta - 0.5 : m.jefe && m.jefe.acc !== 'cae' ? L.arena.x1 - 0.5 : L.largo - 0.5; let min = 0.3; if (m.jefe && dentro(yo.x)) min = L.arena.x0 + 0.5; yo.x = Math.max(min, Math.min(tope, yo.x)); if (otros.length) { const ultimo = Math.min(...otros.map(o => o.x)); if (yo.x > ultimo + correa(ultimo) + 2 && yo.vx > 0 && !dentro(yo.x)) { yo.x = Math.max(ultimo + correa(ultimo) + 2, yo.x - yo.vx * dt); } }
      if (L.paso && !m.obra.pago && xA <= L.paso.reja && yo.x > L.paso.reja && yo.y < L.paso.y + 2.6) { yo.x = L.paso.reja; yo.vx = 0; }   /* la reja del peaje */
      if (L.tronco) { const Q = L.tronco; if (!m.vistos.has('tronco') && yo.suelo && yo.x > Q.x0 + 2 && yo.x < Q.x1 && !yo.cansado) { m.vistos.add('tronco'); ve('conoce', { tronco: true }); } if (yo.suelo && yo.sobre && yo.sobre.cima && !m.vistos.has('cima')) { m.vistos.add('cima'); gana(5); ve('mirador', { x: yo.x, y: yo.y, cima: true }); } }
      if (L.polea) { const Q = L.polea; if (!m.vistos.has('polea') && yo.suelo && yo.x > Q.x0 + 3 && yo.x < Q.x1 && !yo.cansado) { m.vistos.add('polea'); ve('conoce', { polea: true }); } if (yo.suelo && yo.sobre && yo.sobre.alto && !m.vistos.has('alto')) { m.vistos.add('alto'); gana(5); ve('mirador', { x: yo.x, y: yo.y, alto: true }); } }
      if (L.liana) { const Q = L.liana, M = Q.mirador; if (!m.vistos.has('liana') && yo.x > Q.x0 + 2 && yo.x < Q.x1 && !yo.cansado) { m.vistos.add('liana'); ve('conoce', { liana: true }); } if (yo.suelo && !m.vistos.has('mirador') && yo.sobre && yo.sobre.mirador) { m.vistos.add('mirador'); gana(5); ve('mirador', { x: yo.x, y: yo.y }); } }
      if (yo.y < -6) caer();
      /* lanzar: toque = tiro normal; mantener y soltar = tiro cargado */
      if (e.ataca) { if (!yo.ataca && yo.espera <= 0) atacar(e.arriba, false); yo.carga += yo.esp ? 0 : dt; if (yo.carga >= 0.7 && !yo.lista) { yo.lista = true; ve('carga', {}); } } else { if (yo.lista && yo.ataca) atacar(e.arriba, true); yo.carga = 0; yo.lista = false; } yo.ataca = !!e.ataca;
      for (const g of L.chorros) if (chorroOn(g, m.t) && Math.abs(yo.x - g.x) < 0.85 && yo.y > g.y - 0.2 && yo.y < g.y + 4.4) { if (yo.vy < 9) ve('chorro', { x: g.x, y: g.y }); yo.vy = Math.max(yo.vy, 13.5); yo.doble = false; yo.suelo = false; }
      for (const c of L.caidas) { const q = caidaEn(c, m.t); if (q.cae > 0.4 && Math.abs(yo.x - c.x) < 0.7 && yo.y < c.y + 1.4 + 6 * (1 - q.cae)) m.herir(1, Math.sign(yo.x - c.x) || 1); }
      for (const o of L.obst) { const d = Math.abs(yo.x - o.x); if (d > 7) continue;
        if (o.que === 'tambor') { if (d < 0.85 && vy < -1.5 && yo.y < o.y + 0.75 && yo.y > o.y - 0.1) { yo.y = o.y + 0.75; yo.vy = 19.5; yo.lanzado = true; yo.doble = false; yo.suelo = false; yo.coyote = 0; ve('tambor', { x: o.x, y: o.y }); } }
        else if (o.que === 'colgado') { const q = colgadoEn(o, m.t); if (Math.hypot(yo.x - q.x, Math.max(yo.y, Math.min(yo.y + ALTO, q.y)) - q.y) < 0.68) m.herir(1, Math.sign(yo.x - q.x) || 1); }
        else { const q = fuegoEn(o, m.t); if (q.arde !== undefined && o.son !== q.k) { o.son = q.k; ve('llama', { x: o.x, y: o.y }); } else if (q.arde === undefined) o.son = -1; if (q.arde !== undefined && d < 0.6 && yo.y < o.y + q.alto * Math.min(1, q.arde * 6)) m.herir(1, Math.sign(yo.x - o.x) || 1); } }
      for (const q of [m.frutas, m.lluviaFrutas]) for (const f of q) if (!f.no && Math.abs(f.x - yo.x) < 0.75 && f.y > yo.y - 0.5 && f.y < yo.y + 2) { f.no = true; m.comidas++; m.puntos++; energia(1); yo.vida = Math.min(VIDA, yo.vida + 0.5); ve('come', { x: f.x, y: f.y }); }
      const P = L.pintura; if (P && !m.pinturas.has(L.i) && Math.abs(P.x - yo.x) < 0.9 && P.y > yo.y - 0.6 && P.y < yo.y + 2.1) { m.pinturas.add(L.i); ve('pintura', { x: P.x, y: P.y, i: L.i }); }
      juntos(dt);
    }
    /* mientras la tribu termina de responder, cae fruta junto al tótem */
    const T = cierra(); if (T && m.hechos > T.k && !yo.lee) { const q = m.puertaT[T.k]; if (q) { q.r = (q.r || 0) + dt; if (q.r > 2.6 && q.f < 6) { q.r = 0; q.f++; m.lluviaFrutas.push({ x: T.x - 3 + (q.f * 2.63) % 5.6, y: 9, vy: 0, t: q.f % 5 }); } } }
    for (const f of m.lluviaFrutas) { if (f.vy != null) { f.vy -= 14 * dt; f.y += f.vy * dt; const s = Math.max(0, sueloEn(f.x)) + 0.7; if (f.vy < 0 && f.y < s) { f.y = s; f.vy = null; } } } m.lluviaFrutas = m.lluviaFrutas.filter(f => !f.no);

    yo.empuja = Math.sign(e.x || 0); pasoViga(dt); pasoPolea(dt);
    if (m.modo !== 'sigue') { pasoMalos(dt); pasoJefe(dt); } else { for (const e of m.malos) { if (e.toque > 0) e.toque -= dt; e.t += dt; e.tx += (e.vx || 0) * dt; e.x += (e.tx - e.x) * Math.min(1, dt * 10); e.y += (e.ty - e.y) * Math.min(1, dt * 10); } const j = m.jefe; if (j) { j.t += dt; if (j.toque > 0) j.toque -= dt; if (j.acc === 'embiste' && j.t > DUDA) j.tx += j.dir * 13 * dt; j.x += (j.tx - j.x) * Math.min(1, dt * 11); j.y += (j.ty - j.y) * Math.min(1, dt * 12); j.g += (j.tg - j.g) * Math.min(1, dt * 8); } }
    mercado(dt); obrar(dt); tallar(dt); feriar(); aldear(dt); bancar();
    /* Pingüifreno: cada equipo mira si su propio cuerpo está en el soplo. No hace daño, solo vuelve lento */
    if (yo.frio > 0) yo.frio -= dt; if (!yo.lee && !yo.cansado && !yo.burbuja && !(yo.inv > 1)) for (const e of m.malos) if (e.tipo === 'freno' && e.acc === 'sopla') { const d = (yo.x - e.x) * e.dir; if (d > -0.3 && d < SOPLO && Math.abs(yo.y - e.y) < 1.5) { if (!(yo.frio > 0)) ve('frio', { x: yo.x, y: yo.y }); yo.frio = 1.5; } }
    for (const e of m.malos) if (TIPOS_E[e.tipo].idea && !m.vistos.has(e.tipo) && Math.abs(e.x - yo.x) < 9 && !yo.lee) { m.vistos.add(e.tipo); ve('conoce', { tipo: e.tipo }); }
    /* hielo: lo rompe quien lo pise, sea uno mismo o un compañero */
    for (const p of L.repisas) if (p.hielo && hieloEn(p, m.t) === null) for (const o of [yo, ...gente()]) if ((o === yo ? yo.suelo && yo.sobre === p : o.suelo && Math.abs(o.y - p.y) < 0.15 && o.x > p.x0 - 0.2 && o.x < p.x1 + 0.2)) { p.toca = m.t; ve('cruje', { x: (p.x0 + p.x1) / 2, y: p.y }); break; }
    { const cual = ['tambor', 'colgado', 'marea', 'hielo', 'fuego'][L.i]; if (!yo.lee && !m.vistos.has(cual) && yo.x > L.calma[0] - 3 && yo.x < L.calma[1]) { m.vistos.add(cual); ve('conoce', { obst: cual }); } }
    /* compañeros: van hacia donde dijeron estar, con su velocidad */
    if (yo.gestoT > 0) yo.gestoT -= dt;
    for (const o of m.otros.values()) { if (o.gestoT > 0) o.gestoT -= dt; if (o.cansado > 0) { if (o.zona === m.zona && !yo.cansado && !yo.lee && Math.hypot(o.x - yo.x, o.y - yo.y) < 1.7) o.cuido = (o.cuido || 0) + dt; } else { if (o.cuido > 0.4) { m.ayudas++; ve('ayudaste', { s: o.s }); } o.cuido = 0; }
      o.visto = (o.visto || 0) + dt; if (o.visto < 0.35) { o.tx += o.vx * dt; if (!o.suelo && !o.cuelga) { o.vy -= GRAV * dt; o.ty += o.vy * dt; const s = sueloEn(o.tx); if (o.ty < s && s > -50) o.ty = s; } } const k = Math.min(1, dt * 13); if (Math.abs(o.tx - o.x) > 9) { o.x = o.tx; o.y = o.ty; } o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; if (o.viga && o.suelo && Math.abs(o.x - L.tronco.x) < TRONCO.largo * Math.cos(m.viga.a)) o.y = troncoY(L.tronco, m.viga.a, o.x); if (o.plato && o.suelo && L.polea) o.y = poleaY(L.polea, m.izada.h, o.plato - 1); if (o.atq > 0) o.atq -= dt; }

    /* proyectiles propios y de compañeros: solo los propios golpean */
    for (const q of m.tiros) { q.t += dt; if (q.A.crece) { const c = 1 + q.A.crece * Math.min(1, q.t / 0.9); q.r = q.A.r * c; q.dano = +(q.A.dano * (1 + 2 * (c - 1) / q.A.crece)).toFixed(1); } if (q.A.vuelve) { const u = q.t / q.A.vida; q.vx = q.dir * q.A.v * (1 - 2 * u) * (q.vy > 5 ? 0.3 : 1); } q.vy -= q.A.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.A.rueda) { const s = sueloEn(q.x) + q.r; if (q.y < s && s > -50) { if (s - q.y > 1) q.fin = true; q.y = s; q.vy = 0; } } else if (!q.A.vuelve && q.y < sueloEn(q.x)) { q.fin = true; ve('choque', { x: q.x, y: q.y, arma: q.arma }); }
      if (q.mio && !q.fin) { const id = contra(q.x, q.y, q.r), blanco = id === null || id === 'j' ? null : m.malos.find(e => e.id === id); if (blanco && tapa(blanco, q)) { if (!q.tapado) ve('tapa', { x: q.x, y: q.y }); q.tapado = true; if (!q.A.vuelve) q.fin = true; } else if (id !== null && !q.ya.has(id)) { q.ya.add(id); golpear(id, blanco && blanco.tipo === 'freno' && q.arma === 3 ? q.dano * 2 : q.dano, q.x, q.y, q.arma); if (!(q.A.pasa && id !== 'j') && !(q.A.vuelve)) q.fin = true; } } else if (!q.mio && contra(q.x, q.y, q.r) !== null && !q.A.pasa) q.fin = true;
      if (q.t > q.A.vida) q.fin = true; }
    m.tiros = m.tiros.filter(q => !q.fin);
    for (const b of m.balas) { b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < sueloEn(b.x) || b.t > 4) { b.fin = true; ve('rompe', { x: b.x, y: b.y, tipo: b.tipo }); } else if (Math.abs(b.x - yo.x) < 0.6 && b.y > yo.y - 0.1 && b.y < yo.y + ALTO + 0.1 && m.herir(1, Math.sign(b.vx) || 1)) b.fin = true; }
    m.balas = m.balas.filter(b => !b.fin);
    /* contacto con enemigos: desde arriba se rebota y se golpea; de lado, duele */
    if (!yo.lee && !yo.burbuja && !yo.cansado) { for (const e of m.malos) { const E = cajaE(e); if (Math.abs(e.x - yo.x) < E.w + MEDIO * 0.8 && yo.y < e.y + E.h && yo.y + ALTO > e.y) { if (yo.vy < -2 && yo.y > e.y + E.h * 0.45) { yo.vy = 11; yo.doble = false; m.pisotones++; golpear(e.id, 1, e.x, e.y + E.h); } else m.herir(1, Math.sign(yo.x - e.x) || 1); break; } } peligroJefe(); }

    if (m.jefe && m.jefe.acc === 'cae') { if (!m.venceT) { m.venceT = 0.001; gana(20); if (!m.cansZ) m.firmes++; ve('vence', { x: m.jefe.x, y: m.jefe.y, i: L.i }); yo.ener = ENERGIA; ve('arma', { arma: 5 + L.i }); } m.venceT += dt; if (m.venceT > 5) { if (m.zona >= niveles.length - 1) { m.final = true; ve('final'); } else if (m.modo !== 'sigue' && !(m.enTribu && m.sinPlan(m.zona + 1) && m.venceT < ESPERA_PLAN)) { m.irA(m.zona + 1); } } }
    m.diario = m.diario.filter(q => m.t - q.t < 1.1); m.acciones = m.acciones.filter(q => m.t - q.t < 1.1);
  };
  m.irA(zona, hechos); m.ganado = ganado; m.credito = credito; m.ev = []; return m;
}

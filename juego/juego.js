/* ══════════════════════════════════════════════════════════════════════════
   CAVERNOMÍA · flujo de la partida: portada, tótems con preguntas, tribu en vivo, jefes y cierre.
   La nota la lleva la base (base/estudiante.js) y sale solo de los aciertos. Las reglas del mundo están en mundo.js,
   la tribu en red.js y el dibujo en escena.js. Cansarse nunca quita preguntas; las que falten se responden al final.
   ══════════════════════════════════════════════════════════════════════════ */
import { crearVelocidad } from '../base/velocidad.js';
import { iniciarEvaluacion } from '../base/estudiante.js';
import { podioEnJuego } from '../base/podio.js';
import { dormirOculto } from '../base/pulso.js';
import { entrarSala, salidaComun, avisoCerrada } from '../base/sala.js';
import { retosDesde, retosAntes, faseFeria, CONSEJO, temasDe, listaDe, zonasPorTiempo, primera, decidir, previstoDe, tocaConsejo } from './sesion.js';
import { tarjetaSala, relojSala } from '../base/sala-hud.js';
import { avisoTiempo } from '../base/candado.js';
import { avisoPlazo } from '../base/tareas.js';
import { LS } from '../base/config.js';
import * as Store from '../base/store.js';
import { sonar, alternarMudo, estaMudo, musica, volumen, ponerVolumen } from './sonido.js';
import { oirSala, musicaSala, nivelSala } from './musica.js';
import { letrero, FRASES } from './mercado.js';
import { AVISOS, prefs, alCambiar, abrirAjustes, ajustesAbiertos, teclas, rotulo } from './ajustes.js';
import { PINTURAS, tarjetaAventura } from './aventura.js';
import { crearMundo, TIPOS_E, OBST, PASO_IDEA, TALLER_IDEA, ALDEA_IDEA, ALDEA_FIN, PEDIDOS, BANCO_IDEA, BANCO_FIN, PRESTAMO, COSTO_OP, FERIA_IDEA, PRODUCTOS, GESTOS, ZONAS, ARMAS, JEFES, VIDA, ENERGIA, PASO, cuantasZonas } from './mundo.js';
import { crearRed } from './red.js';
import { leerLugar, tribu, puestos } from './tribus.js';
import { crearEscena } from './escena.js';
import { PERSONAJES, personaje, CINTAS } from './figuras.js';
import { crearPortada } from './portada.js';
import { crearCine } from './cine.js';
import { crearMapa } from './mapa.js';

const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const foto = p => new URL('./podio/cara-' + p + '.webp', import.meta.url).href, pon = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const tactil = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0; document.body.classList.toggle('tactil', matchMedia('(pointer: coarse)').matches);

/* ══════════ Portada ══════════ */
let elegido = personaje(localStorage.getItem(LS + 'pj') || PERSONAJES[Math.floor(Math.random() * PERSONAJES.length)].id).id;   /* al azar si nadie eligió: así una tribu no sale toda igual */
function elegir(id) { elegido = personaje(id).id; localStorage.setItem(LS + 'pj', elegido); const p = personaje(elegido); $('cvPjFoto').src = foto(p.id); $('cvPjNombre').textContent = p.nombre; $('cvPjLema').textContent = p.lema; [...$('cvPjs').children].forEach(b => { const s = b.dataset.id === elegido; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); }); }
PERSONAJES.forEach(p => { const b = el('button'), i = el('img'); b.type = 'button'; b.dataset.id = p.id; i.src = foto(p.id); i.alt = ''; b.append(i, el('b', null, p.nombre), el('small', null, p.lema)); b.addEventListener('click', () => elegir(p.id)); $('cvPjs').append(b); }); elegir(elegido);
$('cvPj').addEventListener('click', () => { $('cvPjCapa').hidden = false; }); $('cvPjListo').addEventListener('click', () => { $('cvPjCapa').hidden = true; }); $('cvComo').addEventListener('click', () => { $('cvComoCapa').hidden = false; }); $('cvComoCerrar').addEventListener('click', () => { $('cvComoCapa').hidden = true; });

/* Ajustes personales: volumen, movimiento, letra y teclas. Se guardan en este equipo, no en las notas */
const aplicarAjustes = () => { document.body.classList.toggle('cv-grande', !!prefs.grande); if (E3) E3.movimiento = prefs.movimiento; document.querySelectorAll('[data-tecla]').forEach(td => { td.textContent = rotulo(td.dataset.tecla); }); };
const verAjustes = () => abrirAjustes($('cvAjCapa'), $('cvAjCard'), { volumen, ponerVolumen, probar: () => sonar.come() }); $('cvAj').addEventListener('click', verAjustes);

/* Mientras se elige el nombre, la escena de la portada (juego/portada.js) se repite detrás de los botones: solo adorno */
let E3 = null, m = null, portada = true, pausado = false, estabaEnPausa = false, ultimo = performance.now(), acum = 0;
const vitrina = crearPortada({ logo: document.querySelector('.cv-logo'), quien: () => elegido, movimiento: () => prefs.movimiento });
const cine = crearCine({ logo: document.querySelector('.cv-logo'), movimiento: () => prefs.movimiento, mudo: estaMudo }); let tibio = 0;   /* con el tráiler puesto, el mundo 3D solo dibuja lo justo para quedar preparado */
const escenaLista = crearEscena($('cvEscena')).then(e => { E3 = e; aplicarAjustes(); }).catch(e => { console.warn('Escena 3D no disponible:', e.message); });
function cuadroPortada(now) { if (!portada) return; const dt = Math.min(0.05, (now - ultimo) / 1000); ultimo = now; cine.cuadro(); if (E3 && !document.hidden && (!cine.activo || tibio < 40)) { if (E3.esc.environment || !E3.foto) tibio++; vitrina.cuadro(E3, dt, now); if (cine.activo) document.querySelector('.cv-logo').classList.remove('cv-tiembla', 'cv-fuera'); } requestAnimationFrame(cuadroPortada); }
window.__cvP = { get t() { return vitrina.t; }, get E3() { return E3; }, vitrina, cine };
requestAnimationFrame(cuadroPortada); alCambiar(() => { aplicarAjustes(); cine.cambia(); }); aplicarAjustes();

/* ══════════ Inicio (la base) y sala ══════════ */
const sesion = await iniciarEvaluacion({ raiz: $('inicio'),
  reglasExtra: 'Avanza, salta y vence a los enemigos. Cada tótem guarda una pregunta: si aciertas, ganas un arma mejor y recuperas vida; si fallas, sigues con la piedra. Si te cansas, descansas unos segundos y vuelves: nunca pierdes preguntas.',
  alAbrirDocente: () => { estabaEnPausa = pausado; pausado = true; }, alCerrarDocente: () => { pausado = estabaEnPausa; ultimo = performance.now(); } });
if (!sesion.tarea) oirSala({ ada: sesion.examen.codigo, curso: sesion.estudiante.curso, prueba: sesion.prueba }).catch(() => {});
const N = sesion.preguntas.length, previo = sesion.estadoGuardado, quien = personaje(previo && previo.personaje || elegido).id;
const sala = sesion.tarea ? null : await entrarSala({ sesion, personaje: quien }), comun = !!(sala && !sala.solo);
await Promise.race([escenaLista, new Promise(r => setTimeout(r, 15000))]);
const respondidas = new Set(sesion.respondidas.map(a => a.pos)), dif = sesion.ajustes.rivales || 'normal', DURA0 = comun ? sala.dura0 || sala.dura || 0 : 0;   /* segundos que eligió el docente; 0 = sin reloj (partida propia, tarea en casa) */
const eligeZ = q => (temasDe(q) ? String(q) : Number(q) || 0), pideZ = (DURA0 && sala.ini && eligeZ(sala.ini.zonas)) || eligeZ(sesion.ajustes.zonas) || (DURA0 ? zonasPorTiempo(DURA0 / 60) : 0), Z = cuantasZonas(N, pideZ);
/* ZL: qué zonas son (para el director de tiempo). ZC: cómo se identifica el recorrido; con temas, también cuáles */
const ZL = temasDe(pideZ) ? listaDe(N, pideZ) : Z, ZC = temasDe(pideZ) ? Z + pideZ : Z;
/* En la sala todos recorren el mismo mundo; fuera de ella, cada partida trae el suyo. Al recargar se conserva */
const llave = comun ? 'S' + sala.id : previo && previo.llave && previo.llave[0] === 'P' ? previo.llave : 'P' + Math.random().toString(36).slice(2, 10);
let st = Object.assign({ personaje: quien, zona: 0, hechos: 0, puntos: 0, racha: 0, vencidos: 0, cansancios: 0, comidas: 0, jefes: 0, tiempoMs: 0, arma: 0, fuerza: 1, final: false, dejo: false }, previo || {});
/* Partida de antes (o de otra sala): se conservan las respuestas y se empieza el recorrido */
if (st.llave !== llave || st.N !== N || st.Z !== ZC || !!st.tramos !== !!DURA0) Object.assign(st, { vio: [], taller: null, feria: null, aldea: null, banco: null, tramos: DURA0 ? [primera(DURA0, N, ZL, !comun)] : null, prov: [], ganado: 0, credito: 0, consejo: false, lectura: { s: 0, n: 0 }, zona: 0, hechos: 0, puntos: comun ? 0 : st.puntos, arma: 0, fuerza: 1, final: false, dejo: false, llegada: 0 }); st.llave = llave; st.N = N; st.Z = ZC;
/* El arma del último jefe se estrena en la siguiente aventura individual, en este equipo. En la sala todos empiezan iguales */
const CASA_ARMA = LS + 'arma', dueño = [sesion.estudiante.curso, sesion.estudiante.completo].join('|'), guardaArma = a => { try { localStorage.setItem(CASA_ARMA, JSON.stringify({ d: dueño, a })); } catch (e) {} };
if (comun) st.extra = 0; else if (st.extra === undefined) { st.extra = 0; try { const v = JSON.parse(localStorage.getItem(CASA_ARMA) || '{}'); if (v.d === dueño && ARMAS[v.a] && v.a > 4) st.extra = v.a; } catch (e) {} }
portada = false; cine.fin(); vitrina.fin(E3); $('portada').hidden = true; $('cvComoCapa').hidden = $('cvPjCapa').hidden = $('cvAjCapa').hidden = true; document.body.classList.remove('en-portada'); $('juego').hidden = false; $('cvFoto').src = foto(quien);

const horaSala = () => (sala.hora() - sala.inicio) / 1000;
m = crearMundo({ N, semilla: llave, zonas: pideZ, nivel: dif, zona: st.zona, hechos: st.hechos, reloj: comun ? horaSala : null, tramos: st.tramos, provisionales: st.prov || [], ganado: st.ganado || 0, credito: st.credito || 0 });
/* Director: al caer cada jefe propone el tamaño de la zona que sigue con el tiempo que queda y el ritmo que lleva la tribu. Vale el primero que llega al servidor */
const dura = () => (DURA0 ? (vista && vista.dura) || sala.dura : 0), quedan = () => (DURA0 ? dura() - horaSala() : Infinity);
const soloJ = () => !comun || (m.compania || 1) < 2;   /* quien juega sin tribu hace los retos entero: se le reserva más tiempo */
if (DURA0) m.propone = z => { const T = m.niveles.map(n => n.totems.length), hechas = Math.min(respondidas.size, ...[...m.otros.values()].filter(o => o.zona >= z - 1).map(o => o.hechos)); return decidir({ dura: dura(), queda: quedan(), pendientes: N - hechas, totems: T.slice(z), corrido: horaSala(), previsto: previstoDe(T.slice(0, z), m.tramos, hechas, retosAntes(DURA0, ZL, z, soloJ())), mercado: retosDesde(DURA0, ZL, z, soloJ()) }); };
Object.assign(m, { puntos: st.puntos, vencidos: st.vencidos, cansancios: st.cansancios, comidas: st.comidas, pisotones: st.pisotones || 0, ayudas: st.ayudas || 0, firmes: st.firmes || 0 }); (st.pinturas || []).forEach(i => m.pinturas.add(i)); (st.vistos || []).forEach(k => m.vistos.add(k)); (st.logrosM || []).forEach(k => m.logrosM.add(k)); Object.assign(m.yo, { arma: st.arma, fuerza: st.fuerza, ener: st.ener ?? ENERGIA }); if (st.extra) m.extra.push(st.extra); if (st.esp && m.arsenal().includes(st.esp)) m.yo.esp = st.esp; if (st.final || st.dejo) m.final = true;
m.segFase = faseFeria(Math.round(DURA0 / 60));
/* El mercado del Río: en la sala el libro lo guarda el servidor; en la partida propia, este equipo */
if (!comun && st.feria && st.feria.P) { m.anota('r', (m.t - st.feria.e).toFixed(1) + ',' + st.feria.P); (st.feria.c || []).forEach((v, n) => v && m.anota('c' + n, v)); m.ev = []; }
m.enTribu = comun;   /* en sala nada se confirma sin el registro de la tribu */
/* La obra del taller sigue donde quedó al recargar; con la tribu, gana lo más nuevo */
if (st.taller && st.taller.z === m.zona && m.nivel.taller) { Object.assign(m.taller, { aporto: !!st.taller.a, tomo: !!st.taller.tomo, filo: +st.taller.filo || 0 }); m.presupuesto = +st.taller.c || 0; m.recupera(st.taller.t); m.ev = []; }
/* Solo en la computadora de pruebas: ?zona=2 empieza en esa zona; lo que quedó atrás se pregunta al final */
{ const z = +new URLSearchParams(location.search).get('zona') - 1; if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !comun && !st.zona && !st.hechos && z > 0 && z < m.niveles.length) { m.irA(z, 99); m.irA(z, m.nivel.totems.length ? m.nivel.totems[0].k : 0); } }
let cerrada = false, terminado = false, mirando = false, enCuenta = comun && sala.salida, totem = null, vista = null, mio = null, red = null, seguir = null, botones = null, listoFinal = false, finT = 0, nota = 0;
const gente = new Map();   /* lugar en la tribu → { nombre, personaje, v } */
/* El préstamo sigue como estaba al recargar. En la sala, la elección la devuelve el servidor */
if (st.banco) { if (!comun && st.banco.p) m.pacta(st.banco.p); m.banco.aporto = !!st.banco.a; m.sumaBanco(+st.banco.g || 0, +st.banco.d || 0, 'yo'); m.ev = []; }
/* La aldea sigue donde quedó al recargar; lo que haya avanzado la tribu se suma */
if (st.aldea && st.aldea.z === m.zona && m.nivel.aldea) { m.aldea.aporto = !!st.aldea.a; m.sumaAldea(+st.aldea.k || 0, 'yo'); m.ev = []; }
const guardar = () => { if (terminado) return; Object.assign(st, { zona: m.zona, tramos: m.tramos, prov: [...m.provisionales], ganado: m.ganado, credito: m.credito, hechos: m.hechos, puntos: m.puntos, vencidos: m.vencidos, cansancios: m.cansancios, comidas: m.comidas, pisotones: m.pisotones, ayudas: m.ayudas, firmes: m.firmes, pinturas: [...m.pinturas], logrosM: [...m.logrosM], vistos: [...m.vistos], arma: m.yo.arma, fuerza: m.yo.fuerza, esp: m.yo.esp, ener: m.yo.ener, taller: m.nivel.taller && m.textoTaller() ? { z: m.zona, t: m.textoTaller(), a: m.taller.aporto, tomo: m.taller.tomo, filo: m.taller.filo, c: m.presupuesto } : null, banco: m.banco.g || m.banco.pacto ? { g: m.banco.g, d: m.banco.d, p: comun || !m.banco.pacto ? '' : m.banco.pacto + '.' + m.banco.quien, a: m.banco.aporto } : null, aldea: m.nivel.aldea && m.aldea.mask ? { z: m.zona, k: m.aldea.mask, a: m.aldea.aporto } : null, feria: !comun && m.libro.r ? { e: m.vaFeria(), P: m.libro.r.P, c: m.libro.c } : null }); sesion.guardarEstado(st); };
const vel = crearVelocidad({ sesion, st, guardar });   /* solo para el ranking, nunca para la nota */

/* ══════════ Controles ══════════ */
const tec = new Set();
const capa = $('cvCapa'), card = $('cvCard'), abierta = () => !capa.hidden, enJuego = () => !abierta() && !pausado && !mirando && !cerrada && !terminado;
addEventListener('keydown', e => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || $('juego').hidden) return;
  if (ajustesAbiertos() || !$('cvComoCapa').hidden) { if (e.code === 'Escape') { $('cvAjCapa').hidden = $('cvComoCapa').hidden = true; } return; }
  if (abierta()) { if (botones && /^(Digit|Numpad)[1-4]$/.test(e.code) && !e.repeat && performance.now() - nota > LEER) { const b = botones[+e.code.slice(-1) - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } } else if (seguir && e.code === 'Enter' && !e.repeat && document.activeElement !== seguir) { e.preventDefault(); seguir.click(); } return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) menu(); return; } const av = AVISOS.indexOf(e.code); if (av >= 0) { if (!e.repeat && enJuego()) gesto(av); return; }   /* nunca 1 a 4: esas responden preguntas */ const k = teclas()[e.code]; if (k && enJuego()) { e.preventDefault(); if (k === 'cambia' || k === 'regresa') { if (!e.repeat) m.cambia(k === 'cambia' ? 1 : -1); } else pulsa(k); } });
addEventListener('keyup', e => { const k = teclas()[e.code]; if (k) suelta(k); }); addEventListener('blur', () => { tec.clear(); traga.clear(); });
$('cvEscena').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && enJuego()) tec.add('ataca'); }); addEventListener('pointerup', e => { if (e.pointerType === 'mouse') tec.delete('ataca'); });
$('cvTactil').querySelectorAll('button').forEach(b => { const k = b.dataset.k, si = e => { e.preventDefault(); if (enJuego()) { pulsa(k); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} } }, no = () => { suelta(k); b.classList.remove('on'); }; b.addEventListener('pointerdown', si); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, no)); b.addEventListener('contextmenu', e => e.preventDefault()); });
/* Cruz del celular, igual que en Desterrado y Megachoque: el pulgar se desliza sin levantarse. Arriba apunta (también en diagonal); abajo solo cuenta si es claro, para no pagar ni soltar madera sin querer */
{ const cruz = $('cvCruz'); let dedo = null; const DIR = { izq: 'izq', der: 'der', arriba: 'apunta', abajo: 'baja' }, marca = L => { for (const d in DIR) { const on = L.includes(d); if (on) tec.add(DIR[d]); else tec.delete(DIR[d]); cruz.querySelector('[data-d=' + d + ']').classList.toggle('on', on); } }, suelta = () => { if (dedo === null) return; dedo = null; marca([]); };
  const lee = e => { if (!enJuego()) return marca([]); const r = cruz.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = r.y + r.height / 2 - e.clientY, X = Math.abs(x), Y = Math.abs(y), L = []; if (Math.hypot(x, y) > r.width * 0.09) { const abajo = y < 0 && Y > X * 1.3; if (X >= Y * 0.6 && !abajo) L.push(x < 0 ? 'izq' : 'der'); if (y > 0 && Y > X * 0.6) L.push('arriba'); if (abajo) L.push('abajo'); } marca(L); };
  cruz.addEventListener('pointerdown', e => { e.preventDefault(); if (dedo !== null) return; dedo = e.pointerId; try { cruz.setPointerCapture(dedo); } catch (x) {} lee(e); }); cruz.addEventListener('pointermove', e => { if (e.pointerId === dedo) lee(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cruz.addEventListener(n, e => { if (e.pointerId === dedo) suelta(); })); cruz.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', suelta); document.addEventListener('visibilitychange', suelta);
  $('cvCambia').addEventListener('pointerdown', () => { if (enJuego()) m.cambia(1); }); }
addEventListener('touchstart', () => document.body.classList.add('tactil'), { once: true, passive: true });
/* Presentación del jefe: cabe en los 2,2 s en que entra y todavía no puede herir a nadie. Saltar la omite, y esa pulsación no cuenta como salto */
const cajaMapa = el('div', 'cv-mapa-exp'); cajaMapa.id = 'cvMapa'; cajaMapa.setAttribute('aria-hidden', 'true'); $('cvVelo').after(cajaMapa);
const mapa = crearMapa(cajaMapa), traga = new Set(); let enFoco = false;
const segFoco = () => (!prefs.movimiento ? 0 : !DURA0 ? 2.1 : dura() <= 17.5 * 60 ? 0 : dura() <= 27.5 * 60 ? 0.95 : dura() <= 37.5 * 60 ? 1.45 : 1.95);
const finFoco = () => { enFoco = false; $('juego').classList.remove('en-foco'); if (E3) E3.enfoca(0); };
function presentaJefe(i) { if (!Array.isArray(st.vio)) st.vio = []; const ya = st.vio.includes(i), s = segFoco(); if (!ya) { st.vio.push(i); guardar(); } if (ya || !s || !E3 || abierta() || pausado || mirando || !m.jefe || m.jefe.acc !== 'entra' || m.yo.cansado || m.yo.burbuja) return; enFoco = true; $('juego').classList.add('en-foco'); E3.enfoca(s); }
let crujeT = 0; /* troncos y poleas suenan al moverse, solo cerca y como mucho cada medio segundo */
function suenaObjetos() { const t = performance.now(), L = m.nivel, x = m.yo.x; if (t - crujeT < 520 || !enJuego()) return; if (L.polea && Math.abs(L.polea.x - x) < 11 && Math.abs(m.izada.v) > 0.35) { crujeT = t; sonar.cuerda(); } else if (L.tronco && Math.abs(L.tronco.x - x) < 9 && Math.abs(m.viga.w) > 0.22) { crujeT = t; sonar.madera(); } }
function repasaFoco() { if (enFoco && (!E3 || !E3.enfocado || !enJuego() || m.yo.cansado || m.yo.burbuja || m.final || !m.jefe || m.jefe.acc !== 'entra' || navigator.onLine === false && comun)) finFoco(); }
const pulsa = k => { if (enFoco && (k === 'salta' || k === 'sube')) { finFoco(); traga.add(k); } if (!traga.has(k)) tec.add(k); }, suelta = k => { traga.delete(k); tec.delete(k); };
const mandos = () => (enFoco ? {} : { x: (tec.has('der') ? 1 : 0) - (tec.has('izq') ? 1 : 0), salta: tec.has('salta') || tec.has('sube') || tec.has('bajar'), ataca: tec.has('ataca'), arriba: tec.has('sube') || tec.has('apunta'), abajo: tec.has('baja') || tec.has('bajar') });
/* Avisos para la tribu: cuatro frases fijas */
function gesto(i) { if (enJuego() && red && m.otros.size && m.gesto(i)) { $('cvGestos').hidden = true; $('cvGestoB').setAttribute('aria-expanded', 'false'); } }
GESTOS.forEach((t, i) => { const b = el('button', null, t); b.type = 'button'; b.dataset.n = AVISOS[i].slice(3); b.addEventListener('click', () => { b.blur(); gesto(i); }); $('cvGestos').append(b); });
$('cvGestoB').addEventListener('click', e => { e.currentTarget.blur(); const g = $('cvGestos'); g.hidden = !g.hidden; e.currentTarget.setAttribute('aria-expanded', String(!g.hidden)); });
const verMudo = () => { $('cvMudo').textContent = estaMudo() ? '🔇' : '🔊'; }; verMudo(); $('cvMudo').addEventListener('click', e => { alternarMudo(); verMudo(); e.currentTarget.blur(); }); $('cvPausa').addEventListener('click', e => { e.currentTarget.blur(); menu(); });

/* Menú: en la sala el mundo sigue; solo se detiene en partidas propias */
function menu() {
  if (!enJuego() || m.final || enCuenta) return; tec.clear(); m.yo.lee = comun; botones = null; card.textContent = ''; card.classList.remove('resp', 'quieta'); const f = el('div', 'cv-menu'), b = (t, c, g) => { const x = el('button', 'ev-btn ' + c, t); x.type = 'button'; x.addEventListener('click', g); f.append(x); return x; }, cierra = () => { capa.hidden = true; seguir = null; m.yo.lee = false; m.yo.inv = Math.max(m.yo.inv, 1.5); ultimo = performance.now(); };
  card.append(el('h2', null, comun ? 'MENÚ · tu tribu sigue jugando' : 'PAUSA')); seguir = b('SEGUIR JUGANDO ▸', 'verde', cierra); b('CÓMO JUGAR', 'azul', () => { $('cvComoCapa').hidden = false; }); b('AJUSTES', 'azul', verAjustes); const faltan = N - respondidas.size;
  if (faltan || comun) b(faltan ? 'DEJAR LA AVENTURA Y RESPONDER LO QUE FALTA (' + faltan + ')' : 'TERMINAR Y VER MI RESULTADO', 'gris', () => { capa.hidden = true; seguir = null; m.yo.lee = false; st.dejo = true; m.final = true; guardar(); }); else b('TERMINAR Y VER MI RESULTADO', 'gris', () => { capa.hidden = true; seguir = null; st.dejo = true; m.final = true; guardar(); });
  f.append(el('p', 'cv-nota', 'Dejar la aventura no baja tu nota: sale solo de tus aciertos.')); card.append(f); capa.classList.remove('vivo'); capa.hidden = false; guardar();
}

/* ══════════ Preguntas ══════════ */
/* Quien venía atacando no responde sin querer: la tarjeta ignora clics, toques y teclas un instante, y SEGUIR no recibe la barra espaciadora al salir */
const LEER = 800; let quietaT = 0, toco = 0; addEventListener('pointerdown', () => { toco = performance.now(); }, true);   /* cuenta dónde empezó el toque, no dónde terminó */ const quieta = ms => { card.classList.add('quieta'); clearTimeout(quietaT); quietaT = setTimeout(() => card.classList.remove('quieta'), ms); };
let abrio = 0;   /* para saber cuánto tarda cada quien en leer y responder (solo decide cuándo empieza el Consejo) */
function abrirPregunta(T) {
  if (abierta() || terminado || cerrada || enCuenta) return; const p = sesion.preguntas.find(x => !respondidas.has(x.pos));
  if (!p) { if (T) { st.racha++; m.listo(T, true, st.racha); avisar('Ya habías respondido todo: el tótem te da su premio.'); guardar(); } return; }
  abrio = performance.now(); $('cvGestos').hidden = true; totem = T; tec.clear(); m.yo.vx = 0; m.yo.lee = true; seguir = null; card.textContent = ''; nota = performance.now(); const ops = el('div', 'cv-ops');
  botones = p.options.map((o, i) => { const b = el('button', 'cv-op'); b.type = 'button'; b.append(el('b', null, 'ABCD'[i]), el('span', null, o)); b.addEventListener('click', e => { if (e.isTrusted && (performance.now() - nota < LEER || (e.detail > 0 && toco < nota + LEER))) return; responder(p, i); }); ops.append(b); return b; });
  card.append(vel.reloj(p.pos), el('h2', null, (T ? 'TÓTEM · ' : st.consejo ? 'CONSEJO DE LA TRIBU · ' : '') + 'PREGUNTA ' + (respondidas.size + 1) + ' DE ' + N), el('p', 'cv-q', p.q), ops); capa.classList.toggle('vivo', !!T && m.otros.size > 0); capa.hidden = false; card.classList.remove('resp'); card.scrollTop = 0; quieta(LEER);
}
function responder(p, i) {
  if (cerrada || terminado || respondidas.has(p.pos)) return; if (quedan() <= 0) { cerrarPartida('reloj'); return; }   /* el plazo se mira aquí mismo, no solo cada medio segundo */
  if (abrio && st.lectura) { st.lectura.s += Math.min(180, (performance.now() - abrio) / 1000); st.lectura.n++; abrio = performance.now(); }
  const r = vel.contar(() => sesion.responder(p.pos, i)); respondidas.add(p.pos); st.racha = r.ok ? st.racha + 1 : 0; st.mejor = Math.max(st.mejor || 0, st.racha); (r.ok ? sonar.acierto : sonar.fallo)();
  botones.forEach((b, k) => { b.disabled = true; if (k === r.correctaIdx) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); }); const T = totem, sube = m.yo.arma < 4, arma = ARMAS[Math.min(4, m.yo.arma + 1)].nombre.toLowerCase();
  card.append(el('p', 'cv-fb' + (r.ok ? '' : ' bad'), r.ok ? '¡Correcto!' + (T ? (sube ? ' Tu nueva arma: ' + arma : ' Ya tienes el arma más fuerte: recuperas toda la vida y la energía') + (st.racha > 1 ? ', con fuerza ' + Math.min(3, st.racha) + ' por tu racha.' : '.') : '') : 'No era esa. La correcta es la ' + 'ABCD'[r.correctaIdx] + '.' + (T ? ' Sigues con la piedra hasta el próximo tótem.' : ''))); if (r.explicacion) card.append(el('p', 'cv-exp', r.explicacion.replace(/\*\*/g, '')));
  /* el premio y los puntos quedan guardados en este mismo instante; el cuerpo espera a que cierre la tarjeta */
  if (T) { m.listo(T, r.ok, st.racha); m.yo.lee = true; } else if (r.ok && (!st.dejo || st.consejo)) m.puntos += 15 + Math.min(3, st.racha) * 2; guardar(); hud();
  const fila = el('div', 'ev-row'); seguir = el('button', 'ev-btn verde', respondidas.size < N ? (m.final ? 'SIGUIENTE ▸' : 'SEGUIR ▸') : m.final ? 'VER MI RESULTADO ▸' : '¡A TERMINAR! ▸'); seguir.type = 'button'; seguir.addEventListener('click', cerrarPregunta); fila.classList.add('cv-sigue'); fila.append(seguir); card.append(fila); { const s = seguir; setTimeout(() => { if (seguir === s && abierta()) s.focus({ preventScroll: true }); }, 1500); } card.classList.add('resp'); card.scrollTop = 0; quieta(450); botones = null; nota = performance.now();
}
function cerrarPregunta() { if (abrio && st.lectura) { st.lectura.r = (st.lectura.r || 0) + Math.min(CONSEJO.explicacion, (performance.now() - abrio) / 1000); abrio = 0; } capa.hidden = true; seguir = null; totem = null; m.yo.lee = false; m.yo.inv = Math.max(m.yo.inv, 1.6); tec.clear(); ultimo = performance.now(); if (m.final) finT = 0.35; }

/* ══════════ Letreros ══════════ */
/* La presentación de un enemigo espera a que se lea el aviso anterior; si tarda más de 7 s, ya no hace falta */
const seVe = id => $(id).classList.contains('show');
const presentar = (t, vale = null, alNo = null, n = 0) => { if (terminado) return; if (n > 17 || (vale && !vale())) { if (alNo) alNo(); return; } if (seVe('cvAviso') || seVe('cvCartel') || abierta()) setTimeout(() => presentar(t, vale, alNo, n + 1), 400); else { avisar(t, 5200); avVale = vale; } };
/* La explicación de un enemigo se retira si ya no está o si se abre una pregunta */
const repasarAviso = () => { if (avVale && (abierta() || !avVale())) { avVale = null; clearTimeout(avT); $('cvAviso').classList.remove('show'); } };
let avT = 0, caT = 0, avVale = null; function avisar(t, ms = 2600) { avVale = null; const a = $('cvAviso'); a.textContent = t; a.classList.add('show'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('show'), ms); }
/* Arsenal: aparece con la primera arma de jefe. Un toque la equipa */
const tocable = () => document.body.classList.contains('tactil'); let arsT = ''; function verArsenal() {
  const L = m.arsenal(), y = m.yo, caja = $('cvArsenal'), [fila, bar] = caja.children; if (caja.hidden !== !L.length) caja.hidden = !L.length; if (!L.length) return; const k = [y.arma, ...L].join();
  if (k !== arsT) { arsT = k; fila.replaceChildren(...[0, ...L].map(a => { const b = el('button'), i = el('img'), n = ARMAS[a || y.arma]; b.type = 'button'; b.dataset.a = a; i.src = new URL('./armas/' + n.id + '.webp', import.meta.url).href; i.alt = ''; b.title = n.nombre + (a ? ' · gasta ' + n.gasta : ' · sin gasto'); b.setAttribute('aria-label', b.title); b.append(i); b.addEventListener('click', () => { b.blur(); if (enJuego()) m.equipa(a); }); return b; })); }
  for (const b of fila.children) { const a = +b.dataset.a; b.classList.toggle('sel', a === y.esp); b.setAttribute('aria-pressed', String(a === y.esp)); b.classList.toggle('no', !!a && y.ener < ARMAS[a].gasta); b.classList.toggle('util', !!a && a === m.debil() && a !== y.esp && !!m.jefe && m.jefe.hp > 0); } pon($('cvArsTecla'), rotulo('cambia')); bar.firstChild.style.width = y.ener / ENERGIA * 100 + '%'; bar.setAttribute('aria-label', 'Energía: ' + y.ener + ' de ' + ENERGIA); }
function cartel(arriba, t, abajo = '', ms = 2600, chico = false) { $('cvCartel').classList.toggle('chico', chico); $('juego').classList.add('titulo'); if (avVale) { avVale = null; $('cvAviso').classList.remove('show'); } const [a, b, c] = $('cvCartel').children; a.textContent = arriba; b.textContent = t; c.textContent = abajo; c.hidden = !abajo; $('cvCartel').classList.add('show'); clearTimeout(caT); caT = setTimeout(() => { $('cvCartel').classList.remove('show'); $('juego').classList.remove('titulo'); }, ms); }
const vidas = Array.from({ length: VIDA }, () => { const i = el('i'); $('cvVida').append(i); return i; }), hitos = [];
/* Con reloj, el largo de las zonas que faltan aún no se sabe: cada zona ocupa la misma parte de la ruta */
function ruta() { let x = 0; const mide = n => (m.tramos ? 1 : n.largo), va = (n, d) => (m.tramos ? d / n.largo : d); m.largos = m.niveles.map(n => { const d = x; x += mide(n); return d; }); m.total = x; m.va = va; hitos.splice(0).forEach(([, u]) => u.remove()); m.niveles.forEach((n, z) => n.totems.forEach(t => { const u = el('u'); u.style.left = 100 * (m.largos[z] + va(n, t.x)) / x + '%'; $('cvRuta').querySelector('span').append(u); hitos.push([t.k, u]); })); }
ruta();
const prog = () => (m.final && !st.dejo ? 1 : Math.min(1, (m.largos[m.zona] + m.va(m.nivel, m.yo.x)) / m.total));
const dichas = {}; let hudT = ''; function hud() {
  const y = m.yo, j = m.jefe, le = letrero(m), k = [le ? le.join() : '', y.brio > 0, Math.ceil(m.taller.filo), y.vida, y.arma, y.esp, y.ener, rotulo('cambia'), m.arsenal().join('-'), y.fuerza, m.puntos, respondidas.size, m.zona, Math.round(prog() * 200), j ? j.hp : '', m.hechos].join(); if (k === hudT) return; hudT = k;
  vidas.forEach((i, q) => i.style.setProperty('--v', Math.max(0, Math.min(1, y.vida - q)) * 100 + '%')); $('cvVida').classList.toggle('poca', y.vida > 0 && y.vida <= 2); $('cvVida').setAttribute('aria-label', 'Vida: ' + y.vida + ' de ' + VIDA); verArsenal(); pon($('cvArma'), ARMAS[y.mano].nombre + (y.brio > 0 ? ' · ¡fuerza extra!' : m.taller.filo > 0 ? ' ×2 · ' + Math.ceil(m.taller.filo) + ' s' : y.fuerza > 1 && !y.esp ? ' · fuerza ' + y.fuerza : '')); pon($('cvPuntos'), String(m.puntos)); pon($('cvPreg'), respondidas.size + ' / ' + N); pon($('cvZona'), 'Zona ' + (m.zona + 1) + ' de ' + m.Z + ' · ' + ZONAS[m.nivel.i].nombre); $('cvAvance').style.width = prog() * 100 + '%'; hitos.forEach(([q, u]) => u.classList.toggle('ya', q < m.hechos));
  const J = $('cvJefe'); J.hidden = !(j && j.hp > 0); if (!J.hidden) { pon(J.firstChild, JEFES[m.nivel.i].nombre); J.querySelector('i').style.width = 100 * j.hp / j.max + '%'; const p = $('cvIdea'); p.hidden = !le; if (le) { pon(p.firstChild, le[0]); pon(p.lastChild, le[1]); if (p.dataset.c !== le[0]) { p.dataset.c = le[0]; p.classList.remove('late'); void p.offsetWidth; p.classList.add('late'); } } }
}

/* ══════════ Tribu en vivo ══════════ */
function alCambiarSala(s) {
  vista = s; if (!s) return; const q = s.eq ? leerLugar(s.eq[sala.yoId]) : null;
  if (q) { mio = q; gente.clear(); for (const j of s.jugadores) { const a = leerLugar(s.eq[j.id]); if (a && a.g === q.g && j.id !== sala.yoId) gente.set(a.s, { nombre: j.nombre, personaje: personaje(j.personaje).id, v: a.v }); }
    if (!red && !m.final && !terminado && !cerrada && !enCuenta) conectar(); }
  const L = s.eq ? puestos(s.jugadores, s.eq) : [], ol = $('cvTribus'); ol.hidden = L.length < 2; if (!ol.hidden) { const ver = L.slice(0, 6); if (mio && !ver.some(t => t.g === mio.g)) { const t = L.find(x => x.g === mio.g); if (t) ver[5] = t; } ol.replaceChildren(...ver.map(t => { const li = el('li', mio && t.g === mio.g ? 'mia' : ''); li.style.setProperty('--c', t.color); li.append(el('span', null, t.pos + '. ' + t.nombre), el('b', null, String(t.puntos))); return li; })); }
}
/* El recorrido va en la dirección: solo comparten mundo quienes tienen las mismas preguntas y zonas */
function conectar() {
  m.compania = 1 + gente.size;   /* la tribu tal como se formó en la sala, estén o no conectados todos */
  red = crearRed({ tribu: mio.g + '-' + N + 'x' + ZC + dif[0] + (DURA0 ? 't' : ''), yo: mio.s, mundo: m, oir: Store.oirArena, guardar: Store.saveArena, reservar: Store.reservarArena, alEntrar: s => { const g = gente.get(s); if (g) avisar(g.nombre + ' se unió a tu tribu', 1800); }, alSalir: s => { const g = gente.get(s); if (g) avisar(g.nombre + ' se desconectó', 1800); } });
  const n = tribu(mio.g); if (gente.size) cartel('TRIBU', n.nombre.toUpperCase(), 'Con ' + [...gente.values()].map(g => g.nombre).join(', '), 3200); }
const NOM = new Map(); let panelT = 0, panel = '';
function nombres() {
  const L = [{ s: 'yo', o: m.yo, t: 'TÚ', v: mio ? mio.v : 0 }, ...[...m.otros.values()].filter(o => o.zona === m.zona).map(o => ({ s: o.s, o, t: (gente.get(o.s) || {}).nombre || 'Compañero', v: (gente.get(o.s) || {}).v || 0 }))], ya = new Set(L.map(q => q.s)); NOM.forEach((d, s) => { if (!ya.has(s)) { d.remove(); NOM.delete(s); } });
  const solo = L.length < 2; for (const q of L) { let d = NOM.get(q.s); if (!d) { d = el('div', q.s === 'yo' ? 'yo' : ''); d.append(el('em'), el('span')); $('cvNombres').append(d); NOM.set(q.s, d); } const o = q.o, ge = o.gestoT > 0 ? GESTOS[o.gesto] : '', em = ge ? ge : q.s === 'yo' && abierta() ? '' : o.lee ? 'respondiendo…' : o.cansado > 0 ? (q.s === 'yo' ? 'descansas ' + Math.ceil(o.cansado) : '¡acércate a ayudar!') : ''; pon(d.firstChild, em); d.classList.toggle('dice', !!ge); pon(d.lastChild, q.t); d.lastChild.hidden = solo; d.lastChild.style.setProperty('--c', CINTAS[q.v]); let [x, y, u] = E3.pantalla(o.x + (o.sx || 0), o.y + 2.05); const W = innerWidth; if (q.s !== 'yo') { let n = 0; for (const p of L) { if (p === q) break; if (Math.abs(p.o.x + (p.o.sx || 0) - o.x - (o.sx || 0)) < 1.7 && Math.abs(p.o.y - o.y) < 0.9) n += p.o.lee || p.o.cansado > 0 ? 1.7 : 1; } y -= n * 24; } d.hidden = Math.abs(u) > 1.05; d.style.transform = 'translate(' + Math.round(Math.max(30, Math.min(W - 30, x))) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)'; }
  if (performance.now() - panelT > 250) { panelT = performance.now(); const c = $('cvTribu'), O = [...m.otros.values()].sort((a, b) => a.s - b.s), k = mio && O.length ? O.map(o => [o.s, Math.round(o.vida), o.lee, o.zona, o.cansado > 0, (gente.get(o.s) || {}).nombre].join()).join(';') : ''; if (k !== panel) { panel = k; c.hidden = !k; if (k) { const t = tribu(mio.g); c.style.setProperty('--c', t.color); c.replaceChildren(el('h3', null, 'Tribu ' + t.nombre), ...O.map(o => { const d = el('div'), i = el('i'); i.style.setProperty('--v', 100 * Math.max(0, o.vida) / VIDA + '%'); d.append(el('span', null, (gente.get(o.s) || {}).nombre || 'Compañero'), o.zona !== m.zona ? el('em', null, 'zona ' + (o.zona + 1)) : o.lee ? el('em', null, 'responde') : i); return d; })); } } }
}

/* ══════════ Lo que pasa en el mundo ══════════ */
let puertaAv = 0; function sucesos() {
  for (const e of m.ev.splice(0)) { const k = e.k, cerca = e.x === undefined || Math.abs(e.x - m.yo.x) < 16; if (E3 && cerca) E3.evento(e, k === 'golpe' ? e.arma : 0);
    if (k === 'tira') { if (cerca) sonar.tira(e.arma, e.de === 'yo' ? 1 : 0.35); } else if (k === 'golpe') { sonar.golpe(e.jefe); if (e.fuerte && !dichas.fuerte) { dichas.fuerte = 1; avisar('¡Esa arma le duele más a este jefe!', 2600); } }
    else if (k === 'arma') { setTimeout(() => { if (!terminado && !cerrada) presentar('¡Nueva arma! ' + ARMAS[e.arma].nombre + '. ' + (tocable() ? 'Tócala abajo para usarla.' : 'Equípala con ' + rotulo('cambia') + '.') + ' ' + ARMAS[e.arma].idea); }, 1500); if (m.zona >= m.Z - 1) guardaArma(e.arma); guardar(); } else if (k === 'equipa') { sonar.equipa(); guardar(); }
    else if (k === 'sinener') { sonar.sinEnergia(); avisar('Sin energía para esa arma: acierta en un tótem o come fruta.', 2200); } else if (k === 'derrota') { if (cerca) sonar.derrota(); } else if (k === 'dolor') sonar.dolor(); else if (k === 'cansado') { sonar.cansado(); avisar(m.otros.size ? 'Te cansaste. Si un compañero se acerca, vuelves más rápido.' : 'Te cansaste: descansa unos segundos y vuelves.'); guardar(); } else if (k === 'levanta') { sonar.levanta(); if (e.ayuda) avisar('¡Tu tribu te levantó!'); }
    else if (k === 'mercado') { if (e.que === 'reactiva' || e.que === 'suelta' || e.que === 'pagada') m.logrosM.add(e.que); const f = FRASES[e.que], t = Array.isArray(f) ? f[e.i] : typeof f === 'function' ? f(e.precio) : f; if (t && !(dichas[e.que + e.i] > (e.que === 'sube' ? 9 : e.que === 'idea' ? 0 : 1))) { dichas[e.que + e.i] = (dichas[e.que + e.i] || 0) + 1; avisar(t, e.que === 'idea' ? 4600 : 3200); } ({ suelta: () => sonar.energia(), sube: () => sonar.alerta(), congela: () => sonar.hielo(), reactiva: () => sonar.energia(), interes: () => sonar.sinEnergia(), pagada: () => sonar.bandera(), prestamo: () => sonar.lista(), fuerza: () => sonar.lista(), abona: () => sonar.come(), rescata: () => sonar.energia() }[e.que] || (() => {}))(); }
    else if (k === 'come') sonar.come(); else if (k === 'carga') sonar.lista(); else if (k === 'salto') sonar.salto(); else if (k === 'doble') sonar.doble(); else if (k === 'caer') sonar.caida(); else if (k === 'chorro') sonar.chorro(); else if (k === 'bala') { if (cerca) sonar.bala(); }
    else if (k === 'pintura') { sonar.pintura(); avisar('Pintura hallada · ' + PINTURAS[e.i], 6500); guardar(); } else if (k === 'gesto') { sonar.gesto(); const o = m.otros.get(e.s); if (o && (o.zona !== m.zona || (E3 && Math.abs(E3.pantalla(o.x, o.y)[2]) > 1))) avisar(((gente.get(e.s) || {}).nombre || 'Tu compañero') + ': ' + GESTOS[e.i], 2200); } else if (k === 'ayudaste') { avisar('¡Ayudaste a ' + ((gente.get(e.s) || {}).nombre || 'tu compañero') + ' a levantarse!', 2200); guardar(); }
    else if (k === 'conoce') { if (e.polea) { const z = m.zona; presentar('La plataforma que pesa más baja y la otra sube. Empuja la cesta de piedras o pide a tu tribu que haga de peso.', () => m.zona === z); } else if (e.banco) { const z = m.zona; presentar(BANCO_IDEA, () => m.zona === z && !m.banco.pacto); } else if (e.aldea) { const z = m.zona; presentar(ALDEA_IDEA, () => m.zona === z && !m.aldea.hecho); } else if (e.tronco) { const z = m.zona; presentar('El tronco se inclina con el peso. Empuja la roca o pide a tu tribu que suba a la otra punta.', () => m.zona === z); } else if (e.liana) { const z = m.zona; presentar('Salta hacia la liana para agarrarte. Balancéate y salta otra vez para soltarte.', () => m.zona === z); } else if (e.feria) { const z = m.zona; presentar(FERIA_IDEA, () => m.zona === z && !m.feria.hecho); } else if (e.taller) { const z = m.zona; presentar(TALLER_IDEA, () => m.zona === z && !m.taller.hecho); } else if (e.paso) { const z = m.zona; presentar(PASO_IDEA, () => m.zona === z && !m.obra.hecho && !m.obra.pago); } else if (e.obst) { const z = m.zona; presentar(OBST[e.obst], () => m.zona === z && !m.jefe); } else presentar(TIPOS_E[e.tipo].idea, () => m.malos.some(q => q.tipo === e.tipo && Math.abs(q.x - m.yo.x) < 14), () => m.vistos.delete(e.tipo)); guardar(); } else if (k === 'polea' || k === 'cesta' || k === 'posa') { if (Math.abs(e.x - m.yo.x) < 12) sonar.cruje(); } else if (k === 'viga' || k === 'toca') { if (Math.abs(e.x - m.yo.x) < 12) sonar.cruje(); } else if (k === 'agarra') { sonar.liana(); if (/liana/.test($('cvAviso').textContent)) $('cvAviso').classList.remove('show'); } else if (k === 'suelta') { if (e.bien) sonar.sueltaLiana(true); else sonar.salto(); } else if (k === 'mirador') { sonar.hito(); avisar(e.alto ? '¡Llegaste al mirador de la polea! 5 puntos.' : e.cima ? '¡Llegaste al saliente escondido del Valle! 5 puntos.' : '¡Encontraste el mirador escondido de la Selva! 5 puntos.', 3200); guardar(); } else if (k === 'tambor') sonar.rebote(); else if (k === 'llama') sonar.llama(); else if (k === 'cruje') { if (Math.abs(e.x - m.yo.x) < 9) sonar.cruje(); } else if (k === 'tapa') { if (cerca) sonar.escudo(); } else if (k === 'frio') { sonar.hielo(); }
    else if (k === 'feria') { const q = e.que, mia = e.s === (m.lugar ?? 0), quien = (gente.get(e.s) || {}).nombre || 'Tu compañero', p = e.cual === undefined ? '' : PRODUCTOS[e.cual].nombre.toLowerCase(), mon = n => n + (n === 1 ? ' moneda' : ' monedas');
      if (q === 'compra') { sonar.moneda(); avisar((mia ? 'Compraste ' : quien + ' compró ') + p + ' por ' + mon(e.precio) + '. Quedan ' + m.feria.saldo + '.', 2800); guardar(); } else if (q === 'bolsa') { sonar.lista(); avisar((mia ? 'Hallaste' : quien + ' halló') + ' 2 monedas más para la tribu.', 2400); guardar(); }
      else if (q === 'sube') { sonar.alerta(); avisar('Los precios subieron. Las mismas monedas ahora compran menos.', 3600); } else if (q === 'nopuede') { sonar.sinEnergia(); avisar('Cuesta ' + mon(e.precio) + ' y quedan ' + m.feria.saldo + '. Busca bolsas de monedas en lo alto.', 3200); } else if (q === 'tarde') avisar('Un compañero compró primero. Revisen lo que falta.', 2400); else if (q === 'red') avisar('La compra no se pudo confirmar. Inténtalo otra vez.', 2600);
      else { sonar.energia(); const z = m.zona; avisar('¡Cesta completa por ' + e.pago + ' monedas! ' + (e.luego > e.pago ? 'Tras la próxima subida costaría ' + e.luego + '. ' : '') + 'La balsa ya está en el río.', 4600); setTimeout(() => presentar('Cuando los precios aumentan y nuestro dinero permanece igual, disminuye nuestro poder adquisitivo.', () => m.zona === z && !m.jefe), 900); guardar(); } }
    else if (k === 'banco') { const q = e.que, P = PRESTAMO, mia = e.quien === 'yo', quien = (gente.get(e.quien) || gente.get(e.s) || {}).nombre || 'Un compañero', mon = n => n + (n === 1 ? ' moneda' : ' monedas');
      if (q === 'aviso') { sonar.alerta(); avisar('Recibimos ' + P.capital + ' monedas ahora. Devolveremos ' + (P.capital + P.interes) + '. Pulsa otra vez para aceptar.', 5200); }
      else if (q === 'pacto') { sonar.energia(); const suyo = e.s !== (m.lugar ?? 0) ? quien + ' eligió por la tribu. ' : ''; avisar(suyo + (e.p === 1 ? 'Recibimos ' + P.capital + ' monedas. Debemos devolver ' + (P.capital + P.interes) + '.' : 'Pagamos ' + P.acceso + ' monedas propias. La pasarela está abierta.'), 4200); guardar(); }
      else if (q === 'bolsa') { sonar.lista(); avisar((mia ? 'Hallaste ' : quien + ' halló ') + mon(P.bolsa) + '. ' + (m.banco.pacto === 1 ? 'Llévalas al depósito.' : 'La tribu tiene ' + m.monedas() + '.'), 2400); guardar(); }
      else if (q === 'devuelve') { sonar.moneda(); if (e.queda) avisar('Disminuye nuestra deuda pendiente. Faltan ' + mon(e.queda) + '.', 3000); guardar(); }
      else if (q === 'faltan') { sonar.sinEnergia(); avisar('Faltan ' + mon(e.n) + ' propias. Busca bolsas en lo alto o pide un préstamo.', 3200); }
      else if (q === 'red') avisar('La elección no se pudo confirmar. Inténtalo otra vez.', 2600);
      else if (q === 'hecho') { if (e.p === 1) sonar.salda(); else sonar.energia(); const z = m.zona; if (e.p === 1) avisar(BANCO_FIN[1], 5600); else presentar(BANCO_FIN[2], () => m.zona === z && !m.jefe); guardar(); } }
    else if (k === 'aldea') { const q = e.que, P = PEDIDOS[e.cual] || {}, quien = e.quien === 'yo' ? '' : ((gente.get(e.quien) || {}).nombre || 'Un compañero');
      if (q === 'toma') { sonar.lista(); const t = e.c < 3 ? 'Un pedido de ' + P.nombre + ': llévalo a su taller.' : 'Llevas ' + P.nombre + '. Entrega el producto a quien lo pidió.'; if (e.c < 3) avisar(t, 2600); else presentar(t, () => m.aldea.lleva === e.c); /* espera su turno: no tapa el anuncio de la demanda */ }
      else if (q === 'recibe') { sonar.energia(); avisar(e.primera ? 'La demanda ha aumentado. Un taller vuelve a producir.' : P.de + ' volvió a producir' + (quien ? ': ' + quien + ' le llevó un pedido.' : '.'), e.primera ? 3800 : 2800); guardar(); }
      else if (q === 'entrega') { sonar.entrega(); avisar(quien ? quien + ' entregó ' + P.nombre + '.' : 'Entregaste ' + P.nombre + '.', 2400); guardar(); }
      else { sonar.energia(); const z = m.zona; avisar('¡La aldea volvió a trabajar! Se abrió un saliente con fruta.', 3600); setTimeout(() => presentar(ALDEA_FIN, () => m.zona === z && !m.jefe), 1200); guardar(); } }
    else if (k === 'taller') { const q = e.que;
      if (q === 'toma') { sonar.lista(); avisar('Madera: llévala a la escalera o al taller.', 2200); } else if (q === 'pone') { sonar.bandera(); if (e.otro) avisar('Tu tribu puso una madera.', 1800); } else if (q === 'retira') { sonar.lista(); avisar('Retiraste una madera: puedes llevarla al otro proyecto.', 2400); }
      else if (q === 'filo') { sonar.equipa(); if (performance.now() - (dichas.taller || -1e5) > 6000) avisar('Herramientas nuevas: golpeas el doble a los enemigos por 40 segundos.', 3000); }
      else { sonar.energia(); dichas.taller = performance.now(); /* primero la renuncia; las herramientas ya se ven arriba */ const z = m.zona; avisar(e.z === 1 ? 'Elegiste un camino más rápido y seguro. Renunciaste a mejorar tus herramientas.' : 'Elegiste mejorar tus herramientas. Renunciaste al atajo.', 4600); setTimeout(() => presentar(COSTO_OP, () => m.zona === z && !m.jefe), 900); guardar(); } }
    else if (k === 'obra') { const q = e.que, quien = e.quien === 'yo' ? 'Pusiste un tronco' : e.quien === 'vecinos' ? 'Una tribu vecina trajo un tronco' : ((gente.get(e.quien) || {}).nombre || 'Un compañero') + ' puso un tronco';
      if (q === 'toma') { sonar.lista(); avisar('¡Un tronco! Llévalo junto al puente.', 2200); } else if (q === 'pone') { sonar.bandera(); avisar(quien + '. ' + (e.faltan === 1 ? 'Falta 1.' : 'Faltan ' + e.faltan + '.'), 2600); } else if (q === 'hecho') { sonar.energia(); avisar('¡Hay competencia! Con otro puente, Don Barrera baja el peaje de 10 frutas a 1.', 5200); guardar(); }
      else if (q === 'paga') { sonar.bandera(); avisar(e.precio > 1 ? 'Pagaste 10 frutas de energía: sin competencia, el precio lo pone él.' : 'Pagaste solo 1 fruta: la competencia bajó el precio.', 4200); } else { sonar.sinEnergia(); avisar('No te alcanza la energía. Busca troncos para el otro puente.', 2800); } }
    else if (k === 'burbuja') { sonar.resorte(); avisar(e.cruza ? 'Este hueco costó: una burbuja te cruza' : 'Una burbuja te lleva con tu tribu', 2200); } else if (k === 'jefe') { presentaJefe(e.i); sonar.rugido(); cartel('¡JEFE!', JEFES[e.i].nombre.toUpperCase(), ['Cuando corra, sáltalo. Al chocar queda mareado: ¡golpea!', 'Aléjate de donde va a caer y salta la onda del suelo.', 'Se infla como los precios: retrocede y espera a que se desinfle.', 'Mira los círculos rojos: ahí cae la nieve.', 'Esquiva las rocas y salta cuando embista.'][e.i], 3400); if (m.arsenal().includes(m.debil())) presentar('A este jefe le duele más: ' + ARMAS[m.debil()].nombre + (tocable() ? '. Tócala abajo.' : '. Cámbiala con ' + rotulo('cambia') + '.'), () => m.jefe && m.jefe.hp > 0 && m.yo.esp !== m.debil()); }
    else if (k === 'vence') { sonar.cae(); setTimeout(() => sonar.vence(), 700); st.jefes = Math.max(st.jefes, m.zona + 1); cartel('¡VICTORIA!', JEFES[e.i].nombre.toUpperCase() + ' CAYÓ', m.zona < m.Z - 1 ? 'Camino libre hacia: ' + ZONAS[m.niveles[m.zona + 1].i].nombre : '¡Cruzaron todo el mundo!', 3600); guardar(); const z = m.zona, sigue = () => m.zona === z && !m.final && !cerrada && !terminado && z < m.Z - 1; setTimeout(() => { if (sigue() && !abierta()) mapa.muestra(m.niveles.map(n => n.i), z + 1, { nombres: ZONAS.map(q => q.id === 'hielo' ? 'Cueva' : q.nombre.split(' ')[0]), cara: 'juego/podio/cara-' + st.personaje + '.webp', quieto: !prefs.movimiento }); }, 3000); setTimeout(() => { if (sigue()) $('cvVelo').classList.add('on'); }, 4500); }
    else if (k === 'zona') { $('cvVelo').classList.remove('on'); mapa.quita(); finFoco(); tec.clear(); if (abierta() && botones && totem) { capa.hidden = true; botones = null; totem = null; vel.interrumpir(); m.yo.lee = false; } cartel('ZONA ' + (e.z + 1), ZONAS[m.niveles[e.z].i].nombre, ZONAS[m.niveles[e.z].i].idea, 3000, true); guardar(); }
    else if (k === 'confirma') guardar(); else if (k === 'plan') { ruta(); hudT = ''; guardar(); }
    else if (k === 'final') { guardar(); st.final = true; if (comun && !st.llegada) st.llegada = Math.max(1, Math.round(horaSala())); if (red) red.ultima(); finT = 2.2; guardar(); } }
  /* puerta: qué se espera */
  const T = m.nivel.totems.find(t => t.k < m.hechos && t.puerta > m.yo.x && t.puerta - m.yo.x < 5 && !m.puerta(t).abierta); { const d = $('cvPuerta'), p = T && !abierta() ? m.puerta(T) : null; d.hidden = !(p && p.faltan && E3); if (!d.hidden) { if (performance.now() - puertaAv > 400) { puertaAv = performance.now(); pon(d, 'Esperando a ' + p.faltan.map(o => (gente.get(o.s) || {}).nombre || 'tu tribu').join(', ') + ' · ' + Math.ceil(p.queda) + ' s'); } const [x, y] = E3.pantalla(T.puerta, 4.6); d.style.transform = 'translate(' + Math.round(Math.max(110, Math.min(innerWidth - 110, x))) + 'px,' + Math.round(Math.max(118, y)) + 'px) translate(-50%,-100%)'; } }
}
/* Monedas de la tribu, lo que falta y cuánto queda para la próxima subida */
function verBanco() { const d = $('cvFeria'), W = m.nivel.banco, B = m.banco, no = !(W && !m.final && !B.hecho && (B.g || B.pacto || m.yo.x < W.borde) && m.yo.x > W.x0 - 1 && m.yo.x < W.x1 + 1) || abierta(); if (d.hidden !== no) d.hidden = no; if (no) return; const n = m.monedas();
  pon(d.firstChild, n + (n === 1 ? ' moneda' : ' monedas')); pon(d.lastChild, B.pide ? 'confirmando' : B.pacto === 1 ? 'Deuda ' + m.deuda() + ' de ' + (PRESTAMO.capital + PRESTAMO.interes) + ' · capital ' + PRESTAMO.capital + ' + intereses ' + PRESTAMO.interes : 'La pasarela cuesta ' + PRESTAMO.acceso); }
function verFeria() { if (m.nivel.banco) return verBanco(); const d = $('cvFeria'), W = m.nivel.feria, F = m.feria, no = !(W && m.libro.r && !F.hecho && !m.final && m.yo.x > W.x0 - 1 && m.yo.x < W.x1 + 1) || abierta(); if (d.hidden !== no) d.hidden = no; if (no) return;
  const L = PRODUCTOS.filter((p, k) => !F.tiene[k]).map(p => p.nombre.toLowerCase()), s = m.subeEn(); pon(d.firstChild, F.saldo + (F.saldo === 1 ? ' moneda' : ' monedas')); pon(d.lastChild, (L.length > 1 ? 'Faltan ' + L.slice(0, -1).join(', ') + ' y ' + L.at(-1) : 'Falta ' + L[0]) + (m.comprando() ? ' · confirmando' : s ? ' · los precios suben en ' + s + ' s' : '')); }
/* Primeros pasos: se borra cuando el jugador ya hizo cada cosa */
const guia = { mover: 0, saltar: 0, lanzar: 0 }; function enseñar(e, dt) { if (st.sabe) return; if (e.x) guia.mover += dt; if (e.salta) guia.saltar += dt; if (e.ataca) guia.lanzar += dt; const L = [], t = document.body.classList.contains('tactil'); if (guia.mover < 0.6) L.push([t ? 'CRUZ' : rotulo('mover', true), 'moverte']); if (guia.saltar < 0.15) L.push([t ? 'SALTAR' : rotulo('salta', true), 'saltar; otra vez en el aire, doble salto']); if (guia.lanzar < 0.1) L.push([t ? 'LANZAR' : rotulo('ataca', true), 'lanzar; mantén y suelta: más fuerte']); const g = $('cvGuia'), k = L.map(q => q[0]).join(); if (g.dataset.k !== k) { g.dataset.k = k; g.hidden = !L.length; g.replaceChildren(...L.map(([a, b]) => { const s = el('span'); s.append(el('kbd', null, a), ' ' + b); return s; })); } if (!L.length) { st.sabe = true; } }

/* ══════════ Reloj de la sala y Consejo de la Tribu ══════════
   Cuando solo queda el tiempo justo para lo pendiente, este estudiante deja la aventura y responde lo que le falta. Su tribu sigue: para ella es
   como si se hubiera desconectado, y lo que llevaba en la mano vuelve a su sitio. Más minutos alargan el plazo, pero no lo devuelven a la aventura */
let aviso5 = false; function vigilaReloj() {
  if (!DURA0 || terminado || cerrada || enCuenta) return; const q = quedan(); if (q <= 0) { cerrarPartida('reloj'); return; }
  if (!aviso5 && q <= 300) { aviso5 = true; if (q > 240 && !m.final) avisar('Quedan 5 minutos de partida.', 3200); } else if (aviso5 && q > 330) aviso5 = false;
  if (!m.final && !abierta() && tocaConsejo(q, N - respondidas.size, st.lectura)) consejo();
  else if (!m.final && abierta() && !botones && !totem && tocaConsejo(q, N - respondidas.size, st.lectura)) { capa.hidden = true; seguir = null; m.yo.lee = false; consejo(); }   /* estaba en el menú */
}
function consejo() {
  mapa.quita(); $('cvVelo').classList.remove('on'); finFoco(); m.zafa(); st.consejo = st.dejo = m.final = listoFinal = true; finT = 2.8; tec.clear(); st.sabe = true; $('cvGuia').hidden = $('cvGestos').hidden = $('cvPuerta').hidden = true; if (red) { red.cerrar(); red = null; } guardar(); sonar.hito();
  cartel('CONSEJO DE LA TRIBU', N - respondidas.size === 1 ? 'TE FALTA 1 PREGUNTA' : 'TE FALTAN ' + (N - respondidas.size) + ' PREGUNTAS', 'La aventura termina aquí: usa el tiempo que queda para responder.', 2700);
}
setInterval(vigilaReloj, 500);

/* ══════════ Cierre ══════════ */
function cerrarPartida(porHora) {
  if (terminado || cerrada) return; if (respondidas.size >= N) { capa.hidden = true; finalizar(); return; }
  vel.interrumpir(); guardar(); cerrada = true; capa.hidden = $('cvAjCapa').hidden = $('cvComoCapa').hidden = true; musica(false); mapa.quita(); finFoco(); tec.clear(); if (red) { red.cerrar(); red = null; }
  if (porHora === 'reloj') { avisoCerrada('Se acabó el tiempo de la partida. Tu avance quedó guardado: respondiste ' + respondidas.size + ' de ' + N + ' preguntas. Todavía no tienes nota; cuando tu docente vuelva a activar el juego, entra con tu nombre y continúas donde ibas.'); sesion.esperarNota(); }
  else if (porHora && sesion.tarea) avisoPlazo(respondidas.size, N); else if (porHora) avisoTiempo(respondidas.size, N);
  else { avisoCerrada('Tu docente cerró la sala. Tu avance quedó guardado: respondiste ' + respondidas.size + ' de ' + N + ' preguntas. Todavía no tienes nota; si tu docente te lo indica, vuelve a entrar con tu nombre y continúas donde ibas.'); sesion.esperarNota(); }
}
async function finalizar() {
  if (terminado) return; if (respondidas.size < N) { abrirPregunta(null); return; }
  guardar(); terminado = true; if (m) m.zafa(); $('cvAjCapa').hidden = $('cvComoCapa').hidden = true; if (red) { red.cerrar(); red = null; } const fin = sala ? sala.terminar() : null;   /* en paralelo: no demora ni condiciona la nota */
  const res = await sesion.terminar({ metricas: { ...vel.metrica(), aventura: m.puntos, jefes: st.jefes, tiempo: Math.round(st.tiempoMs), timeMs: Math.round(st.tiempoMs) } });
  $('juego').hidden = true; musica(false); document.body.classList.add('en-final'); const sg = Math.round(st.tiempoMs / 1000), tx = Math.floor(sg / 60) + ':' + String(sg % 60).padStart(2, '0');
  sesion.mostrarResumen($('final'), res, { titulo: st.final ? '¡CRUZASTE TODO EL MUNDO!' : 'AVENTURA TERMINADA', subtitulo: st.jefes ? 'Venciste a ' + m.niveles.slice(0, st.jefes).map(n => JEFES[n.i].nombre).join(', ').replace(/, ([^,]*)$/, ' y $1') + '.' : 'Respondiste todas las preguntas.',
    datos: [[m.puntos, 'Puntos de aventura'], [st.jefes + ' de ' + Z, 'Jefes vencidos'], vel.activa ? [vel.texto(), 'Tiempo de respuesta'] : [tx, 'Tiempo de aventura']], extras: [['Personaje', personaje(st.personaje).nombre], ['Puntos de aventura', m.puntos], ['Jefes vencidos', st.jefes + ' de ' + Z], ['Enemigos vencidos', m.vencidos], ['Veces que descansó', m.cansancios], ...(vel.activa ? [['Tiempo de respuesta (aciertos)', vel.texto()]] : []), ['Tiempo de aventura', tx]] });
  $('final').append(tarjetaAventura({ armas: m.niveles.slice(0, st.jefes).map(n => ARMAS[5 + n.i]), guardada: st.jefes >= Z, m, st, Z, tribu: !!mio && (gente.size > 0 || m.ayudas > 0) }));
  if (fin) fin.then(s => { tarjetaTribus(s); const t = tarjetaSala(s, sala); if (t) $('final').append(t); }).catch(() => {});
}
function tarjetaTribus(s) { if (!s || !s.eq || !mio) return; const L = puestos(s.jugadores, s.eq); if (L.length < 2) return; const t = el('div', 'ev-card'), ol = el('ol', 'cv-fin-tribus'), listo = s.estado === 'fin' || !s.jugadores.some(j => j.activo && !j.fin); t.append(el('h3', null, listo ? 'Tribus · resultado' : 'Tribus · por ahora')); L.forEach(q => { const li = el('li', q.g === mio.g ? 'mia' : ''); li.style.setProperty('--c', q.color); const a = el('span', null, q.pos + '. ' + q.nombre + ' '); a.append(el('small', null, q.gente.map(j => j.nombre).join(', '))); li.append(a, el('b', null, q.puntos + ' de promedio')); ol.append(li); }); t.append(ol); if (!listo) t.append(el('p', null, 'Todavía hay tribus jugando: los puestos pueden cambiar.')); $('final').append(t); }

/* ══════════ Bucle ══════════ */
function cuadro(now) {
  if (terminado && $('juego').hidden) { nivelSala(0.6); }
  const real = (now - ultimo) / 1000, dt = Math.min(real, 0.1); ultimo = now; const vivo = !pausado && !cerrada && !terminado && !enCuenta && !(mirando && !red);
  if (vivo && !m.final) {
    if (red) red.tic(); const leyendo = abierta(), anda = !leyendo || (comun && (red || totem)); if (anda) { if (!leyendo) st.tiempoMs += dt * 1000; acum = Math.min(acum + dt, 0.12); const e = leyendo || mirando ? {} : mandos(); while (acum >= PASO && !m.final) { acum -= PASO; m.paso(PASO, e); } if (!leyendo) { enseñar(e, dt); const T = m.toca(); if (T) abrirPregunta(T); } } else acum = 0;
  } else acum = 0;
  sucesos(); repasaFoco(); suenaObjetos(); repasarAviso(); if (vivo && m.final && !abierta()) { finT -= dt; if (finT <= 0) { finT = 1; if (!listoFinal) { listoFinal = true; if (respondidas.size < N) avisar('Ahora responde lo que te falta: ' + (N - respondidas.size)); } finalizar(); } }
  if (E3 && !terminado) { E3.render(m, dt, { yo: { personaje: st.personaje, v: mio ? mio.v : 0 }, gente, celebra: m.final && !st.dejo }); nombres(); verFeria(); { const pagar = m.puedePagar(), hace = m.hace(), no = !(m.yo.suelo && (m.yo.sobre || pagar || hace)) || abierta(); if (no) tec.delete('bajar'); $('cvBajar').hidden = no; $('cvCambia').hidden = !m.arsenal().length; if (no) pon($('cvBajar'), 'USAR'); else pon($('cvBajar'), pagar ? 'PAGAR ' + m.precio() : hace ? hace.que.toUpperCase() : 'BAJAR'); $('cvBajar').classList.toggle('largo', $('cvBajar').textContent.length > 6); const c = $('cvPagar') || {}; c.hidden = !(pagar || hace) || abierta() || !E3 || tocable();   /* en celular ya está el botón PAGAR */ if (!c.hidden) { pon(c, hace && hace.que === 'comprar' ? 'Pulsa S o ↓ para comprar ' + PRODUCTOS[hace.k].nombre.toLowerCase() + ' por ' + hace.precio : hace && m.nivel.banco ? 'Pulsa S o ↓ para ' + { pedir: 'pedir el préstamo', aceptar: 'aceptar el préstamo', pagar: 'pagar ' + PRESTAMO.acceso + ' monedas', devolver: 'devolver monedas' }[hace.que] : hace ? 'Pulsa S o ↓ para ' + hace.que + ' una madera' + (hace.z === 1 ? (hace.que === 'poner' ? ' en la escalera' : ' de la escalera') : hace.que === 'poner' ? ' en el taller' : ' del taller') : 'Pulsa S o ↓ para pagar ' + m.precio() + (m.precio() > 1 ? ' frutas' : ' fruta') + ' de energía'); const [x, y] = E3.pantalla(hace ? m.yo.x : m.nivel.paso.borde - 2, hace && m.nivel.banco ? 4.4 : hace && hace.que === 'comprar' ? m.yo.y + 3.75 : 2.9); c.style.transform = 'translate(' + Math.round(Math.max(150, Math.min(innerWidth - 150, x))) + 'px,' + Math.round(Math.max(118, y)) + 'px) translate(-50%,-100%)'; } } $('cvGestoB').hidden = !(red && m.otros.size); if ($('cvGestoB').hidden) $('cvGestos').hidden = true; } hud(); $('cvGira').classList.toggle('show', innerHeight > innerWidth);
  nivelSala(pausado ? 0 : abierta() ? 0.5 : 1); musica(!pausado && !cerrada && !terminado && !musicaSala(), m.nivel.i, !!m.jefe && m.jefe.hp > 0); if (!terminado) requestAnimationFrame(cuadro);
}
document.addEventListener('visibilitychange', () => { tec.clear(); if (!document.hidden) ultimo = performance.now(); else guardar(); }); addEventListener('pagehide', guardar); setInterval(() => { if (!terminado && !cerrada && !document.hidden) guardar(); }, 10000);

/* ══════════ Arranque ══════════ */
window.__cv = { mapa, get enFoco() { return enFoco; }, get m() { return m; }, sesion, sala, st, respondidas, tec, get red() { return red; }, get mio() { return mio; }, get gente() { return gente; }, get terminado() { return terminado; }, get cerrada() { return cerrada; }, get E3() { return E3; }, get vista() { return vista; }, abrirPregunta };
if (!m.final) m.ev.push({ k: 'zona', z: m.zona }); requestAnimationFrame(t => { ultimo = t; requestAnimationFrame(cuadro); }); sesion.alCerrarse(() => cerrarPartida(true));
if (sala) { relojSala(sala, $('cvReloj')); if (st.final && !st.llegada && sala.llegadaPrevia) st.llegada = sala.llegadaPrevia; sala.alCambiar(alCambiarSala); sala.alCerrarse(() => cerrarPartida(false)); sala.mover(() => ({ lugar: m.zona, dx: 0, dy: 0, puntos: m.puntos, prog: prog(), llegada: respondidas.size >= N ? st.llegada || 0 : 0 })  /* con preguntas sin responder todavía no ha llegado: si no, la sala se cerraría con una pregunta abierta */, dormirOculto);
  podioEnJuego({ sala, ada: sesion.examen.titulo || '', curso: sesion.estudiante.curso, vel, jugando: () => !terminado && !cerrada, ocupado: () => abierta(), alAbrir() { mirando = true; tec.clear(); }, alCerrar() { mirando = false; ultimo = performance.now(); } }); }
if (enCuenta) { hud(); await salidaComun(sala, x => (x === 'ya' ? sonar.hito : sonar.energia)()); enCuenta = false; tec.clear(); ultimo = performance.now(); if (vista) alCambiarSala(vista); }
if (previo && respondidas.size) avisar('Continúas donde ibas: ' + respondidas.size + ' de ' + N + ' preguntas.');

/* ══════════════════════════════════════════════════════════════════════════
   Configuración del juego. Es el ÚNICO archivo de la base que cambia de un
   juego a otro (además del juego en sí).

   Datos en Firebase (rama kart_economia, la única con reglas abiertas):
   · Compartidos por todos los juegos: bancos/, nominas/, nominas_activo,
     docente/claveHash  → un banco Aiken, una nómina y una clave sirven para todos.
   · Propios de cada juego: juegos/<JUEGO.id>/{notas, ajustes, activa, curso_activo}
   ══════════════════════════════════════════════════════════════════════════ */

import { repartir } from '../juego/tribus.js';
import { DURACIONES, MINUTOS_DEFECTO, COMBINACIONES, estimar } from '../juego/sesion.js';
const FIG = ['roco', 'uma', 'tuga', 'kiru', 'brasa', 'lago'];
export const JUEGO = {
  id: 'cavernomia',          /* minúsculas y guiones; nunca cambiarlo con notas guardadas */
  titulo: 'Cavernomía',
  subtitulo: 'Economía IB',
  rankingMax: 10,
  maxPreguntas: 20,
  tareas: true,   /* tareas para la casa, con fecha de inicio y de fin (base/tareas.js) */
  palabraJugador: 'cavernícola',
  palabraJugadores: 'cavernícolas',
  /* Sala en línea: tribus de hasta 5 que se ven en vivo. Sin punto extra: la nota sale solo de los aciertos */
  sala: { orden: 'puntos', reloj: 'visible', adelanto: 7000, rotulo: 'Vas', valor: j => j.puntos + (j.puntos === 1 ? ' punto' : ' puntos'), detalle: j => j.puntos + (j.puntos === 1 ? ' punto' : ' puntos'),
    equipos: repartir,
    /* El docente elige los minutos al abrir la sala; el recorrido se ajusta solo (juego/sesion.js) */
    tiempos: { campos: [{ clave: 'min', etiqueta: '3 · Duración de la partida', opciones: DURACIONES.map(m => [m, m + ' minutos']), defecto: MINUTOS_DEFECTO }],
      calcular: (v, a, preguntas) => estimar(v.min, preguntas, a.zonas) },
    regla: 'Juegan en tribus de hasta cuatro, armadas al azar. Toda la tribu se ve en la misma pantalla y cruza unida: responde en los tótems, vence a los enemigos y derriba al jefe de cada zona. Gana la tribu con mejor promedio de puntos. La nota sale solo de los aciertos.',
    podio: { dir: 'juego/podio/', figuras: FIG.concat(...[1, 2, 3, 4].map(c => FIG.map(p => p + '-' + c))),   /* «roco-2»: Roco con otra cinta */
      nombres: { roco: 'Roco', uma: 'Uma', tuga: 'Tuga', kiru: 'Kiru', brasa: 'Brasa', lago: 'Lago' } } },
  metricas: [
    { clave: 'respuesta', etiqueta: 'Tiempo de respuesta', formato: 'tiempo', orden: 'asc' },   /* solo de los aciertos; nunca toca la nota */
    { clave: 'aventura', etiqueta: 'Puntos de aventura', formato: 'numero', orden: 'desc' },
    { clave: 'jefes', etiqueta: 'Jefes vencidos', formato: 'numero', orden: 'desc' }
  ],
  ajustesExtra: [
    { clave: 'velocidad', etiqueta: 'Velocidad de respuesta en el ranking (no afecta la nota)', opciones: [['60', 'Cuenta, máximo 60 s por pregunta'], ['90', 'Cuenta, máximo 90 s por pregunta'], ['120', 'Cuenta, máximo 2 min por pregunta'], ['180', 'Cuenta, máximo 3 min por pregunta'], ['no', 'No cuenta']], defecto: '90' },
    { clave: 'zonas', etiqueta: 'Zonas del recorrido, cada una con su jefe. Elegir temas cambia los escenarios y sus retos, no las preguntas: esas salen del tema de evaluación', opciones: [['auto', 'Automático: 3 a 5 según el tiempo de la sala o las preguntas'], ['2', '2 zonas: recorrido corto'], ['3', '3 zonas'], ['4', '4 zonas'], ['5', '5 zonas'], ...COMBINACIONES.map(([v, t]) => [v, 'Temas: ' + t])], defecto: 'auto' },
    { clave: 'rivales', etiqueta: 'Dificultad de enemigos y jefes (no cambia las preguntas ni la nota)', opciones: [['suave', 'Suave'], ['normal', 'Normal'], ['dificil', 'Difícil']], defecto: 'normal' }
  ]
};

export const FIREBASE_DB_URL_REAL = 'https://coevaluacionhistoria-default-rtdb.firebaseio.com';
export const FIREBASE_ROOT = 'kart_economia';

/* Huella SHA-256 de la clave por defecto del panel. Si el docente cambió la clave
   (pestaña CLAVE, en cualquier juego), vale la del servidor, que es compartida. */
export const TEACHER_KEY_HASH = '7e1d67c1260f8592ee80e0eac8535a2b2aee7c80a92f9be791b7d4acbda7b699';

/* ?db=<url> solo en localhost, para probar con qa/fake-firebase.py sin tocar datos reales */
const LOCAL = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const FIREBASE_DB_URL = (LOCAL && new URLSearchParams(location.search).get('db')) || FIREBASE_DB_URL_REAL;

/* Prefijo de todo lo que se guarda en el navegador: cada juego del mismo sitio
   (digitalenjuegos-bit.github.io) tiene el suyo y no se mezclan. */
export const LS = 'eco_' + JUEGO.id + '_';
/* La sesión del docente sí se comparte entre juegos y con el kart: misma clave, misma pestaña. */
export const SESSION_KEY = 'kart_docente_sesion';
export const LEVELS = ['1BGU', '2BGU', '3BGU'];

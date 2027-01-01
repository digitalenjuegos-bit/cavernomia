/* Sesiones adaptables: cuánta aventura cabe en el tiempo que eligió el docente. Solo cuentas: sin pantalla, sin red y sin notas.
   Los perfiles son supuestos de diseño, no mediciones de estudiantes. Todo lo que se puede ajustar está en este primer bloque. */
export const DURACIONES = [15, 20, 25, 30, 35, 40, 45], MINUTOS_DEFECTO = 30;
export const PERFILES = { rapido: { recorrido: 1.5, pregunta: 25 }, medio: { recorrido: 2.5, pregunta: 40 }, lento: { recorrido: 3.5, pregunta: 60 } };
/* Consejo de la Tribu: 45 s por pregunta pendiente más 30 de margen. A quien lee despacio se le reserva lo que de verdad tarda, hasta 90 s */
export const CONSEJO = { porPregunta: 45, margen: 30, tope: 90, holgura: 1.1, explicacion: 12 };
/* Ritmo del robot de pruebas (qa/duracion.mjs): segundos por metro, pelea con el jefe y cambio de zona; y metros de cada pieza.
   La exploración ya va dentro del multiplicador de cada perfil: no se suma aparte para no contarla dos veces */
export const ROBOT = { metro: 0.158, jefe: 32, cambio: 6, inicio: 13, tramo: 15, totem: 9 };
/* Tramos antes de cada tótem. porZona: ninguna zona pasa de ese total, para que no se haga eterna ni pese en los equipos */
export const TRAMOS = { max: 14, porZona: 28 }, USO = 0.85, RITMO_MIN = 0.6, RITMO_MAX = 1.5;

export const zonasPorTiempo = min => (min < 20 ? 3 : min < 30 ? 4 : 5);
export const tamano = n => (n <= 2 ? 'corta' : n <= 4 ? 'normal' : 'larga');
export const topeTramos = totems => Math.max(1, Math.min(TRAMOS.max, Math.floor(TRAMOS.porZona / Math.max(1, totems))));
export const tramosValidos = (n, totems) => Number.isInteger(n) && n >= 1 && n <= topeTramos(totems);
/* El candado de la clase se cierra a los 45 exactos. De ahí salen los 9 s de la salida, 30 para guardar y cerrar, y 6 por si la red tarda al empezar */
export const segundosDe = min => Math.min(min * 60, 45 * 60 - 45);
/* La carrera contra los precios (Río de la Inflación): segundos de cada fase según los minutos elegidos; 0 = sin reloj.
   El Río solo sale con 4 o 5 zonas y es siempre la tercera. Al presupuesto de tiempo se le suman fase y media: lo que tarda una tribu media en completar la cesta */
export const faseFeria = min => (!min ? 16 : min < 20 ? 12 : min < 30 ? 15 : 20);
export const MERCADO_FASES = 1.5, RIO = 2, mercadoDe = (dura, Z) => (Z >= 4 ? faseFeria(Math.round(dura / 60)) * MERCADO_FASES : 0);
/* La aldea congelada (Cueva de la Recesión): segundos que se le reservan, según la duración; solo = quien juega sin tribu hace las seis entregas. La Cueva solo sale con 5 zonas y es la cuarta */
export const CUEVA = 3, aldeaDe = (dura, Z, solo = false) => { const min = Math.round(dura / 60), k = min < 20 ? 0 : min < 30 ? 1 : min < 40 ? 2 : 3; return Z < 5 ? 0 : (solo ? [60, 90, 130, 115] : [40, 50, 75, 100])[k]; };
/* El préstamo del volcán: el Volcán es siempre la última zona a partir de tres */
export const deudaDe = (dura, Z) => { const min = Math.round(dura / 60); return Z < 3 ? 0 : min < 20 ? 35 : min < 30 ? 50 : min < 40 ? 70 : 100; };
/* Lo que cuestan los retos que faltan al entrar en la zona z, y lo que ya se gastó en los de antes */
export const retosDesde = (dura, Z, z, solo = false) => (z <= RIO ? mercadoDe(dura, Z) : 0) + (z <= CUEVA ? aldeaDe(dura, Z, solo) : 0) + (z < Z ? deudaDe(dura, Z) : 0), retosAntes = (dura, Z, z, solo = false) => retosDesde(dura, Z, 0, solo) - retosDesde(dura, Z, z, solo);
const reparto = (N, Z) => Array.from({ length: Z }, (_, i) => Math.floor(N / Z) + (i < N % Z ? 1 : 0));
export const zonasDe = (N, pide, min) => Math.max(1, Math.min(5, N, Number(pide) || zonasPorTiempo(min)));
/* Segundos de robot de una zona con n tramos antes de cada tótem (las dos primeras llevan un reto: su primer tótem tiene 2 como mínimo) */
export const robotZona = (totems, n) => ROBOT.metro * (ROBOT.inicio + totems * (ROBOT.totem + n * ROBOT.tramo)) + ROBOT.jefe + ROBOT.cambio;

/* Director: tramos por tótem de la próxima zona. totems = los de cada zona que falta, empezando por ella.
   corrido y previsto: segundos que lleva la tribu y los que debía llevar; con eso se ajusta a su ritmo real */
export function decidir({ dura, queda, pendientes, totems, corrido = 0, previsto = 0, mercado = 0 }) {
  const ritmo = Math.max(RITMO_MIN, Math.min(RITMO_MAX, (corrido + 120) / (previsto + 120))), P = PERFILES.medio, suma = totems.reduce((a, b) => a + b, 0);
  const libre = queda - (1 - USO) * dura - (pendientes * P.pregunta + mercado) * ritmo, fijo = totems.reduce((a, t) => a + robotZona(t, 0), 0), n = (libre / (P.recorrido * ritmo) - fijo) / (ROBOT.metro * ROBOT.tramo * suma);
  return Math.max(1, Math.min(topeTramos(totems[0]), Math.round(n)));
}
export const primera = (dura, N, Z, solo = false) => decidir({ dura, queda: dura, pendientes: N, totems: reparto(N, Z), mercado: retosDesde(dura, Z, 0, solo) });
/* Lo que debía llevar la tribu: zonas ya cruzadas, con sus tramos, y preguntas respondidas */
export const previstoDe = (totems, tramos, respondidas, mercado = 0) => mercado + totems.reduce((a, t, z) => a + robotZona(t, tramos[z] || 1) * PERFILES.medio.recorrido, 0) + respondidas * PERFILES.medio.pregunta;

/* Segundos que se guardan para responder lo que falta. lectura = { s, n, r }: segundos hasta responder, respuestas, y segundos mirando la explicación (con tope: quedarse en ella no adelanta el Consejo) */
export function reserva(pendientes, lectura = null) {
  const suyo = lectura && lectura.n >= 2 ? (lectura.s + (lectura.r || 0)) / lectura.n * CONSEJO.holgura : 0;
  return pendientes * Math.max(CONSEJO.porPregunta, Math.min(CONSEJO.tope, suyo)) + CONSEJO.margen;
}
export const tocaConsejo = (queda, pendientes, lectura) => pendientes > 0 && queda <= reserva(pendientes, lectura);

/* Cuánto necesita como mínimo un perfil: sus preguntas y el recorrido más corto. Se fija antes de simular */
export const minimo = (N, Z, perfil = 'medio') => { const p = PERFILES[perfil]; return N * p.pregunta + p.recorrido * reparto(N, Z).reduce((a, t) => a + robotZona(t, 1), 0) + (Z >= 4 ? faseFeria(15) * MERCADO_FASES : 0) + aldeaDe(900, Z) + deudaDe(900, Z); };
export const viable = (min, N, Z, perfil = 'medio') => minimo(N, Z, perfil) <= segundosDe(min);

/* Para el panel docente: lo que se espera de la partida y el aviso si no alcanza. Nunca cambia lo que eligió el docente */
export function estimar(min, N, pide) {
  const dura = segundosDe(min), Z = zonasDe(N, pide, min), T = reparto(N, Z), n = primera(dura, N, Z), P = PERFILES.medio, total = N * P.pregunta + retosDesde(dura, Z, 0) + P.recorrido * T.reduce((a, t) => a + robotZona(t, Math.min(n, topeTramos(t))), 0), m = s => Math.max(1, Math.round(s / 60));
  let aviso = '';
  if (reserva(N) >= dura) aviso = 'Con ' + N + ' preguntas en ' + min + ' minutos casi no habrá aventura: el tiempo se va en responder. Usa menos preguntas o más minutos.';
  else if (!viable(min, N, Z)) aviso = 'El tiempo es corto para ' + N + ' preguntas y ' + Z + ' zonas: muchas tribus no llegarán al final del recorrido. Cuando quede el tiempo justo, cada estudiante pasará a responder lo que le falte. Usa menos preguntas, menos zonas o más minutos.';
  else if (!viable(min, N, Z, 'lento')) aviso = 'Quienes leen despacio pueden no llegar al último jefe. Cuando quede el tiempo justo, pasarán a responder lo que les falte.';
  /* inicial: queda escrito en la sala al abrirla; quien entra tarde arma el mismo recorrido aunque hayan cambiado el reloj o los ajustes */
  return { dura, Z, n, total, aviso, inicial: { zonas: Z }, texto: 'La partida dura como máximo ' + min + ' minutos' + (min === 45 ? ' (44:15 de juego; el resto es para salir, guardar y cerrar)' : '') + ', con ' + Z + (Z === 1 ? ' zona' : ' zonas') + ' de recorrido ' + ({ corta: 'corto', normal: 'normal', larga: 'largo' })[tamano(n)] + '.' + (total < dura * 0.6 && !aviso ? ' Con ' + N + ' preguntas, la mayoría terminaría antes, cerca del minuto ' + m(total) + '.' : '') };
}

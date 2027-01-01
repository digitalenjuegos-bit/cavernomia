/* Sonidos propios, sintetizados con Web Audio (sin archivos). */
import { LS } from '../base/config.js';

/* Volúmenes aparte para música y efectos (0 a 1), guardados en este equipo */
const VOLS = (() => { try { return { musica: 1, efectos: 1, ...JSON.parse(localStorage.getItem(LS + 'vol') || '{}') }; } catch (e) { return { musica: 1, efectos: 1 }; } })();
export const volumen = q => VOLS[q];
export function ponerVolumen(q, v) { VOLS[q] = Math.max(0, Math.min(1, +v || 0)); localStorage.setItem(LS + 'vol', JSON.stringify(VOLS)); if (saleM) saleM.gain.value = mudo ? 0 : VOLS.musica; if (saleE) saleE.gain.value = VOLS.efectos; }
let saleE = null; const efectos = c => { if (!saleE) { saleE = c.createGain(); saleE.gain.value = VOLS.efectos; saleE.connect(c.destination); } return saleE; };
let ctx = null, mudo = localStorage.getItem(LS + 'mudo') === '1';
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); ctx.addEventListener('statechange', () => { if (ctx.state === 'running') listosM.forEach(f => f()); }); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
addEventListener('pointerdown', () => ac(), { once: true, capture: true });
addEventListener('keydown', () => ac(), { once: true, capture: true });
export const estaMudo = () => mudo;
export function alternarMudo() { mudo = !mudo; if (saleM) saleM.gain.value = mudo ? 0 : VOLS.musica; localStorage.setItem(LS + 'mudo', mudo ? '1' : '0'); return mudo; }
function tono(f, dur, { tipo = 'sine', vol = 0.15, a = 0, fin = null, mus = false } = {}) {
  const c = ac(); if (!c || mudo) return;
  const t = c.currentTime + a, o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (fin) o.frequency.exponentialRampToValueAtTime(fin, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(mus ? salidaSonido().a : efectos(c)); o.start(t); o.stop(t + dur + 0.02);
}
/* Música de fondo: un bucle alegre y suave, más rápido en las etapas altas */
let musicaT = null, paso = 0;
/* Una melodía por zona (0 = silencio), con su bajo, su timbre y su paso */
const TEMAS = [   /* por identidad: Valle, Selva, Río, Cueva, Volcán. p = percusión: 1 madera, 2 tambor, 3 tambor hondo; j = tono de su jefe */
  { m: [523, 0, 784, 659, 587, 0, 880, 698, 523, 659, 784, 0, 988, 784, 659, 587], b: [131, 131, 175, 175, 147, 147, 196, 196], o: 'triangle', t: 275, p: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0], j: 1 },
  { m: [440, 0, 523, 587, 0, 659, 587, 523, 440, 0, 392, 440, 523, 0, 440, 0], b: [110, 165, 110, 165, 98, 147, 110, 165], o: 'triangle', t: 230, p: [2, 0, 1, 2, 0, 1, 2, 0, 2, 0, 1, 2, 0, 2, 1, 1], j: 0.94 },
  { m: [587, 740, 880, 740, 988, 880, 740, 587, 659, 784, 988, 784, 1109, 988, 784, 659], b: [147, 147, 147, 220, 165, 165, 220, 220], o: 'sine', t: 215, p: [2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 1, 1], j: 1.06 },
  { m: [988, 0, 0, 784, 0, 740, 0, 0, 880, 0, 0, 740, 0, 659, 0, 0], b: [82, 82, 98, 98, 110, 110, 123, 123], o: 'sine', t: 300, p: [], j: 0.89 },
  { m: [330, 330, 392, 330, 466, 440, 392, 330, 330, 330, 392, 494, 466, 392, 349, 311], b: [82, 82, 82, 87, 82, 82, 98, 87], o: 'triangle', t: 195, p: [3, 0, 0, 3, 3, 0, 2, 0, 3, 0, 0, 3, 3, 0, 2, 2], j: 0.84 }];
let tenso = false, tema = TEMAS[0], pide = TEMAS[0], sube = 1;
const MEL_T = [440, 523, 659, 523, 440, 523, 698, 523, 415, 494, 659, 494, 415, 494, 622, 494];   /* con el jefe: en menor y más rápida, en el tono de su zona */
const golpeP = q => (q === 1 ? tono(920, 0.045, { mus: true, tipo: 'triangle', vol: 0.03, fin: 700 }) : q === 2 ? tono(170, 0.12, { mus: true, tipo: 'sine', vol: 0.07, fin: 80 }) : tono(96, 0.22, { mus: true, tipo: 'sine', vol: 0.11, fin: 42 }));
/* zona = identidad del tema (nivel.i), nunca su posición. Hay un solo reloj: las pistas no se montan. El tema cambia al empezar un compás y entra poco a poco */
export function musica(on, zona = 0, final = false) {
  pide = TEMAS[zona] || TEMAS[0]; if (!musicaT || final !== tenso) { tenso = final; tema = pide; sube = Math.min(sube, 0.45); }
  if (!on) { clearTimeout(musicaT); musicaT = null; sube = 0.2; return; }
  if (musicaT) return;
  const tic = () => { if (pide !== tema && paso % 4 === 0) { tema = pide; sube = 0.3; } sube = Math.min(1, sube + 0.09);
    if (!mudo) { const f = (tenso ? MEL_T : tema.m)[paso % 16]; if (f) tono(tenso ? f * tema.j : f, tenso ? 0.16 : 0.2, { mus: true, tipo: tenso ? 'triangle' : tema.o, vol: (tenso ? 0.04 : 0.025) * sube }); if (paso % 2 === 0) tono(tema.b[(paso / 2) % 8], 0.3, { mus: true, tipo: 'sine', vol: 0.05 * sube }); const q = tenso ? [3, 0, 2, 0][paso % 4] : tema.p[paso % 16]; if (q) golpeP(q); }
    paso++; musicaT = setTimeout(tic, tenso ? 135 : tema.t); };
  tic();
}
export const musicaAhora = () => ({ zona: TEMAS.indexOf(tema), tenso, suena: !!musicaT, paso });
export const sonar = {
  hito() { [659, 880, 1175, 1568].forEach((f, i) => tono(f, 0.12, { tipo: 'square', vol: 0.05, a: i * 0.06 })); },
  salto() { tono(330, 0.14, { tipo: 'square', vol: 0.05, fin: 660 }); },
  aterrizar() { tono(140, 0.07, { tipo: 'triangle', vol: 0.1 }); },
  sinEnergia() { tono(200, 0.12, { tipo: 'sawtooth', vol: 0.05, fin: 120 }); },
  energia() { tono(880, 0.06, { tipo: 'square', vol: 0.04 }); tono(1320, 0.1, { tipo: 'square', vol: 0.04, a: 0.05 }); },
  caida() { tono(600, 0.5, { tipo: 'triangle', vol: 0.1, fin: 120 }); },
  crujir() { tono(160, 0.25, { tipo: 'sawtooth', vol: 0.06, fin: 60 }); },
  etapa() { [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.14, { tipo: 'triangle', vol: 0.12, a: i * 0.08 })); },
  acierto() { [523, 659, 784].forEach((f, i) => tono(f, 0.16, { tipo: 'triangle', vol: 0.14, a: i * 0.09 })); },
  fallo() { tono(330, 0.18, { tipo: 'triangle', vol: 0.12 }); tono(247, 0.3, { tipo: 'triangle', vol: 0.12, a: 0.15 }); },
  doble() { tono(520, 0.12, { tipo: 'square', vol: 0.05, fin: 1040 }); tono(1040, 0.1, { tipo: 'triangle', vol: 0.06, a: 0.05 }); },
  alerta() { [880, 880, 880].forEach((f, i) => tono(f, 0.09, { tipo: 'square', vol: 0.05, a: i * 0.16 })); },
  rafaga() { tono(260, 1.4, { tipo: 'sawtooth', vol: 0.03, fin: 620 }); tono(390, 1.4, { tipo: 'triangle', vol: 0.05, fin: 180, a: 0.2 }); },
  rayo() { tono(1400, 0.16, { tipo: 'sawtooth', vol: 0.06, fin: 90 }); tono(70, 0.7, { tipo: 'sawtooth', vol: 0.08, fin: 32, a: 0.04 }); this.trueno(); },
  hielo() { [1568, 1976, 2637].forEach((f, i) => tono(f, 0.2, { tipo: 'triangle', vol: 0.06, a: i * 0.07 })); },
  latido(d = 3) { const v = 0.12 + 0.12 * Math.max(0, 1 - d / 6); tono(62, 0.12, { vol: v, fin: 45 }); tono(55, 0.14, { vol: v * 0.8, a: 0.15, fin: 40 }); },
  niebla() { tono(110, 1.1, { tipo: 'sawtooth', vol: 0.05, fin: 70 }); tono(165, 1.1, { tipo: 'triangle', vol: 0.07, fin: 98 }); },
  temblor() { tono(48, 0.5, { tipo: 'sawtooth', vol: 0.05, fin: 34 }); },
  /* Trueno: ruido grave que rueda y se apaga. El navegador solo deja sonar después del primer toque o clic */
  trueno() { if (mudo || !ctx || ctx.state !== 'running') return;
    const c = ctx, t = c.currentTime + 0.35, d = 2.4, b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0); let u = 0;
    for (let i = 0; i < x.length; i++) { u = (u + 0.03 * (Math.random() * 2 - 1)) / 1.02; const s = i / c.sampleRate; x[i] = u * 6 * Math.exp(-s * 1.7) * (0.65 + 0.35 * Math.sin(s * 17) * Math.sin(s * 7.3)); }
    const f = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(); f.buffer = b; p.type = 'lowpass'; p.frequency.setValueAtTime(900, t); p.frequency.exponentialRampToValueAtTime(120, t + d); g.gain.value = 0.22; f.connect(p).connect(g).connect(efectos(c)); f.start(t); },
  resorte() { tono(200, 0.35, { tipo: 'sine', vol: 0.18, fin: 900 }); },
  bandera() { [784, 988, 1175].forEach((f, i) => tono(f, 0.12, { tipo: 'square', vol: 0.05, a: i * 0.07 })); },
  cumbre() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, 0.22, { tipo: 'triangle', vol: 0.13, a: i * 0.1 })); }
};

/* Salida para la música de la sala (musica.js): respeta el botón de sonido */
let saleM = null; const listosM = [];
export const salidaSonido = abrir => { if (abrir) ac(); if (!ctx) return null; if (!saleM) { saleM = ctx.createGain(); saleM.gain.value = mudo ? 0 : VOLS.musica; saleM.connect(ctx.destination); } return { c: ctx, a: saleM }; };
export const alPreparar = f => { listosM.push(f); };

/* ══════════ Cavernomía ══════════ */
function soplo(dur, { vol = 0.12, de = 1800, a = 300, q = 1 } = {}) { const c = ac(); if (!c || mudo || c.state !== 'running') return; const t = c.currentTime, n = Math.ceil(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.6; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.value = vol; s.connect(f).connect(g).connect(efectos(c)); s.start(t); }
Object.assign(sonar, {
  tira(arma, v = 1) { soplo(0.16, { vol: 0.12 * v, de: [900, 1500, 500, 700, 2600, 420, 1300, 500, 3000, 600][arma] || 900, a: [2200, 500, 240, 1500, 4200, 2400, 2100, 1300, 5200, 1700][arma] || 2200 }); if (arma === 4) tono(1568, 0.12, { tipo: 'triangle', vol: 0.03 * v, fin: 2637 }); if (arma === 5) tono(150, 0.22, { tipo: 'square', vol: 0.05 * v, fin: 70 }); if (arma === 6) [520, 660, 800].forEach((f, i) => tono(f, 0.07, { tipo: 'triangle', vol: 0.04 * v, a: i * 0.03 })); if (arma === 7) tono(260, 0.35, { tipo: 'triangle', vol: 0.05 * v, fin: 760 }); if (arma === 8) tono(2093, 0.18, { tipo: 'triangle', vol: 0.03 * v, fin: 1300 }); if (arma === 9) tono(180, 0.25, { tipo: 'sawtooth', vol: 0.03 * v, fin: 90 }); if (arma === 1) tono(300, 0.3, { tipo: 'triangle', vol: 0.03 * v, fin: 520 }); },
  rebote() { tono(130, 0.3, { vol: 0.24, fin: 330 }); tono(392, 0.18, { tipo: 'triangle', vol: 0.07, a: 0.05, fin: 784 }); }, cruje() { [0, 0.09, 0.2, 0.36, 0.55].forEach((a, i) => tono(2100 + i * 170, 0.05, { tipo: 'square', vol: 0.028, a, fin: 900 })); }, llama() { soplo(0.6, { vol: 0.16, de: 300, a: 1500, q: 0.7 }); },
  escudo() { tono(1250, 0.09, { tipo: 'square', vol: 0.045, fin: 820 }); tono(1870, 0.16, { tipo: 'triangle', vol: 0.05 }); },
  pintura() { [523, 659, 784, 988, 1319].forEach((f, i) => tono(f, 0.3, { tipo: 'triangle', vol: 0.09, a: i * 0.1 })); }, gesto() { tono(620, 0.08, { tipo: 'triangle', vol: 0.09 }); tono(830, 0.1, { tipo: 'triangle', vol: 0.09, a: 0.08 }); },
  equipa() { tono(587, 0.06, { tipo: 'square', vol: 0.035 }); tono(880, 0.08, { tipo: 'square', vol: 0.035, a: 0.05 }); },
  golpe(jefe) { tono(jefe ? 120 : 190, 0.11, { tipo: 'square', vol: 0.06, fin: 60 }); soplo(0.09, { vol: 0.2, de: 1400, a: 300 }); },
  derrota() { tono(420, 0.2, { tipo: 'square', vol: 0.05, fin: 90 }); [880, 1175].forEach((f, i) => tono(f, 0.09, { tipo: 'triangle', vol: 0.06, a: 0.06 + i * 0.06 })); },
  dolor() { tono(260, 0.22, { tipo: 'sawtooth', vol: 0.07, fin: 110 }); }, cansado() { [392, 330, 262, 196].forEach((f, i) => tono(f, 0.16, { tipo: 'triangle', vol: 0.1, a: i * 0.13 })); }, levanta() { [330, 494, 659].forEach((f, i) => tono(f, 0.12, { tipo: 'triangle', vol: 0.1, a: i * 0.07 })); },
  come() { tono(660, 0.07, { tipo: 'square', vol: 0.04, fin: 990 }); tono(1320, 0.08, { tipo: 'triangle', vol: 0.05, a: 0.06 }); }, lista() { tono(784, 0.1, { tipo: 'square', vol: 0.035, fin: 1175 }); },
  rugido() { tono(95, 1.1, { tipo: 'sawtooth', vol: 0.14, fin: 48 }); tono(143, 1, { tipo: 'square', vol: 0.05, fin: 60, a: 0.05 }); soplo(1.1, { vol: 0.35, de: 500, a: 120, q: 0.7 }); }, cae() { tono(70, 0.5, { tipo: 'sawtooth', vol: 0.12, fin: 34 }); soplo(0.5, { vol: 0.35, de: 420, a: 90, q: 0.6 }); },
  tambor(k = 0) { tono([98, 131, 110, 147][k % 4], 0.22, { vol: 0.24, fin: 50 }); }, puerta() { soplo(0.9, { vol: 0.25, de: 260, a: 110, q: 0.7 }); }, chorro() { soplo(0.5, { vol: 0.22, de: 700, a: 2600, q: 0.8 }); }, bala() { tono(240, 0.12, { tipo: 'triangle', vol: 0.05, fin: 420 }); },
  vence() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tono(f, 0.2, { tipo: 'triangle', vol: 0.13, a: i * 0.12 }); tono(f / 2, 0.2, { tipo: 'square', vol: 0.03, a: i * 0.12 }); }); [0, 0.24, 0.48, 0.72].forEach(() => {}); }
  ,
  /* objetos y retos: cada acción con su propio sonido, todos suaves */
  liana() { soplo(0.14, { vol: 0.14, de: 500, a: 1300 }); tono(220, 0.16, { tipo: 'triangle', vol: 0.07, fin: 300 }); }, sueltaLiana(bien) { soplo(0.22, { vol: 0.13, de: 700, a: 2400 }); if (bien) tono(587, 0.16, { tipo: 'triangle', vol: 0.07, fin: 988 }); },
  madera() { tono(210, 0.09, { tipo: 'triangle', vol: 0.12, fin: 120 }); tono(640, 0.05, { tipo: 'triangle', vol: 0.05, a: 0.02, fin: 420 }); }, cuerda() { [0, 0.07, 0.14].forEach((a, i) => tono(300 + i * 40, 0.05, { tipo: 'triangle', vol: 0.045, a, fin: 240 })); },
  moneda() { tono(1319, 0.07, { tipo: 'triangle', vol: 0.06 }); tono(1760, 0.16, { tipo: 'triangle', vol: 0.06, a: 0.06 }); }, entrega() { tono(523, 0.09, { tipo: 'triangle', vol: 0.09 }); tono(784, 0.16, { tipo: 'triangle', vol: 0.09, a: 0.08 }); },
  salda() { tono(1319, 0.08, { tipo: 'triangle', vol: 0.05 }); [392, 523, 659].forEach((f, i) => tono(f, 0.18, { tipo: 'triangle', vol: 0.09, a: 0.08 + i * 0.09 })); }
});
/* el mismo efecto no se repite antes de 70 ms: así no se amontona ni sube de volumen cuando actúan varios a la vez */
{ const U = {}; for (const n of Object.keys(sonar)) { const f = sonar[n]; sonar[n] = function (...a) { const t = performance.now(); if (t - (U[n] || -1e3) < 70) return; U[n] = t; return f.apply(sonar, a); }; } }

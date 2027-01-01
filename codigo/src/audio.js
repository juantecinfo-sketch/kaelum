// Sonido con Howler.js. Los efectos y la música se sintetizan al iniciar (sin archivos externos,
// sin licencias).
import { Howl, Howler } from 'howler';

const FREC = 22050;

function wav(muestras) {
  const n = muestras.length;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const txt = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  txt(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, FREC, true); v.setUint32(28, FREC * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  txt(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, muestras[i])) * 32767, true);
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return 'data:audio/wav;base64,' + btoa(bin);
}

// Síntesis: lista de notas { f (Hz), t (inicio s), d (duración s), tipo, vol, desliz }
function sintetizar(notas, total, ruido = 0) {
  const out = new Float32Array(Math.ceil(total * FREC));
  for (const nota of notas) {
    const ini = Math.floor(nota.t * FREC), len = Math.floor(nota.d * FREC);
    let fase = 0;
    for (let i = 0; i < len && ini + i < out.length; i++) {
      const p = i / len;
      const f = nota.f * (1 + (nota.desliz || 0) * p);
      fase += (2 * Math.PI * f) / FREC;
      let s;
      if (nota.tipo === 'cuadrada') s = Math.sign(Math.sin(fase)) * 0.5;
      else if (nota.tipo === 'triangulo') s = (2 / Math.PI) * Math.asin(Math.sin(fase));
      else if (nota.tipo === 'ruido') s = Math.random() * 2 - 1;
      else s = Math.sin(fase);
      const env = Math.min(1, i / (FREC * 0.005)) * Math.pow(1 - p, nota.caida ?? 2);
      out[ini + i] += s * env * (nota.vol ?? 0.5);
    }
  }
  if (ruido) for (let i = 0; i < out.length; i++) out[i] += (Math.random() * 2 - 1) * ruido * (1 - i / out.length);
  return out;
}

const nota = (semitono) => 440 * Math.pow(2, (semitono - 9) / 12); // 0 = Do4

function crearEfectos() {
  return {
    acierto: sintetizar([{ f: nota(12), t: 0, d: 0.12, vol: 0.4 }, { f: nota(19), t: 0.07, d: 0.2, vol: 0.4 }], 0.3),
    fallo: sintetizar([{ f: 220, t: 0, d: 0.35, tipo: 'cuadrada', vol: 0.25, desliz: -0.4 }], 0.4),
    disparo: sintetizar([{ f: 1400, t: 0, d: 0.18, tipo: 'triangulo', vol: 0.35, desliz: -0.7 }], 0.2),
    impacto: sintetizar([{ f: 120, t: 0, d: 0.2, vol: 0.5, desliz: -0.5 }, { f: 0, t: 0, d: 0.15, tipo: 'ruido', vol: 0.25 }], 0.25),
    combo: sintetizar([0, 4, 7, 12].map((s, i) => ({ f: nota(12 + s), t: i * 0.06, d: 0.2, tipo: 'triangulo', vol: 0.35 })), 0.5),
    moneda: sintetizar([{ f: nota(23), t: 0, d: 0.08, tipo: 'cuadrada', vol: 0.2 }, { f: nota(28), t: 0.07, d: 0.18, tipo: 'cuadrada', vol: 0.2 }], 0.3),
    derrumbe: sintetizar([{ f: 80, t: 0, d: 0.9, vol: 0.5, desliz: -0.6, caida: 1 }], 1.0, 0.35),
    salto: sintetizar([{ f: 300, t: 0, d: 0.25, tipo: 'triangulo', vol: 0.4, desliz: 1.2 }], 0.3),
    click: sintetizar([{ f: 900, t: 0, d: 0.04, vol: 0.3 }], 0.05),
    congelar: sintetizar([0, 5, 9, 14, 17].map((s, i) => ({ f: nota(24 + s), t: i * 0.05, d: 0.5, vol: 0.2 })), 0.8),
    jefe: sintetizar([{ f: nota(-12), t: 0, d: 0.6, tipo: 'cuadrada', vol: 0.3 }, { f: nota(-11), t: 0.6, d: 0.8, tipo: 'cuadrada', vol: 0.3 }], 1.5),
    victoria: sintetizar([0, 4, 7, 12, 7, 12, 16].map((s, i) => ({ f: nota(12 + s), t: i * 0.11, d: 0.3, tipo: 'triangulo', vol: 0.35 })), 1.2),
    derrota: sintetizar([7, 5, 3, 0].map((s, i) => ({ f: nota(s), t: i * 0.2, d: 0.35, tipo: 'triangulo', vol: 0.35 })), 1.0),
  };
}

function crearMusica() {
  // Ciclo de 8 compases (16 s) en La menor: acordes suaves + arpegio.
  const bpm = 96, negra = 60 / bpm, notas = [];
  const acordes = [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-8, -5, -1]]; // Am F G E
  for (let c = 0; c < 8; c++) {
    const ac = acordes[c % 4];
    const t0 = c * 4 * negra;
    ac.forEach((s) => notas.push({ f: nota(s), t: t0, d: 4 * negra, vol: 0.07, caida: 0.6 }));
    notas.push({ f: nota(ac[0] - 12), t: t0, d: 4 * negra, tipo: 'triangulo', vol: 0.12, caida: 0.8 });
    for (let k = 0; k < 8; k++) {
      const s = ac[k % 3] + 12 + (k >= 4 ? 12 : 0);
      notas.push({ f: nota(s), t: t0 + k * negra / 2, d: negra / 2, tipo: 'triangulo', vol: 0.06, caida: 2 });
    }
  }
  return sintetizar(notas, 32 * negra);
}

let efectos = {};
let musica = null;
let volEfectos = 0.8;

export function iniciarAudio(ajustes) {
  volEfectos = ajustes.volumen;
  const crudos = crearEfectos();
  for (const [id, m] of Object.entries(crudos)) {
    efectos[id] = new Howl({ src: [wav(m)], format: ['wav'], volume: volEfectos, pool: 6 });
  }
  musica = new Howl({ src: [wav(crearMusica())], format: ['wav'], loop: true, volume: ajustes.musica });
}

export function sonar(id, velocidad = 1) {
  const h = efectos[id];
  if (!h) return;
  const s = h.play();
  if (velocidad !== 1) h.rate(velocidad, s);
}

export function tocarMusica() { if (musica && !musica.playing()) musica.play(); }
export function volumen(efectosVol, musicaVol) {
  volEfectos = efectosVol;
  Object.values(efectos).forEach((h) => h.volume(efectosVol));
  musica?.volume(musicaVol);
}
export function silenciar(si) { Howler.mute(si); }

// Progreso guardado en el equipo (localStorage): estrellas, monedas, estadísticas, fallos,
// trajes, misiones diarias, logros, récords e historial para el reporte.
import { desdeClave } from './matematicas.js';

const CLAVE = 'kaelum-progreso-v1';

export const PERSONAJES = [
  { id: 'lyra', nombre: 'Lyra y Fenn', desc: 'Cazadora con arco de luz y su lobo.', costo: 0, estrellas: 0 },
  { id: 'zorra', nombre: 'Kitsu, zorra ninja', desc: 'Rápida y silenciosa.', costo: 400, estrellas: 10 },
  { id: 'astronauta', nombre: 'Nova, astronauta', desc: 'Calcula trayectorias entre estrellas.', costo: 700, estrellas: 25 },
  { id: 'dragon', nombre: 'Chispa, dragoncito', desc: 'Pequeño, pero con fuego de sobra.', costo: 1000, estrellas: 45 },
  { id: 'caballero', nombre: 'Sir Brio, caballero', desc: 'Armadura brillante y escudo firme.', costo: 1500, estrellas: 70 },
  { id: 'robot', nombre: 'Bit, robot', desc: 'Calcula en milisegundos y nunca se cansa.', costo: 300, estrellas: 5 },
  { id: 'maga', nombre: 'Runa, maga', desc: 'Su bastón convierte números en luz.', costo: 600, estrellas: 18 },
  { id: 'pirata', nombre: 'Coral, pirata', desc: 'Navega entre islas buscando tesoros numéricos.', costo: 850, estrellas: 35 },
  { id: 'oso', nombre: 'Bruno, oso explorador', desc: 'Grande, valiente y con mochila de aventuras.', costo: 1200, estrellas: 55 },
];

PERSONAJES.sort((a, b) => a.costo - b.costo);

export const TRAJES = [
  { id: 'bosque', nombre: 'Bosque', color: '#2f8f5b', acento: '#9be15d', costo: 0 },
  { id: 'aurora', nombre: 'Aurora', color: '#5b3fd1', acento: '#5ff3ff', costo: 150 },
  { id: 'brasa', nombre: 'Brasa', color: '#b23a1e', acento: '#ffcf4a', costo: 250 },
  { id: 'glaciar', nombre: 'Glaciar', color: '#3c7fb8', acento: '#e8fbff', costo: 300 },
  { id: 'noche', nombre: 'Noche', color: '#22263f', acento: '#ff5fd2', costo: 450 },
  { id: 'dorado', nombre: 'Dorado', color: '#b8860b', acento: '#fff3a0', costo: 900 },
];

export const LOGROS = [
  { id: 'primer', nombre: 'Primer paso', desc: 'Responde bien tu primera operación.' },
  { id: 'combo5', nombre: 'En racha', desc: 'Haz un combo de 5.' },
  { id: 'combo15', nombre: 'Imparable', desc: 'Haz un combo de 15.' },
  { id: 'cien', nombre: 'Cien aciertos', desc: 'Acumula 100 respuestas correctas.' },
  { id: 'mil', nombre: 'Mente brillante', desc: 'Acumula 1000 respuestas correctas.' },
  { id: 'jefe', nombre: 'Cazajefes', desc: 'Derrota a un jefe.' },
  { id: 'piso30', nombre: 'Rascacielos', desc: 'Llega a la cima de la Torre en nivel 5 o más.' },
  { id: 'carrera1000', nombre: 'Velocista', desc: 'Corre 1000 metros en total en la Carrera.' },
  { id: 'castillo20', nombre: 'Muralla firme', desc: 'Derrota 20 enemigos en una defensa.' },
  { id: 'laberinto', nombre: 'Explorador', desc: 'Sal del laberinto.' },
  { id: 'rapido', nombre: 'Rayo', desc: 'Responde en menos de 1.5 segundos.' },
  { id: 'estrellas30', nombre: 'Constelación', desc: 'Junta 30 estrellas.' },
  { id: 'todas', nombre: 'Todoterreno', desc: 'Gana una estrella en las 5 operaciones.' },
  { id: 'duelo', nombre: 'Rivales', desc: 'Juega una partida de 2 jugadores.' },
  { id: 'historia', nombre: 'Leyenda de Kaelum', desc: 'Termina la historia.' },
  { id: 'aprendiz', nombre: 'Del error se aprende', desc: 'Resuelve 10 operaciones que antes fallaste.' },
  { id: 'viajero', nombre: 'Viajero', desc: 'Juega en los 7 mundos.' },
  { id: 'turbo', nombre: 'Turbo', desc: 'Termina una partida en velocidad Turbo.' },
];

const POOL_MISIONES = [
  { tipo: 'aciertos', meta: 30, desc: 'Responde bien 30 operaciones', premio: 60 },
  { tipo: 'aciertos', meta: 60, desc: 'Responde bien 60 operaciones', premio: 120 },
  { tipo: 'combo', meta: 8, desc: 'Haz un combo de 8', premio: 80 },
  { tipo: 'jugar:torre', meta: 1, desc: 'Juega una partida de Torre de Cálculo', premio: 40 },
  { tipo: 'jugar:carrera', meta: 1, desc: 'Juega una partida de Carrera Numérica', premio: 40 },
  { tipo: 'jugar:castillo', meta: 1, desc: 'Juega una partida de Defensa del Castillo', premio: 40 },
  { tipo: 'jugar:laberinto', meta: 1, desc: 'Juega una partida del Laberinto', premio: 40 },
  { tipo: 'op:multiplicacion', meta: 20, desc: 'Resuelve 20 multiplicaciones', premio: 70 },
  { tipo: 'op:division', meta: 15, desc: 'Resuelve 15 divisiones', premio: 70 },
  { tipo: 'op:resta', meta: 20, desc: 'Resuelve 20 restas', premio: 50 },
  { tipo: 'estrellas', meta: 3, desc: 'Gana 3 estrellas', premio: 90 },
  { tipo: 'repaso', meta: 10, desc: 'Resuelve 10 operaciones en el Repaso', premio: 80 },
];

function nuevo() {
  return {
    monedas: 0,
    estrellas: {}, // estrellas[modo][op][nivel] = 0..3
    personajes: ['lyra'], personaje: 'lyra',
    trajes: ['bosque'], traje: 'bosque',
    stats: {}, // stats[op] = { aciertos, fallos, tiempo }
    fallos: {}, // fallos[clave] = veces
    records: {}, // records[modo:op] = puntos
    logros: {},
    misiones: null,
    historia: 0,
    historial: [],
    totalAciertos: 0,
    aprendidas: 0, metros: 0, mundos: [],
    mundo: 'bosque', velocidad: 'normal',
    ajustes: { volumen: 0.8, musica: 0.5, calidad: 'auto' },
  };
}

let datos = cargar();

function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d) return { ...nuevo(), ...d };
  } catch { /* datos dañados: empezar de cero */ }
  return nuevo();
}

let pendiente = null;
export function guardar() {
  clearTimeout(pendiente);
  pendiente = setTimeout(() => localStorage.setItem(CLAVE, JSON.stringify(datos)), 200);
}

export const P = () => datos;

export function reiniciarTodo() { datos = nuevo(); guardar(); }

// ---------- Respuestas ----------
const avisos = [];
export const alDesbloquear = (fn) => avisos.push(fn);
function avisar(texto) { avisos.forEach((f) => f(texto)); }

export function registrarRespuesta(problema, correcto, segundos, contexto = {}) {
  const s = (datos.stats[problema.op] ||= { aciertos: 0, fallos: 0, tiempo: 0 });
  if (correcto) {
    s.aciertos++; s.tiempo += segundos; datos.totalAciertos++;
    if (datos.fallos[problema.clave]) {
      datos.fallos[problema.clave]--;
      if (datos.fallos[problema.clave] <= 0) delete datos.fallos[problema.clave];
    }
    progresoMision('aciertos', 1);
    progresoMision('op:' + problema.op, 1);
    if (contexto.repaso) progresoMision('repaso', 1);
    logro('primer');
    if (segundos < 1.5) logro('rapido');
    if (datos.totalAciertos >= 100) logro('cien');
    if (datos.totalAciertos >= 1000) logro('mil');
  } else {
    s.fallos++;
    datos.fallos[problema.clave] = (datos.fallos[problema.clave] || 0) + 2;
  }
  guardar();
}

export function registrarAprendida() {
  datos.aprendidas = (datos.aprendidas || 0) + 1;
  if (datos.aprendidas >= 10) logro('aprendiz');
  guardar();
}

export function sumarMetros(m) {
  datos.metros = (datos.metros || 0) + m;
  if (datos.metros >= 1000) logro('carrera1000');
  guardar();
}

export function visitarMundo(id, total) {
  datos.mundos ||= [];
  if (!datos.mundos.includes(id)) datos.mundos.push(id);
  if (datos.mundos.length >= total) logro('viajero');
  guardar();
}

export function registrarCombo(n) {
  if (n >= 5) logro('combo5');
  if (n >= 15) logro('combo15');
  progresoMision('combo', n, true);
}

/** Los problemas que más se fallan, para el Repaso. */
export function problemasDeRepaso(max = 20) {
  return Object.entries(datos.fallos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([clave]) => desdeClave(clave));
}

// ---------- Estrellas, récords, historial ----------
export function estrellasDe(modo, op, nivel) { return datos.estrellas[modo]?.[op]?.[nivel] || 0; }
export function nivelDesbloqueado(modo, op) {
  const lista = datos.estrellas[modo]?.[op] || {};
  let n = 1;
  while (lista[n] > 0 && n < 10) n++;
  return n;
}
export function totalEstrellas() {
  let t = 0;
  for (const m of Object.values(datos.estrellas)) for (const o of Object.values(m)) for (const e of Object.values(o)) t += e;
  return t;
}

export function terminarPartida({ modo, op, nivel, puntos, aciertos, fallos, estrellas, monedas }) {
  const m = (datos.estrellas[modo] ||= {});
  const o = (m[op] ||= {});
  const antes = o[nivel] || 0;
  if (estrellas > antes) { o[nivel] = estrellas; progresoMision('estrellas', estrellas - antes); }
  const clave = `${modo}:${op}`;
  const record = puntos > (datos.records[clave] || 0);
  if (record) datos.records[clave] = puntos;
  datos.monedas += monedas;
  datos.historial.push({ fecha: Date.now(), modo, op, nivel, puntos, aciertos, fallos, estrellas });
  if (datos.historial.length > 300) datos.historial.splice(0, datos.historial.length - 300);
  progresoMision('jugar:' + modo, 1);
  if (totalEstrellas() >= 30) logro('estrellas30');
  const ops = ['suma', 'resta', 'multiplicacion', 'division', 'mixto'];
  if (ops.every((x) => Object.values(datos.estrellas).some((mm) => Object.values(mm[x] || {}).some((e) => e > 0)))) logro('todas');
  guardar();
  return { record };
}

// ---------- Logros ----------
export function logro(id) {
  if (datos.logros[id]) return;
  datos.logros[id] = Date.now();
  const l = LOGROS.find((x) => x.id === id);
  datos.monedas += 50;
  avisar(`Logro: ${l.nombre} (+50 monedas)`);
  guardar();
}

// ---------- Misiones diarias ----------
function hoy() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }

export function misiones() {
  if (!datos.misiones || datos.misiones.fecha !== hoy()) {
    let semilla = [...hoy()].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    const pool = [...POOL_MISIONES];
    const lista = [];
    while (lista.length < 3) {
      semilla = (semilla * 1103515245 + 12345) >>> 0;
      const m = pool.splice(semilla % pool.length, 1)[0];
      if (!lista.some((x) => x.tipo === m.tipo)) lista.push({ ...m, progreso: 0, cobrada: false });
    }
    datos.misiones = { fecha: hoy(), lista };
    guardar();
  }
  return datos.misiones.lista;
}

function progresoMision(tipo, n, esMaximo = false) {
  for (const m of misiones()) {
    if (m.tipo !== tipo || m.cobrada) continue;
    m.progreso = esMaximo ? Math.max(m.progreso, n) : m.progreso + n;
    if (m.progreso >= m.meta) {
      m.progreso = m.meta; m.cobrada = true; datos.monedas += m.premio;
      avisar(`Misión cumplida: ${m.desc} (+${m.premio} monedas)`);
    }
  }
}

// ---------- Tienda ----------
export function comprarPersonaje(id) {
  const p = PERSONAJES.find((x) => x.id === id);
  if (datos.personajes.includes(id)) { datos.personaje = id; guardar(); return 'ok'; }
  if (totalEstrellas() < p.estrellas) return `Necesitas ${p.estrellas} estrellas.`;
  if (datos.monedas < p.costo) return `Te faltan ${p.costo - datos.monedas} monedas.`;
  datos.monedas -= p.costo; datos.personajes.push(id); datos.personaje = id; guardar();
  return 'ok';
}

export function comprarTraje(id) {
  const t = TRAJES.find((x) => x.id === id);
  if (datos.trajes.includes(id)) { datos.traje = id; guardar(); return 'ok'; }
  if (datos.monedas < t.costo) return `Te faltan ${t.costo - datos.monedas} monedas.`;
  datos.monedas -= t.costo; datos.trajes.push(id); datos.traje = id; guardar();
  return 'ok';
}

// ---------- Reporte ----------
export function reporte() {
  const porOp = {};
  for (const [op, s] of Object.entries(datos.stats)) {
    const total = s.aciertos + s.fallos;
    porOp[op] = {
      total, aciertos: s.aciertos, fallos: s.fallos,
      precision: total ? Math.round((s.aciertos / total) * 100) : 0,
      promedio: s.aciertos ? (s.tiempo / s.aciertos).toFixed(1) : '—',
    };
  }
  const semana = Date.now() - 7 * 864e5;
  const recientes = datos.historial.filter((h) => h.fecha > semana);
  return {
    porOp,
    masFallados: problemasDeRepaso(8),
    partidasSemana: recientes.length,
    aciertosSemana: recientes.reduce((a, h) => a + h.aciertos, 0),
    estrellas: totalEstrellas(),
    totalAciertos: datos.totalAciertos,
  };
}

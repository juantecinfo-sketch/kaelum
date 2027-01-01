// Arranque y menús de Kaelum.
import * as THREE from 'three';
import './estilos.css';
import { Motor, liberar } from './motor.js';
import { JUEGO, COLORES, OPERACIONES, MODOS, VELOCIDADES, REGLA } from './config.js';
import { MUNDOS, mundoPorId, aplicarMundo, crearEscenario } from './mundos.js';
import { rellenarMiniaturas, miniatura } from './miniaturas.js';
import { iniciarAudio, sonar, tocarMusica, volumen } from './audio.js';
import { crearPersonaje, mat } from './modelos.js';
import {
  P, guardar, PERSONAJES, TRAJES, LOGROS, misiones, reporte, totalEstrellas, estrellasDe,
  terminarPartida, comprarPersonaje, comprarTraje, problemasDeRepaso, alDesbloquear, reiniciarTodo, logro,
} from './progreso.js';
import { TRUCOS_GENERALES } from './matematicas.js';
import { CAPITULOS } from './historia.js';
import { Torre } from './modos/torre.js';
import { Carrera } from './modos/carrera.js';
import { Castillo } from './modos/castillo.js';
import { Laberinto } from './modos/laberinto.js';

const CLASES = { torre: Torre, carrera: Carrera, castillo: Castillo, laberinto: Laberinto };
const $ = (s, r = document) => r.querySelector(s);

document.title = JUEGO.nombre;
const motor = new Motor($('#lienzo'));
const pantallasRaiz = $('#pantallas');
const hudRaiz = $('#hud');
const ajustes = P().ajustes;
iniciarAudio(ajustes);
if (ajustes.calidad !== 'auto') { motor.autoCalidad = false; motor.aplicarCalidad(ajustes.calidad); }
addEventListener('pointerdown', () => tocarMusica(), { once: true });
addEventListener('keydown', () => tocarMusica(), { once: true });

alDesbloquear((texto) => {
  const d = document.createElement('div');
  d.className = 'aviso'; d.textContent = texto;
  $('#avisos').appendChild(d);
  setTimeout(() => d.remove(), 4000);
  sonar('moneda');
});

const fps = document.createElement('div');
fps.className = 'fps';
document.body.appendChild(fps);
setInterval(() => { fps.textContent = ajustes.verFps ? `${motor.fpsActual || ''} FPS · ${motor.nivelCalidad}` : ''; }, 500);

// ---------- Vitrina: el personaje girando detrás de los menús ----------
let vitrina = null;
function mostrarVitrina(mundo = null) {
  if (vitrina) liberar(vitrina);
  vitrina = new THREE.Group();
  const idMundo = mundo || P().mundo || 'bosque';
  vitrina.add(crearEscenario(idMundo, { ancho: 80, largo: 80, libre: 4, forma: 'circulo' }));
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.5, 8), mat('#4a4f72'));
  pedestal.position.y = 0.25; pedestal.receiveShadow = pedestal.castShadow = true;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.06, 4, 32), mat('#F1C40F', 1.1));
  aro.rotation.x = Math.PI / 2; aro.position.y = 0.52;
  const d = P();
  const heroe = crearPersonaje(d.personaje, TRAJES.find((t) => t.id === d.traje) || TRAJES[0]);
  heroe.position.set(d.personaje === 'lyra' ? -0.5 : 0, 0.5, 0);
  vitrina.add(pedestal, aro, heroe);
  vitrina.userData.heroe = heroe;
  motor.escena.add(vitrina);
  aplicarMundo(motor, idMundo);
  motor.seguirSombra(0, 0, 0);
}
motor.alCuadro((dt) => {
  if (!vitrina) return;
  const t = performance.now() / 1000;
  vitrina.userData.heroe.rotation.y = Math.sin(t * 0.5) * 0.6 + 0.3;
  vitrina.userData.heroe.userData.animar(dt, 0);
  motor.camara.position.set(Math.sin(t * 0.08) * 2 + 3.5, 2.6, 7.5);
  motor.camara.lookAt(-1.2, 1.2, 0);
});
function ocultarVitrina() { if (vitrina) { liberar(vitrina); vitrina = null; } }

// ---------- Utilidades de pantalla ----------
function pantalla(html, { transparente = false } = {}) {
  pantallasRaiz.innerHTML = '';
  const d = document.createElement('div');
  d.className = 'pantalla' + (transparente ? ' transparente' : '');
  d.innerHTML = html;
  pantallasRaiz.appendChild(d);
  d.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => sonar('click')));
  return d;
}
const on = (raiz, sel, fn) => raiz.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => fn(b.dataset, b)));
const estrellasTexto = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const barraSup = (volver = true) => `<div class="barra-sup">${volver ? '<button class="boton" data-volver>← Volver</button>' : '<span></span>'}<span class="monedas">● ${P().monedas} monedas · ★ ${totalEstrellas()}</span></div>`;
function conVolver(d, fn = inicio) { on(d, '[data-volver]', fn); }

// Esc vuelve atrás en los menús.
let alEscape = null;
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (modo && !modo.terminado) { if (modo.pausado && pausaAbierta) continuar(); else if (!modo.pausado) pausar(); return; }
  alEscape?.();
});

// ---------- Inicio ----------
// Versión web: invita a descargar el juego para PC.
const DESCARGA_PC = 'https://github.com/juantecinfo-sketch/kaelum/releases/latest/download/Kaelum-Setup-Windows-x64.exe';
const LOGO_WINDOWS = '<svg class="logo-windows" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z"/></svg>';

function inicio() {
  salirDeModo();
  mostrarVitrina();
  alEscape = null;
  const esApp = !!window.kaelum;
  const d = pantalla(`
    ${barraSup(false)}
    <div style="position:absolute;left:7vw;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:14px">
      <h1 class="titulo">${JUEGO.nombre}</h1>
      <p class="subtitulo">Aprende matemáticas cazando con Lyra y Fenn</p>
      <p class="regla">${REGLA}</p>
      <div class="menu-principal">
        <button class="boton principal" data-ir="jugar">Jugar</button>
        <button class="boton" data-ir="historia">Historia <span class="tenue">cap. ${Math.min(P().historia + 1, CAPITULOS.length)}/${CAPITULOS.length}</span></button>
        <button class="boton" data-ir="duelo">2 jugadores</button>
        <button class="boton" data-ir="practica">Práctica sin reloj</button>
        <button class="boton" data-ir="repaso">Repaso <span class="tenue">${problemasDeRepaso().length} pendientes</span></button>
        <button class="boton" data-ir="tienda">Tienda de trajes</button>
        <button class="boton" data-ir="misiones">Misiones y logros</button>
        <button class="boton" data-ir="progreso">Mi progreso</button>
        <button class="boton" data-ir="ajustes">Ajustes</button>
        ${esApp ? '<button class="boton peligro" data-ir="salir">Salir</button>' : ''}
      </div>
    </div>
    ${!esApp && !sessionStorage.getItem('kaelum-aviso-pc') ? `
    <aside class="aviso-pc">
      <button class="cerrar-aviso" data-cerrar-aviso aria-label="Cerrar aviso">×</button>
      ${LOGO_WINDOWS}
      <div><b>Juega mejor en tu PC</b>
        <p>Descárgalo para Windows 11 o 10: va más fluido, a pantalla completa y sin internet.</p>
        <a class="boton principal" href="${DESCARGA_PC}" target="_blank" rel="noopener">Descargar para PC</a></div>
    </aside>` : ''}`, { transparente: true });
  d.querySelector('[data-cerrar-aviso]')?.addEventListener('click', (e) => {
    e.stopPropagation(); sessionStorage.setItem('kaelum-aviso-pc', '1'); d.querySelector('.aviso-pc')?.remove();
  });
  d.style.background = 'linear-gradient(90deg, rgba(12,14,30,.92) 0%, rgba(12,14,30,.55) 45%, rgba(12,14,30,0) 70%)';
  on(d, '[data-ir]', ({ ir }) => ({
    jugar: () => elegirModo({}), historia, duelo: () => elegirJugadores({ modo: 'carrera', dosJugadores: true }),
    practica: () => elegirModo({ practica: true }), repaso, tienda, misiones: pantallaMisiones, progreso: pantallaProgreso,
    ajustes: pantallaAjustes, salir: () => window.kaelum?.salir(),
  })[ir]());
}

function elegirModo(base) {
  alEscape = inicio;
  const d = pantalla(`${barraSup()}
    <h2>${base.practica ? 'Práctica sin reloj: elige un modo' : 'Elige un modo'}</h2>
    <div class="rejilla" style="grid-template-columns:repeat(2, minmax(260px, 440px));justify-content:center">
      ${MODOS.map((m) => `<button class="boton tarjeta con-imagen" data-m="${m.id}"><img class="mini" data-mini="modo:${m.id}" alt=""><h3>${m.nombre}</h3><span class="desc">${m.desc}</span>
        <span class="tenue" style="font-size:13px">Récord: ${Math.max(0, ...OPERACIONES.map((o) => P().records[`${m.id}:${o.id}`] || 0)).toLocaleString('es')}</span></button>`).join('')}
    </div>`);
  conVolver(d);
  rellenarMiniaturas(d);
  on(d, '[data-m]', ({ m }) => elegirMundo({ ...base, modo: m }));
}

function elegirMundo(base) {
  alEscape = () => (base.dosJugadores ? elegirJugadores(base) : elegirModo({ practica: base.practica }));
  const modoInfo = MODOS.find((m) => m.id === base.modo);
  const d = pantalla(`${barraSup()}
    <h2>${base.dosJugadores ? '2 jugadores' : modoInfo.nombre} · elige el mundo</h2>
    <div class="rejilla mundos">
      ${MUNDOS.map((m) => `<button class="boton tarjeta con-imagen ${P().mundo === m.id ? 'elegida' : ''}" data-mu="${m.id}"><img class="mini" data-mini="mundo:${m.id}" alt=""><h3>${m.nombre}</h3><span class="desc">${m.desc}</span></button>`).join('')}
    </div>`);
  d.style.justifyContent = 'flex-start'; d.style.paddingTop = '80px';
  conVolver(d, alEscape);
  rellenarMiniaturas(d);
  on(d, '[data-mu]', ({ mu }) => { P().mundo = mu; guardar(); elegirOperacion({ ...base, mundo: mu }); });
}

function elegirJugadores(base) {
  alEscape = inicio;
  const d0 = P();
  const propios = PERSONAJES.filter((p) => d0.personajes.includes(p.id));
  const sel = base.personajes?.map((x) => x.id) || [d0.personaje, (propios.find((p) => p.id !== d0.personaje) || propios[0]).id];
  const columna = (i) => `<div class="panel" style="flex:1 1 380px"><h3>Jugador ${i + 1} <span class="tenue">${i ? 'flechas ← →' : 'A / D'}</span></h3>
    <div class="rejilla" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${propios.map((p) => `<button class="boton tarjeta con-imagen chica ${sel[i] === p.id ? 'elegida' : ''}" data-j="${i}" data-p="${p.id}"><img class="mini" data-mini="personaje:${p.id}" alt=""><b>${p.nombre}</b></button>`).join('')}</div></div>`;
  const d = pantalla(`${barraSup()}
    <h2>2 jugadores · elige los personajes</h2>
    <p class="tenue">Carrera en pantalla dividida: gana quien llega primero a la meta. ${propios.length < 2 ? 'Si eligen el mismo, el Jugador 2 usa otro traje. Consigue más personajes en la Tienda.' : ''}</p>
    <div class="fila" style="width:min(1100px,100%);align-items:flex-start">${columna(0)}${columna(1)}</div>
    <button class="boton principal" data-listo>Continuar</button>`);
  d.style.justifyContent = 'flex-start'; d.style.paddingTop = '80px';
  conVolver(d);
  rellenarMiniaturas(d);
  on(d, '[data-j]', ({ j, p }) => { sel[+j] = p; elegirJugadores({ ...base, personajes: sel.map((id) => ({ id })) }); });
  on(d, '[data-listo]', () => {
    const t1 = d0.traje;
    const t2 = sel[0] === sel[1] ? (TRAJES.find((t) => t.id !== t1 && t.id === 'noche') || TRAJES.find((t) => t.id !== t1)).id : t1;
    elegirMundo({ ...base, personajes: [{ id: sel[0], traje: t1 }, { id: sel[1], traje: t2 }] });
  });
}

function elegirOperacion(base) {
  alEscape = () => elegirMundo(base);
  const modoInfo = MODOS.find((m) => m.id === base.modo);
  const d = pantalla(`${barraSup()}
    <h2>${base.dosJugadores ? '2 jugadores · Carrera en pantalla dividida' : modoInfo.nombre} · ${mundoPorId(base.mundo).nombre}</h2>
    <p class="tenue">${base.dosJugadores ? 'Jugador 1: A / D y Q · Jugador 2: flechas y Enter' : 'Elige la operación'}</p>
    <div class="rejilla" style="width:min(1100px,100%);grid-template-columns:repeat(5,1fr)">
      ${OPERACIONES.map((o) => {
        let est = 0; for (let n = 1; n <= 10; n++) est += estrellasDe(base.modo, o.id, n);
        return `<button class="boton tarjeta op" style="--c:${COLORES[o.id]}" data-o="${o.id}"><span class="sim">${o.simbolo}</span><h3>${o.nombre}</h3><span class="estrellas">★ ${est}/30</span></button>`;
      }).join('')}
    </div>`);
  conVolver(d, alEscape);
  on(d, '[data-o]', ({ o }) => elegirNivel({ ...base, op: o }));
}

function elegirNivel(base) {
  alEscape = () => elegirOperacion(base);
  const color = COLORES[base.op];
  let velocidad = VELOCIDADES[P().velocidad] ? P().velocidad : 'normal';
  const d = pantalla(`${barraSup()}
    <h2>${OPERACIONES.find((o) => o.id === base.op).nombre} · elige el nivel</h2>
    <div class="niveles" style="--c:${color}">
      ${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<button class="nivel" style="--c:${color}" data-n="${n}">${n}
        <span class="est">${estrellasTexto(estrellasDe(base.modo, base.op, n))}</span></button>`).join('')}
    </div>
    <div class="velocidades">${Object.entries(VELOCIDADES).map(([id, v]) => `<button class="boton chip-vel ${id === velocidad ? 'elegida' : ''}" data-v="${id}">${v.nombre}${v.puntos > 1 ? ` <span class="tenue">×${v.puntos} puntos</span>` : ''}</button>`).join('')}</div>
    <p class="tenue">Todos los niveles y mundos están abiertos. Nivel más alto = números más grandes y menos tiempo.</p>`);
  conVolver(d, alEscape);
  on(d, '[data-v]', ({ v }, b) => {
    velocidad = v; P().velocidad = v; guardar();
    d.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('elegida', x === b));
  });
  on(d, '[data-n]', ({ n }) => jugar({ ...base, nivel: +n, velocidad }));
}

function repaso() {
  const lista = problemasDeRepaso(15);
  if (!lista.length) {
    alEscape = inicio;
    const d = pantalla(`${barraSup()}<div class="panel dialogo"><h2>Repaso</h2><p>Todavía no hay operaciones para repasar. Cuando falles alguna, aparecerá aquí para practicarla sin reloj.</p></div>`);
    conVolver(d); return;
  }
  const ops = [...new Set(lista.map((p) => p.op))];
  jugar({ modo: 'torre', op: ops.length === 1 ? ops[0] : 'mixto', nivel: 1, practica: true, repaso: lista, mundo: P().mundo });
}

// ---------- Historia ----------
function historia() {
  alEscape = inicio;
  const hecho = P().historia;
  const d = pantalla(`${barraSup()}
    <h2>Historia: La Leyenda de ${JUEGO.nombre}</h2>
    <p class="tenue">Todos los capítulos están abiertos. Juégalos en orden para seguir la historia.</p>
    <div class="rejilla" style="width:min(1100px,100%);grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
      ${CAPITULOS.map((c, i) => `<button class="boton tarjeta op con-imagen" style="--c:${COLORES[c.op]}" data-c="${i}">
        <img class="mini" data-mini="mundo:${c.mundo}" alt="">
        <span class="tenue">Capítulo ${i + 1}${i < hecho ? ' · completado' : ''}</span><h3>${c.titulo}</h3>
        <span class="desc">${MODOS.find((m) => m.id === c.modo).nombre} · ${OPERACIONES.find((o) => o.id === c.op).nombre} · nivel ${c.nivel} · ${mundoPorId(c.mundo).nombre}</span></button>`).join('')}
    </div>`);
  d.style.justifyContent = 'flex-start'; d.style.paddingTop = '80px';
  conVolver(d);
  rellenarMiniaturas(d);
  on(d, '[data-c]', ({ c }) => { mostrarVitrina(CAPITULOS[+c].mundo); dialogo(CAPITULOS[+c].dialogo, () => jugar({ ...CAPITULOS[+c], historia: +c + 1, velocidad: 'normal' })); });
}

function dialogo(lineas, fin) {
  let i = 0;
  const paso = () => {
    if (i >= lineas.length) { removeEventListener('keydown', tecla); fin(); return; }
    const [quien, texto] = lineas[i++];
    const d = pantalla(`<div class="panel dialogo"><div class="quien">${quien}</div><p>${texto}</p><div class="fila"><button class="boton principal" data-sig>Continuar (Enter)</button></div></div>`, { transparente: true });
    d.classList.add('escena-dialogo');
    on(d, '[data-sig]', paso);
  };
  const tecla = (e) => { if (e.key === 'Enter') paso(); };
  addEventListener('keydown', tecla);
  paso();
}

// ---------- Partida ----------
let modo = null;
let ultima = null;
let pausaAbierta = false;

function salirDeModo() {
  if (modo) { modo.destruir(); modo = null; }
  hudRaiz.classList.add('oculto');
  hudRaiz.innerHTML = '';
}

function jugar(opciones) {
  ultima = opciones;
  pantallasRaiz.innerHTML = '';
  ocultarVitrina();
  salirDeModo();
  hudRaiz.classList.remove('oculto');
  alEscape = null;
  modo = new CLASES[opciones.modo](juego, opciones);
}

function pausar() {
  if (!modo || modo.terminado) return;
  modo.pausado = true; pausaAbierta = true;
  const d = pantalla(`<div class="panel" style="display:flex;flex-direction:column;gap:10px;min-width:300px">
    <h2>Pausa</h2>
    <button class="boton principal" data-a="seguir">Continuar</button>
    <button class="boton" data-a="reiniciar">Reiniciar</button>
    <button class="boton" data-a="terminar">Terminar partida</button>
    <button class="boton peligro" data-a="menu">Salir al menú</button></div>`, { transparente: true });
  on(d, '[data-a]', ({ a }) => {
    pausaAbierta = false;
    if (a === 'seguir') continuar();
    if (a === 'reiniciar') jugar(ultima);
    if (a === 'terminar') { pantallasRaiz.innerHTML = ''; modo.pausado = false; modo.terminar(false); }
    if (a === 'menu') inicio();
// Prepara las imágenes de los menús en segundo plano (la primera vez tarda unos segundos; luego quedan guardadas).
setTimeout(() => [...MODOS.map((m) => `modo:${m.id}`), ...MUNDOS.map((m) => `mundo:${m.id}`)].forEach((k) => miniatura(k)), 1500);
  });
}
function continuar() { pausaAbierta = false; pantallasRaiz.innerHTML = ''; if (modo) modo.pausado = false; }

function finPartida(r) {
  const guardable = !r.practica && !r.repaso && !r.duelo;
  let record = false;
  if (guardable) record = terminarPartida(r).record;
  if (r.exito && ultima?.velocidad === 'turbo' && !r.practica) logro('turbo');
  else P().monedas += Math.round(r.monedas / 2);
  guardar();
  let historiaTexto = '';
  if (r.historia && r.exito) {
    if (P().historia < r.historia) P().historia = r.historia;
    if (r.historia === CAPITULOS.length) logro('historia');
    guardar();
    historiaTexto = r.historia < CAPITULOS.length ? `<p>¡Capítulo completado! Se abrió: <b>${CAPITULOS[r.historia].titulo}</b></p>` : '';
  }
  const duelo = r.duelo ? `<div class="panel"><h3>¡Gana el Jugador ${r.duelo.ganador}! <span class="tenue">llegó primero a la meta</span></h3>
    <table><tr><th></th><th>Puntos</th><th>Metros</th></tr><tr><td>Jugador 1</td><td>${r.duelo.j1}</td><td>${r.duelo.m1}</td></tr><tr><td>Jugador 2</td><td>${r.duelo.j2}</td><td>${r.duelo.m2}</td></tr></table></div>` : '';
  const hayNivel = guardable && !r.historia && r.exito && r.nivel < 10;
  const d = pantalla(`<div class="panel" style="text-align:center;min-width:360px;display:flex;flex-direction:column;gap:10px;align-items:center">
    <h2 style="color:${r.exito ? '#2ECC71' : '#F1C40F'}">${r.duelo ? 'Fin del duelo' : r.exito ? '¡Lo lograste!' : r.practica ? 'Práctica terminada' : 'Fin de la partida'}</h2>
    ${guardable ? `<div class="estrellas" style="font-size:46px">${estrellasTexto(r.estrellas)}</div>` : ''}
    <div style="font-size:30px;font-weight:800">${r.puntos.toLocaleString('es')} puntos ${record ? '<span class="chip" style="color:#ffd84a">¡Nuevo récord!</span>' : ''}</div>
    <div class="tenue">Aciertos ${r.aciertos} · Tiros fuera ${r.fallos} · Precisión ${r.precision}% · Mejor combo ${r.mejorCombo} · +${guardable ? r.monedas : Math.round(r.monedas / 2)} monedas</div>
    ${r.aprendidas ? `<p style="color:#2ECC71;margin:0"><b>Aprendiste ${r.aprendidas} operación${r.aprendidas > 1 ? 'es' : ''} que habías fallado.</b></p>` : ''}
    ${r.exito && guardable && r.estrellas < 3 ? '<p class="tenue" style="margin:0">Para 3 estrellas: 90% de precisión o más.</p>' : ''}
    ${historiaTexto}${duelo}
    ${r.fallos ? '<p class="tenue">Tus tiros fuera no se pierden: quedaron en el <b>Repaso</b> para dominarlos.</p>' : ''}
    <div class="fila">
      ${hayNivel ? '<button class="boton principal" data-a="siguiente">Siguiente nivel</button>' : ''}
      ${r.historia && r.exito && r.historia < CAPITULOS.length ? '<button class="boton principal" data-a="capitulo">Siguiente capítulo</button>' : ''}
      <button class="boton" data-a="otra">Jugar otra vez</button>
      <button class="boton" data-a="menu">Menú</button>
    </div></div>`, { transparente: true });
  on(d, '[data-a]', ({ a }) => {
    if (a === 'siguiente') jugar({ ...ultima, nivel: ultima.nivel + 1 });
    if (a === 'otra') jugar(ultima);
    if (a === 'menu') inicio();
// Prepara las imágenes de los menús en segundo plano (la primera vez tarda unos segundos; luego quedan guardadas).
setTimeout(() => [...MODOS.map((m) => `modo:${m.id}`), ...MUNDOS.map((m) => `mundo:${m.id}`)].forEach((k) => miniatura(k)), 1500);
    if (a === 'capitulo') { const c = CAPITULOS[r.historia]; salirDeModo(); mostrarVitrina(c.mundo); dialogo(c.dialogo, () => jugar({ ...c, historia: r.historia + 1, velocidad: 'normal' })); }
  });
  if (r.historia === CAPITULOS.length && r.exito) setTimeout(() => { salirDeModo(); mostrarVitrina('galaxia'); dialogo(CAPITULOS[CAPITULOS.length - 1].final, inicio); }, 300);
}

// ---------- Tienda ----------
function tienda() {
  alEscape = inicio;
  const d0 = P();
  const d = pantalla(`${barraSup()}
    <h2>Tienda</h2>
    <div class="panel" style="width:min(1000px,100%)"><h3>Personajes</h3>
      <div class="rejilla">${PERSONAJES.map((p) => {
        const tiene = d0.personajes.includes(p.id), activo = d0.personaje === p.id;
        return `<button class="boton tarjeta con-imagen" data-p="${p.id}" style="${activo ? 'border-color:#2ECC71' : ''}"><img class="mini" data-mini="personaje:${p.id}" alt=""><h3>${p.nombre}</h3><span class="desc">${p.desc}</span>
          <span class="chip">${activo ? 'En uso' : tiene ? 'Usar' : `● ${p.costo} · ★ ${p.estrellas}`}</span></button>`;
      }).join('')}</div></div>
    <div class="panel" style="width:min(1000px,100%)"><h3>Trajes de Lyra</h3>
      <div class="rejilla">${TRAJES.map((t) => {
        const tiene = d0.trajes.includes(t.id), activo = d0.traje === t.id;
        return `<button class="boton tarjeta" data-t="${t.id}" style="border-left:6px solid ${t.color};${activo ? 'border-color:#2ECC71' : ''}"><h3>${t.nombre}</h3>
          <span style="display:flex;gap:6px"><i style="width:22px;height:22px;border-radius:6px;background:${t.color}"></i><i style="width:22px;height:22px;border-radius:6px;background:${t.acento}"></i></span>
          <span class="chip">${activo ? 'En uso' : tiene ? 'Usar' : `● ${t.costo}`}</span></button>`;
      }).join('')}</div></div>
    <p class="tenue" data-msg></p>`);
  d.style.justifyContent = 'flex-start'; d.style.paddingTop = '80px';
  conVolver(d);
  rellenarMiniaturas(d);
  const resultado = (r) => { if (r === 'ok') { sonar('moneda'); mostrarVitrina(); tienda(); } else { $('[data-msg]', d).textContent = r; sonar('fallo'); } };
  on(d, '[data-p]', ({ p }) => resultado(comprarPersonaje(p)));
  on(d, '[data-t]', ({ t }) => resultado(comprarTraje(t)));
}

// ---------- Misiones y logros ----------
function pantallaMisiones() {
  alEscape = inicio;
  const d0 = P();
  const d = pantalla(`${barraSup()}
    <h2>Misiones de hoy</h2>
    <div class="panel" style="width:min(700px,100%);display:flex;flex-direction:column;gap:12px">
      ${misiones().map((m) => `<div><div style="display:flex;justify-content:space-between"><b>${m.desc}</b><span class="monedas">${m.cobrada ? '✓ Cobrada' : `● ${m.premio}`}</span></div>
        <div class="progreso" style="margin-top:6px"><div style="width:${(m.progreso / m.meta) * 100}%"></div></div><span class="tenue" style="font-size:13px">${m.progreso}/${m.meta}</span></div>`).join('')}
    </div>
    <h2>Logros (${Object.keys(d0.logros).length}/${LOGROS.length})</h2>
    <div class="rejilla" style="width:min(1000px,100%)">
      ${LOGROS.map((l) => `<div class="panel" style="padding:12px 14px;${d0.logros[l.id] ? 'border-color:#F1C40F' : 'opacity:.55'}"><b>${d0.logros[l.id] ? '★ ' : ''}${l.nombre}</b><div class="tenue" style="font-size:14px">${l.desc}</div></div>`).join('')}
    </div>`);
  d.style.justifyContent = 'flex-start'; d.style.paddingTop = '80px';
  conVolver(d);
}

// ---------- Progreso y récords ----------
function pantallaProgreso() {
  alEscape = inicio;
  const r = reporte();
  const nombreOp = (id) => OPERACIONES.find((o) => o.id === id)?.nombre || id;
  const filas = ['suma', 'resta', 'multiplicacion', 'division'].map((op) => {
    const s = r.porOp[op] || { total: 0, precision: 0, promedio: '—' };
    return `<tr><td style="color:${COLORES[op]};font-weight:700">${nombreOp(op)}</td><td>${s.total}</td>
      <td><div class="progreso" style="--c:${COLORES[op]};width:120px;display:inline-block;vertical-align:middle"><div style="width:${s.precision}%"></div></div> ${s.precision}%</td><td>${s.promedio} s</td></tr>`;
  }).join('');
  const debil = Object.entries(r.porOp).filter(([, s]) => s.total >= 5).sort((a, b) => a[1].precision - b[1].precision)[0];
  const records = MODOS.map((m) => `<tr><td>${m.nombre}</td>${OPERACIONES.map((o) => `<td>${(P().records[`${m.id}:${o.id}`] || 0).toLocaleString('es')}</td>`).join('')}</tr>`).join('');
  const d = pantalla(`${barraSup()}
    <h2>Mi progreso</h2>
    <div class="fila" style="width:min(1100px,100%);align-items:flex-start">
      <div class="panel" style="flex:1 1 420px"><h3>Por operación</h3>
        <table><tr><th>Operación</th><th>Respondidas</th><th>Precisión</th><th>Tiempo medio</th></tr>${filas}</table>
        <p class="tenue">Esta semana: ${r.partidasSemana} partidas y ${r.aciertosSemana} aciertos. En total: ${r.totalAciertos} aciertos y ${r.estrellas} estrellas.</p>
        ${debil ? `<p>Para mejorar: practica <b style="color:${COLORES[debil[0]]}">${nombreOp(debil[0])}</b> (${debil[1].precision}% de precisión).</p>` : ''}
      </div>
      <div class="panel" style="flex:1 1 300px"><h3>Lo que más fallas</h3>
        ${r.masFallados.length ? `<div class="fila" style="justify-content:flex-start">${r.masFallados.map((p) => `<span class="chip" style="font-size:16px">${p.texto} = ${p.respuesta}</span>`).join('')}</div>
          <p><button class="boton principal" data-repaso>Repasar ahora</button></p>` : '<p class="tenue">Nada pendiente. ¡Bien!</p>'}
        <h3 style="margin-top:14px">Trucos mentales</h3>
        <ul style="margin:0;padding-left:20px;line-height:1.6">${TRUCOS_GENERALES.map((t) => `<li>${t}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="panel" style="width:min(1100px,100%)"><h3>Récords</h3>
      <table><tr><th>Modo</th>${OPERACIONES.map((o) => `<th style="color:${COLORES[o.id]}">${o.nombre}</th>`).join('')}</tr>${records}</table></div>`);
  d.style.justifyContent = 'flex-start'; d.style.paddingTop = '80px';
  conVolver(d);
  on(d, '[data-repaso]', repaso);
}

// ---------- Ajustes ----------
function pantallaAjustes() {
  alEscape = inicio;
  const d = pantalla(`${barraSup()}
    <h2>Ajustes</h2>
    <div class="panel" style="width:min(520px,100%);display:flex;flex-direction:column;gap:16px">
      <label>Efectos <input type="range" min="0" max="1" step="0.05" value="${ajustes.volumen}" data-vol style="width:100%"></label>
      <label>Música <input type="range" min="0" max="1" step="0.05" value="${ajustes.musica}" data-mus style="width:100%"></label>
      <label>Calidad gráfica
        <select data-cal class="boton" style="width:100%">${['auto', 'ultra', 'alta', 'media', 'baja'].map((c) => `<option value="${c}" ${ajustes.calidad === c ? 'selected' : ''}>${c === 'auto' ? 'Automática (empieza en Ultra)' : c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select></label>
      <label class="interruptor"><input type="checkbox" data-fps ${ajustes.verFps ? 'checked' : ''}> Mostrar FPS</label>
      ${window.kaelum ? `<label class="interruptor"><input type="checkbox" data-pc ${ajustes.pantallaCompleta !== false ? 'checked' : ''}> Pantalla completa</label>` : ''}
      <button class="boton peligro" data-borrar>Borrar todo el progreso</button>
    </div>`);
  conVolver(d);
  const cambiar = () => { volumen(ajustes.volumen, ajustes.musica); guardar(); };
  $('[data-vol]', d).oninput = (e) => { ajustes.volumen = +e.target.value; cambiar(); sonar('click'); };
  $('[data-mus]', d).oninput = (e) => { ajustes.musica = +e.target.value; cambiar(); };
  $('[data-cal]', d).onchange = (e) => {
    ajustes.calidad = e.target.value; guardar();
    motor.autoCalidad = ajustes.calidad === 'auto';
    motor.aplicarCalidad(ajustes.calidad === 'auto' ? 'ultra' : ajustes.calidad);
  };
  $('[data-fps]', d).onchange = (e) => { ajustes.verFps = e.target.checked; guardar(); };
  const pc = $('[data-pc]', d);
  if (pc) pc.onchange = (e) => { ajustes.pantallaCompleta = e.target.checked; guardar(); window.kaelum.pantallaCompleta(e.target.checked); };
  $('[data-borrar]', d).onclick = () => {
    if (confirm('¿Seguro? Se borran estrellas, monedas, trajes y récords. No se puede deshacer.')) { reiniciarTodo(); location.reload(); }
  };
}

const juego = { motor, hudRaiz, pantallasRaiz, pausar, finPartida };
if (import.meta.env.DEV) window.__kaelum = { juego, modo: () => modo, jugar };
if (window.kaelum && ajustes.pantallaCompleta === false) window.kaelum.pantallaCompleta(false);
inicio();
// Prepara las imágenes de los menús en segundo plano (la primera vez tarda unos segundos; luego quedan guardadas).
setTimeout(() => [...MODOS.map((m) => `modo:${m.id}`), ...MUNDOS.map((m) => `mundo:${m.id}`)].forEach((k) => miniatura(k)), 1500);

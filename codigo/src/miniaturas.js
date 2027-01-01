// Imágenes de las tarjetas (mundos, modos y personajes): se renderizan en 3D con los mismos modelos del juego,
// una sola vez, y se guardan en el equipo para que los menús abran al instante.
import * as THREE from 'three';
import { crearEscenario, crearCielo, mundoPorId, piedras } from './mundos.js';
import { crearPersonaje, crearPuerta, crearEnemigo, crearCofre, mat } from './modelos.js';
import { crearEtiqueta, liberar } from './motor.js';
import { TRAJES } from './progreso.js';
import { JUEGO } from './config.js';

const ANCHO = 560, ALTO = 350;
const PREFIJO = `kaelum-mini-${JUEGO.version}b:`;
const memoria = new Map();
// Borra imágenes guardadas por versiones anteriores.
try { Object.keys(localStorage).filter((k) => k.startsWith('kaelum-mini-') && !k.startsWith(PREFIJO)).forEach((k) => localStorage.removeItem(k)); } catch { /* sin almacenamiento */ }
let render = null;
let cola = Promise.resolve();

function renderizador() {
  if (render) return render;
  const canvas = document.createElement('canvas');
  render = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  render.setPixelRatio(1);
  render.setSize(ANCHO, ALTO, false);
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFSoftShadowMap;
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.1;
  render.outputColorSpace = THREE.SRGBColorSpace;
  return render;
}

function escenaDe(idMundo) {
  const m = mundoPorId(idMundo);
  const escena = new THREE.Scene();
  escena.fog = new THREE.Fog(m.cielo.horizonte, m.niebla[0] * 0.8, m.niebla[1] * 0.8);
  const cielo = crearCielo(); cielo.aplicar(m);
  escena.add(cielo.malla);
  escena.add(new THREE.HemisphereLight(m.luz.cielo, m.luz.tierra, m.luz.hemi));
  const sol = new THREE.DirectionalLight(m.luz.sol, m.luz.fuerza);
  sol.position.set(8, 16, 6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02;
  escena.add(sol, sol.target);
  const camara = new THREE.PerspectiveCamera(50, ANCHO / ALTO, 0.1, 260);
  const contenido = new THREE.Group();
  escena.add(contenido);
  return { escena, camara, contenido, cielo, sol, m };
}

function foto({ escena, camara, contenido, cielo }) {
  cielo.malla.position.copy(camara.position);
  const r = renderizador();
  r.render(escena, camara);
  const url = r.domElement.toDataURL('image/jpeg', 0.86);
  liberar(contenido);
  return url;
}

// ---------- Qué se fotografía ----------
function fotoMundo(id) {
  const e = escenaDe(id);
  e.contenido.add(crearEscenario(id, { ancho: 90, largo: 90, libre: 3.2, centroZ: -25, densidad: 1.3 }));
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 90), mat(piedras(e.m).oscura));
  camino.rotation.x = -Math.PI / 2; camino.position.set(0, 0.02, -25); camino.receiveShadow = true;
  e.contenido.add(camino);
  const heroe = crearPersonaje('lyra', TRAJES[0]);
  heroe.position.set(-0.6, 0, -3); heroe.rotation.y = 0.5;
  e.contenido.add(heroe);
  e.sol.target.position.set(0, 0, -6);
  e.camara.position.set(1.6, 2.4, 3.2);
  e.camara.lookAt(-0.4, 1.6, -10);
  return foto(e);
}

function fotoModo(id) {
  const mundoDe = { torre: 'desierto', carrera: 'bosque', castillo: 'nieve', laberinto: 'cristal' };
  const e = escenaDe(mundoDe[id]);
  const pd = piedras(e.m);
  const c = e.contenido;
  if (id === 'torre') {
    c.add(crearEscenario(e.m.id, { ancho: 90, largo: 90, libre: 8, forma: 'circulo' }));
    const col = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 16, 12), mat(pd.oscura)); col.position.y = 8; col.castShadow = true; c.add(col);
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.5, 10), mat(i % 2 ? pd.media : pd.clara));
      p.position.set(Math.cos(i * 0.85) * 4.4, i * 1.8, Math.sin(i * 0.85) * 4.4); p.castShadow = p.receiveShadow = true; c.add(p);
    }
    const runa = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), mat('#F39C12', 2.4));
    runa.position.set(Math.cos(2 * 0.85) * 4.4, 3.6 + 1.3, Math.sin(2 * 0.85) * 4.4); c.add(runa);
    const h = crearPersonaje('lyra', TRAJES[0]); h.scale.setScalar(0.85);
    h.position.set(Math.cos(0.85) * 4.4, 1.8 + 0.25, Math.sin(0.85) * 4.4); c.add(h);
    e.sol.target.position.set(0, 4, 0);
    e.camara.position.set(17, 9, 13); e.camara.lookAt(0, 5.5, 0);
  } else if (id === 'carrera') {
    c.add(crearEscenario(e.m.id, { ancho: 90, largo: 100, libre: 6, centroZ: -30 }));
    const pista = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 100), mat(pd.oscura)); pista.rotation.x = -Math.PI / 2; pista.position.set(0, 0.02, -30); pista.receiveShadow = true; c.add(pista);
    [12, 17, 21].forEach((v, k) => {
      const p = crearPuerta('#2ECC71', 2.3, 3); p.position.set([-2.6, 0, 2.6][k], 0, -10); c.add(p);
      const et = crearEtiqueta(String(v), '#2ECC71', 1.4); et.position.set([-2.6, 0, 2.6][k], 4.1, -10); c.add(et);
    });
    const h = crearPersonaje('lyra', TRAJES[0]); h.rotation.y = Math.PI; h.position.set(0, 0, -2); c.add(h);
    e.sol.target.position.set(0, 0, -6);
    e.camara.position.set(0, 4.2, 5.5); e.camara.lookAt(0, 1.8, -12);
  } else if (id === 'castillo') {
    c.add(crearEscenario(e.m.id, { ancho: 90, largo: 90, libre: 12, centroZ: -25 }));
    const muro = new THREE.Mesh(new THREE.BoxGeometry(24, 3, 1.6), mat(pd.clara)); muro.position.set(0, 1.5, 0.8); muro.castShadow = muro.receiveShadow = true; c.add(muro);
    for (const x of [-9, 9]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 6, 10), mat(pd.clara)); t.position.set(x, 3, 0.8); t.castShadow = true; c.add(t);
      const te = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2.5, 10), mat('#F39C12', 0.2)); te.position.set(x, 7.2, 0.8); c.add(te);
    }
    [['slime', -3, -7, '3 + 4'], ['golem', 2.5, -11, '9 − 5'], ['murcielago', 5, -6, '6 × 2']].forEach(([tipo, x, z, txt]) => {
      const en = crearEnemigo(tipo, '#3498DB'); en.position.x = x; en.position.z = z; en.rotation.y = 0.2; c.add(en);
      const et = crearEtiqueta(txt, '#3498DB', 1.1); et.position.set(x, (tipo === 'golem' ? 3.3 : tipo === 'murcielago' ? 2.6 : 1.8), z); c.add(et);
    });
    e.sol.target.position.set(0, 0, -6);
    e.camara.position.set(0, 8, 9); e.camara.lookAt(0, 1, -8);
  } else {
    c.add(crearEscenario(e.m.id, { ancho: 90, largo: 90, libre: 8.5, centroZ: -20 }));
    const suelo = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 14), mat(pd.oscura)); suelo.position.set(0, -0.15, -7); suelo.receiveShadow = true; c.add(suelo);
    for (const [x, z, w, d] of [[-7, -7, 0.6, 14], [7, -7, 0.6, 14], [-6.3, -13.7, 1.4, 0.6], [-2.1, -13.7, 1.9, 0.6], [2.1, -13.7, 1.9, 0.6], [6.3, -13.7, 1.4, 0.6]]) {
      const mm = new THREE.Mesh(new THREE.BoxGeometry(w, 2.6, d), mat(pd.clara)); mm.position.set(x, 1.3, z); mm.castShadow = mm.receiveShadow = true; c.add(mm);
    }
    [24, 28, 32].forEach((v, k) => {
      const p = crearPuerta('#F39C12', 2.1, 2.5); p.position.set([-4.2, 0, 4.2][k], 0, -13.7); c.add(p);
      const et = crearEtiqueta(String(v), '#F39C12', 1.15); et.position.set([-4.2, 0, 4.2][k], 3.3, -13.7); c.add(et);
    });
    const cofre = crearCofre(); cofre.position.set(4, 0, -6); cofre.rotation.y = -0.5; c.add(cofre);
    const h = crearPersonaje('lyra', TRAJES[0]); h.rotation.y = Math.PI; h.position.set(-1, 0, -4); c.add(h);
    e.sol.target.position.set(0, 0, -7);
    e.camara.position.set(0, 9.5, 3.5); e.camara.lookAt(0, 0, -9);
  }
  return foto(e);
}

const MUNDO_PERSONAJE = { lyra: 'bosque', robot: 'galaxia', zorra: 'cristal', maga: 'cristal', astronauta: 'galaxia', pirata: 'oceano', dragon: 'volcan', oso: 'nieve', caballero: 'desierto' };
function fotoPersonaje(id) {
  const e = escenaDe(MUNDO_PERSONAJE[id] || 'bosque');
  e.contenido.add(crearEscenario(e.m.id, { ancho: 70, largo: 70, libre: 3, forma: 'circulo', centroZ: 0 }));
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.4, 10), mat(piedras(e.m).media)); ped.position.y = 0.2; ped.receiveShadow = ped.castShadow = true;
  e.contenido.add(ped);
  const h = crearPersonaje(id, TRAJES[0]);
  h.position.set(id === 'lyra' ? -0.45 : 0, 0.4, 0); h.rotation.y = 0.45;
  e.contenido.add(h);
  e.camara.position.set(0.9, 1.75, 3.1); e.camara.lookAt(0, 1.2, 0);
  return foto(e);
}

const FOTOS = { mundo: fotoMundo, modo: fotoModo, personaje: fotoPersonaje };

/** Devuelve (promesa) la imagen de una tarjeta. clave: 'mundo:bosque', 'modo:torre', 'personaje:lyra'. */
export function miniatura(clave) {
  if (memoria.has(clave)) return Promise.resolve(memoria.get(clave));
  let guardada = null;
  try { guardada = localStorage.getItem(PREFIJO + clave); } catch { /* sin almacenamiento */ }
  if (guardada) { memoria.set(clave, guardada); return Promise.resolve(guardada); }
  const [tipo, id] = clave.split(':');
  cola = cola.then(() => new Promise((listo) => setTimeout(() => {
    let url = '';
    try { url = memoria.get(clave) || FOTOS[tipo](id); } catch (e) { console.warn('Miniatura', clave, e); }
    if (url) {
      memoria.set(clave, url);
      try { localStorage.setItem(PREFIJO + clave, url); } catch { /* lleno: solo en memoria */ }
    }
    listo(url);
  }, 0)));
  return cola;
}

/** Rellena las <img data-mini="..."> de un contenedor a medida que se generan. */
export function rellenarMiniaturas(raiz) {
  raiz.querySelectorAll('img[data-mini]').forEach((img) => {
    miniatura(img.dataset.mini).then((url) => { if (url && img.isConnected) { img.src = url; img.classList.add('lista'); } });
  });
}

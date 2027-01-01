// Modelos low poly. Por defecto se construyen con geometría propia (cero descargas, muy livianos).
// Si pones modelos .glb de Kenney o Quaternius (licencia CC0) en public/modelos/, se usan en su lugar:
//   public/modelos/personajes/<id>.glb  (lyra, fenn, zorra, astronauta, dragon, caballero)
//   public/modelos/enemigos/<tipo>.glb  (slime, golem, murcielago, jefe)
//   public/modelos/escenario/<nombre>.glb (arbol, roca, cofre)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// ---------- Materiales y geometrías compartidas ----------
const materiales = new Map();
export function mat(color, brillo = 0, opciones = {}) {
  const k = `${color}|${brillo}|${opciones.transparente || 0}`;
  if (!materiales.has(k)) {
    materiales.set(k, new THREE.MeshStandardMaterial({
      color, flatShading: true, roughness: 0.75, metalness: 0.05,
      emissive: brillo ? color : '#000000', emissiveIntensity: brillo,
      transparent: !!opciones.transparente, opacity: opciones.transparente || 1,
    }));
  }
  return materiales.get(k);
}

const geos = new Map();
function geo(clave, crear) {
  if (!geos.has(clave)) { const g = crear(); g.userData.compartida = true; geos.set(clave, g); }
  return geos.get(clave);
}
const G = {
  caja: () => geo('caja', () => new THREE.BoxGeometry(1, 1, 1)),
  esfera: () => geo('esfera', () => new THREE.IcosahedronGeometry(0.5, 0)),
  esfera1: () => geo('esfera1', () => new THREE.IcosahedronGeometry(0.5, 1)),
  cono: () => geo('cono', () => new THREE.ConeGeometry(0.5, 1, 6)),
  cil: () => geo('cil', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 6)),
  tronco: () => geo('tronco', () => new THREE.CylinderGeometry(0.35, 0.5, 1, 6)),
  dodeca: () => geo('dodeca', () => new THREE.DodecahedronGeometry(0.5, 0)),
  arco: () => geo('arco', () => new THREE.TorusGeometry(0.55, 0.05, 4, 12, Math.PI)),
  cuerda: () => geo('cuerda', () => new THREE.CylinderGeometry(0.01, 0.01, 1.1, 3)),
};

function pieza(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
  const me = new THREE.Mesh(g, m);
  me.position.set(x, y, z); me.scale.set(sx, sy, sz);
  me.castShadow = true; me.receiveShadow = true;
  return me;
}

// ---------- Personajes ----------
function cuerpoHumanoide({ ropa, acento, piel = '#f1c7a0', pelo = '#3b2a4a' }) {
  const g = new THREE.Group();
  const piernaI = pieza(G.cil(), mat('#2b2d4a'), -0.16, 0.35, 0, 0.18, 0.7, 0.18);
  const piernaD = pieza(G.cil(), mat('#2b2d4a'), 0.16, 0.35, 0, 0.18, 0.7, 0.18);
  const torso = pieza(G.tronco(), mat(ropa), 0, 1.0, 0, 0.62, 0.7, 0.45);
  const cinturon = pieza(G.cil(), mat(acento, 0.6), 0, 0.72, 0, 0.6, 0.08, 0.45);
  const cabeza = pieza(G.esfera1(), mat(piel), 0, 1.6, 0, 0.5);
  const cabello = pieza(G.esfera(), mat(pelo), 0, 1.72, -0.05, 0.55, 0.42, 0.55);
  const brazoI = pieza(G.cil(), mat(ropa), -0.42, 1.0, 0, 0.14, 0.6, 0.14);
  const brazoD = pieza(G.cil(), mat(ropa), 0.42, 1.0, 0, 0.14, 0.6, 0.14);
  const ojoI = pieza(G.caja(), mat('#1b1f3b'), -0.1, 1.62, 0.24, 0.06, 0.08, 0.02);
  const ojoD = pieza(G.caja(), mat('#1b1f3b'), 0.1, 1.62, 0.24, 0.06, 0.08, 0.02);
  g.add(piernaI, piernaD, torso, cinturon, cabeza, cabello, brazoI, brazoD, ojoI, ojoD);
  g.userData.partes = { piernaI, piernaD, brazoI, brazoD, cabeza, torso };
  return g;
}

function animarHumanoide(g, t, velocidad) {
  const p = g.userData.partes;
  const s = Math.sin(t * 10) * 0.6 * velocidad;
  p.piernaI.rotation.x = s; p.piernaD.rotation.x = -s;
  p.brazoI.rotation.x = -s * 0.8; p.brazoD.rotation.x = s * 0.8;
  g.position.y = Math.abs(Math.sin(t * 10)) * 0.08 * velocidad;
}

export function crearLyra(traje) {
  const g = cuerpoHumanoide({ ropa: traje.color, acento: traje.acento, pelo: '#e8d6ff' });
  const capa = pieza(G.caja(), mat(traje.acento, 0.15), 0, 1.0, -0.28, 0.6, 0.9, 0.05);
  const arco = pieza(G.arco(), mat(traje.acento, 2.2), 0.55, 1.05, 0.15, 1);
  arco.rotation.z = -Math.PI / 2;
  const cuerda = pieza(G.cuerda(), mat('#ffffff', 1.5), 0.55, 1.05, 0.15);
  const carcaj = pieza(G.cil(), mat('#6b4a2b'), -0.18, 1.15, -0.32, 0.16, 0.55, 0.16);
  carcaj.rotation.z = 0.4;
  g.add(capa, arco, cuerda, carcaj);
  g.userData.arco = arco;
  return g;
}

export function crearFenn() {
  const g = new THREE.Group();
  const pelaje = mat('#c9d3e6'), oscuro = mat('#6e7b99'), ojo = mat('#5ff3ff', 2);
  const cuerpo = pieza(G.dodeca(), pelaje, 0, 0.6, 0, 0.7, 0.55, 1.1);
  const cabeza = pieza(G.dodeca(), pelaje, 0, 0.9, 0.6, 0.5);
  const hocico = pieza(G.cono(), oscuro, 0, 0.85, 0.95, 0.2, 0.35, 0.2);
  hocico.rotation.x = Math.PI / 2;
  const orejaI = pieza(G.cono(), oscuro, -0.15, 1.2, 0.55, 0.14, 0.28, 0.14);
  const orejaD = pieza(G.cono(), oscuro, 0.15, 1.2, 0.55, 0.14, 0.28, 0.14);
  const cola = pieza(G.cono(), pelaje, 0, 0.75, -0.7, 0.2, 0.6, 0.2);
  cola.rotation.x = -2.2;
  const ojoI = pieza(G.caja(), ojo, -0.12, 0.95, 0.82, 0.06, 0.05, 0.02);
  const ojoD = pieza(G.caja(), ojo, 0.12, 0.95, 0.82, 0.06, 0.05, 0.02);
  const patas = [[-0.2, 0.35], [0.2, 0.35], [-0.2, -0.35], [0.2, -0.35]].map(([x, z]) => pieza(G.cil(), oscuro, x, 0.2, z, 0.13, 0.42, 0.13));
  g.add(cuerpo, cabeza, hocico, orejaI, orejaD, cola, ojoI, ojoD, ...patas);
  g.userData.patas = patas; g.userData.cola = cola;
  g.scale.setScalar(0.85);
  return g;
}

function crearZorra() {
  const g = cuerpoHumanoide({ ropa: '#2a2438', acento: '#ff7a1a', piel: '#ff8a3d', pelo: '#ff8a3d' });
  const mascara = pieza(G.caja(), mat('#15121f'), 0, 1.62, 0.2, 0.45, 0.14, 0.15);
  const orejaI = pieza(G.cono(), mat('#ff8a3d'), -0.16, 1.98, 0, 0.16, 0.3, 0.16);
  const orejaD = pieza(G.cono(), mat('#ff8a3d'), 0.16, 1.98, 0, 0.16, 0.3, 0.16);
  const cola = pieza(G.cono(), mat('#ff8a3d'), 0, 0.75, -0.5, 0.35, 0.9, 0.35);
  cola.rotation.x = -2;
  const punta = pieza(G.cono(), mat('#fff4e6'), 0, 0.5, -0.86, 0.2, 0.3, 0.2);
  punta.rotation.x = -2;
  const cinta = pieza(G.caja(), mat('#ff3b6b', 0.8), 0, 1.75, 0, 0.56, 0.08, 0.56);
  g.add(mascara, orejaI, orejaD, cola, punta, cinta);
  return g;
}

function crearAstronauta() {
  const g = cuerpoHumanoide({ ropa: '#e9eef7', acento: '#4fc3ff', piel: '#f1c7a0' });
  const casco = pieza(G.esfera1(), mat('#a8e6ff', 0.4, { transparente: 0.45 }), 0, 1.62, 0, 0.72);
  const mochila = pieza(G.caja(), mat('#c7cfdd'), 0, 1.05, -0.32, 0.5, 0.6, 0.2);
  const luz = pieza(G.esfera(), mat('#ff5f5f', 2), 0, 1.35, -0.43, 0.08);
  g.add(casco, mochila, luz);
  return g;
}

function crearDragoncito() {
  const g = new THREE.Group();
  const verde = mat('#3ccf7a'), claro = mat('#c9f7a6'), cuerno = mat('#fff3c4');
  const cuerpo = pieza(G.dodeca(), verde, 0, 0.8, 0, 0.9, 1, 0.8);
  const panza = pieza(G.dodeca(), claro, 0, 0.75, 0.2, 0.6, 0.75, 0.5);
  const cabeza = pieza(G.dodeca(), verde, 0, 1.55, 0.1, 0.7);
  const hocico = pieza(G.dodeca(), verde, 0, 1.45, 0.45, 0.4, 0.3, 0.35);
  const c1 = pieza(G.cono(), cuerno, -0.18, 1.95, 0, 0.1, 0.3, 0.1);
  const c2 = pieza(G.cono(), cuerno, 0.18, 1.95, 0, 0.1, 0.3, 0.1);
  const alaI = pieza(G.cono(), mat('#2a9d5c'), -0.6, 1.1, -0.2, 0.15, 0.8, 0.6); alaI.rotation.z = 1.2;
  const alaD = pieza(G.cono(), mat('#2a9d5c'), 0.6, 1.1, -0.2, 0.15, 0.8, 0.6); alaD.rotation.z = -1.2;
  const cola = pieza(G.cono(), verde, 0, 0.5, -0.6, 0.25, 0.9, 0.25); cola.rotation.x = -1.9;
  const ojoI = pieza(G.caja(), mat('#1b1f3b'), -0.15, 1.6, 0.38, 0.08, 0.1, 0.02);
  const ojoD = pieza(G.caja(), mat('#1b1f3b'), 0.15, 1.6, 0.38, 0.08, 0.1, 0.02);
  const pI = pieza(G.cil(), verde, -0.25, 0.2, 0, 0.22, 0.4, 0.22);
  const pD = pieza(G.cil(), verde, 0.25, 0.2, 0, 0.22, 0.4, 0.22);
  g.add(cuerpo, panza, cabeza, hocico, c1, c2, alaI, alaD, cola, ojoI, ojoD, pI, pD);
  g.userData.partes = { piernaI: pI, piernaD: pD, brazoI: alaI, brazoD: alaD, cabeza, torso: cuerpo };
  return g;
}

function crearCaballero() {
  const g = cuerpoHumanoide({ ropa: '#9aa6bd', acento: '#ffd84a', piel: '#f1c7a0' });
  const yelmo = pieza(G.cil(), mat('#c3ccdc'), 0, 1.65, 0, 0.55, 0.55, 0.55);
  const visera = pieza(G.caja(), mat('#1b1f3b'), 0, 1.65, 0.26, 0.4, 0.08, 0.05);
  const pluma = pieza(G.cono(), mat('#e74c3c', 0.4), 0, 2.05, -0.05, 0.12, 0.4, 0.3);
  const escudo = pieza(G.caja(), mat('#3452a8'), -0.55, 1.0, 0.15, 0.08, 0.6, 0.5);
  const emblema = pieza(G.caja(), mat('#ffd84a', 1), -0.6, 1.0, 0.15, 0.02, 0.25, 0.2);
  const espada = pieza(G.caja(), mat('#e8f1ff', 1.2), 0.55, 1.2, 0.2, 0.06, 0.9, 0.12);
  g.add(yelmo, visera, pluma, escudo, emblema, espada);
  return g;
}

function crearRobot() {
  const g = cuerpoHumanoide({ ropa: '#8fa3c0', acento: '#5ff3ff', piel: '#b9c6da', pelo: '#b9c6da' });
  const metal = mat('#c7d2e6');
  const cabeza = pieza(G.caja(), metal, 0, 1.66, 0, 0.62, 0.52, 0.56);
  const visor = pieza(G.caja(), mat('#5ff3ff', 2.2), 0, 1.68, 0.29, 0.46, 0.14, 0.03);
  const antena = pieza(G.cil(), metal, 0, 2.05, 0, 0.04, 0.3, 0.04);
  const bolita = pieza(G.esfera(), mat('#ff5fd2', 2.5), 0, 2.24, 0, 0.13);
  const pecho = pieza(G.caja(), mat('#F1C40F', 1.2), 0, 1.08, 0.24, 0.22, 0.16, 0.03);
  const orejaI = pieza(G.cil(), mat('#6e7fa0'), -0.33, 1.66, 0, 0.16, 0.1, 0.16); orejaI.rotation.z = Math.PI / 2;
  const orejaD = pieza(G.cil(), mat('#6e7fa0'), 0.33, 1.66, 0, 0.16, 0.1, 0.16); orejaD.rotation.z = Math.PI / 2;
  g.add(cabeza, visor, antena, bolita, pecho, orejaI, orejaD);
  return g;
}

function crearMaga() {
  const g = cuerpoHumanoide({ ropa: '#5b3fd1', acento: '#ffd84a', piel: '#f1c7a0', pelo: '#ff9ad5' });
  const falda = pieza(G.cono(), mat('#4a2fb8'), 0, 0.55, 0, 0.9, 0.9, 0.9);
  const sombrero = pieza(G.cono(), mat('#3a2596'), 0, 2.2, -0.05, 0.62, 0.9, 0.62);
  sombrero.rotation.x = -0.15;
  const ala = pieza(G.cil(), mat('#3a2596'), 0, 1.86, 0, 0.95, 0.05, 0.95);
  const banda = pieza(G.cil(), mat('#ffd84a', 1), 0, 1.92, 0, 0.6, 0.08, 0.6);
  const baston = pieza(G.cil(), mat('#8a5a2b'), 0.55, 1.0, 0.15, 0.06, 1.9, 0.06);
  const gema = pieza(G.dodeca(), mat('#5ff3ff', 2.6), 0.55, 2.05, 0.15, 0.24);
  g.add(falda, sombrero, ala, banda, baston, gema);
  return g;
}

function crearPirata() {
  const g = cuerpoHumanoide({ ropa: '#c0392b', acento: '#f1c40f', piel: '#e2a97e', pelo: '#2b1a12' });
  const chaleco = pieza(G.tronco(), mat('#2b2d4a'), 0, 1.02, 0.02, 0.66, 0.62, 0.48);
  const gorro = pieza(G.cil(), mat('#1b1f2e'), 0, 1.9, 0, 0.78, 0.12, 0.6);
  const copa = pieza(G.cil(), mat('#1b1f2e'), 0, 2.05, 0, 0.5, 0.3, 0.44);
  const calavera = pieza(G.esfera(), mat('#ffffff', 0.6), 0, 2.05, 0.23, 0.12);
  const parche = pieza(G.caja(), mat('#111'), 0.1, 1.63, 0.25, 0.12, 0.1, 0.02);
  const espada = pieza(G.caja(), mat('#e8f1ff', 1), 0.55, 1.15, 0.22, 0.05, 0.8, 0.1);
  espada.rotation.z = -0.3;
  const guarda = pieza(G.caja(), mat('#f1c40f', 0.8), 0.5, 0.78, 0.22, 0.25, 0.05, 0.12);
  g.add(chaleco, gorro, copa, calavera, parche, espada, guarda);
  return g;
}

function crearOso() {
  const g = new THREE.Group();
  const pelo = mat('#8a5a35'), claro = mat('#d9ad7c'), oscuro = mat('#3b2616');
  const cuerpo = pieza(G.dodeca(), pelo, 0, 0.95, 0, 1, 1.15, 0.85);
  const panza = pieza(G.dodeca(), claro, 0, 0.9, 0.22, 0.65, 0.8, 0.5);
  const cabeza = pieza(G.dodeca(), pelo, 0, 1.78, 0.05, 0.72);
  const hocico = pieza(G.dodeca(), claro, 0, 1.7, 0.36, 0.34, 0.26, 0.28);
  const nariz = pieza(G.esfera(), oscuro, 0, 1.76, 0.5, 0.1);
  const orejaI = pieza(G.esfera(), pelo, -0.28, 2.1, 0, 0.22);
  const orejaD = pieza(G.esfera(), pelo, 0.28, 2.1, 0, 0.22);
  const ojoI = pieza(G.caja(), oscuro, -0.13, 1.86, 0.32, 0.07, 0.09, 0.02);
  const ojoD = pieza(G.caja(), oscuro, 0.13, 1.86, 0.32, 0.07, 0.09, 0.02);
  const ala = pieza(G.cil(), mat('#c9a063'), 0, 2.13, 0, 0.9, 0.05, 0.9);
  const copa = pieza(G.cil(), mat('#c9a063'), 0, 2.25, 0, 0.5, 0.24, 0.5);
  const cinta = pieza(G.cil(), mat('#2ECC71', 0.6), 0, 2.17, 0, 0.52, 0.06, 0.52);
  const mochila = pieza(G.caja(), mat('#3c7fb8'), 0, 1.05, -0.45, 0.6, 0.7, 0.3);
  const brazoI = pieza(G.cil(), pelo, -0.5, 1.05, 0, 0.24, 0.6, 0.24);
  const brazoD = pieza(G.cil(), pelo, 0.5, 1.05, 0, 0.24, 0.6, 0.24);
  const piernaI = pieza(G.cil(), pelo, -0.24, 0.22, 0, 0.28, 0.44, 0.28);
  const piernaD = pieza(G.cil(), pelo, 0.24, 0.22, 0, 0.28, 0.44, 0.28);
  g.add(cuerpo, panza, cabeza, hocico, nariz, orejaI, orejaD, ojoI, ojoD, ala, copa, cinta, mochila, brazoI, brazoD, piernaI, piernaD);
  g.userData.partes = { piernaI, piernaD, brazoI, brazoD, cabeza, torso: cuerpo };
  return g;
}

/** Personaje jugable completo (Lyra incluye a Fenn a su lado). */
export function crearPersonaje(id, traje) {
  const g = new THREE.Group();
  let heroe;
  if (id === 'zorra') heroe = crearZorra();
  else if (id === 'astronauta') heroe = crearAstronauta();
  else if (id === 'dragon') heroe = crearDragoncito();
  else if (id === 'caballero') heroe = crearCaballero();
  else if (id === 'robot') heroe = crearRobot();
  else if (id === 'maga') heroe = crearMaga();
  else if (id === 'pirata') heroe = crearPirata();
  else if (id === 'oso') heroe = crearOso();
  else heroe = crearLyra(traje);
  g.add(heroe);
  let fenn = null;
  if (id === 'lyra') { fenn = crearFenn(); fenn.position.set(1.1, 0, 0.2); g.add(fenn); }
  g.userData = { heroe, fenn, t: Math.random() * 10 };
  g.userData.animar = (dt, velocidad = 0) => {
    g.userData.t += dt;
    const t = g.userData.t;
    if (heroe.userData.partes) animarHumanoide(heroe, t, velocidad);
    if (!velocidad) heroe.position.y = Math.sin(t * 2) * 0.03;
    if (fenn) {
      const s = Math.sin(t * 12) * 0.5 * velocidad;
      fenn.userData.patas.forEach((p, i) => (p.rotation.x = i % 2 ? s : -s));
      fenn.userData.cola.rotation.y = Math.sin(t * 6) * 0.4;
    }
  };
  intentarGlb(`modelos/personajes/${id}.glb`, heroe, 1.8);
  if (fenn) intentarGlb('modelos/personajes/fenn.glb', fenn, 1);
  return g;
}

// ---------- Enemigos ----------
export function crearEnemigo(tipo = 'slime', color = '#e74c3c') {
  const g = new THREE.Group();
  if (tipo === 'golem' || tipo === 'jefe') {
    const piedra = mat(tipo === 'jefe' ? '#4a3f6b' : '#6d7386');
    const cuerpo = pieza(G.dodeca(), piedra, 0, 1.1, 0, 1.3, 1.4, 1);
    const cabeza = pieza(G.dodeca(), piedra, 0, 2.1, 0.1, 0.7);
    const ojo = mat(color, 2.5);
    g.add(cuerpo, cabeza, pieza(G.caja(), ojo, -0.15, 2.15, 0.42, 0.12, 0.08, 0.05), pieza(G.caja(), ojo, 0.15, 2.15, 0.42, 0.12, 0.08, 0.05));
    const bI = pieza(G.dodeca(), piedra, -0.9, 1.2, 0, 0.5, 0.9, 0.5), bD = pieza(G.dodeca(), piedra, 0.9, 1.2, 0, 0.5, 0.9, 0.5);
    g.add(bI, bD);
    for (const x of [-0.3, 0.3]) g.add(pieza(G.cil(), piedra, x, 0.3, 0, 0.35, 0.6, 0.35));
    const vetas = pieza(G.caja(), mat(color, 1.8), 0, 1.2, 0.5, 0.15, 0.7, 0.05);
    g.add(vetas);
    if (tipo === 'jefe') {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        g.add(pieza(G.cono(), mat('#ffd84a', 1.5), Math.cos(a) * 0.3, 2.6, Math.sin(a) * 0.3, 0.14, 0.35, 0.14));
      }
      g.scale.setScalar(1.8);
    }
    g.userData.brazos = [bI, bD];
  } else if (tipo === 'murcielago') {
    const cuerpo = pieza(G.dodeca(), mat('#3a2f5a'), 0, 0, 0, 0.6);
    const alaI = pieza(G.cono(), mat('#5b3f8a'), -0.6, 0, 0, 0.1, 0.8, 0.5); alaI.rotation.z = 1.5;
    const alaD = pieza(G.cono(), mat('#5b3f8a'), 0.6, 0, 0, 0.1, 0.8, 0.5); alaD.rotation.z = -1.5;
    const ojo = mat(color, 2.5);
    g.add(cuerpo, alaI, alaD, pieza(G.caja(), ojo, -0.12, 0.08, 0.27, 0.08, 0.06, 0.03), pieza(G.caja(), ojo, 0.12, 0.08, 0.27, 0.08, 0.06, 0.03));
    g.userData.alas = [alaI, alaD];
    g.position.y = 1.5;
  } else {
    const cuerpo = pieza(G.esfera1(), mat(color, 0.35, { transparente: 0.85 }), 0, 0.45, 0, 1, 0.8, 1);
    const ojoB = mat('#ffffff');
    g.add(cuerpo, pieza(G.esfera(), ojoB, -0.18, 0.55, 0.38, 0.18), pieza(G.esfera(), ojoB, 0.18, 0.55, 0.38, 0.18));
    g.add(pieza(G.esfera(), mat('#1b1f3b'), -0.18, 0.55, 0.45, 0.08), pieza(G.esfera(), mat('#1b1f3b'), 0.18, 0.55, 0.45, 0.08));
    g.userData.cuerpo = cuerpo;
  }
  g.userData.tipo = tipo;
  g.userData.t = Math.random() * 10;
  g.userData.animar = (dt) => {
    const u = g.userData; u.t += dt;
    if (u.cuerpo) { const s = 1 + Math.sin(u.t * 6) * 0.08; u.cuerpo.scale.set(1 / s, 0.8 * s, 1 / s); }
    if (u.alas) { const a = Math.sin(u.t * 18) * 0.5; u.alas[0].rotation.z = 1.5 + a; u.alas[1].rotation.z = -1.5 - a; }
    if (u.brazos) { const a = Math.sin(u.t * 4) * 0.3; u.brazos[0].rotation.x = a; u.brazos[1].rotation.x = -a; }
  };
  intentarGlb(`modelos/enemigos/${tipo}.glb`, g, tipo === 'jefe' ? 2.2 : 1.2);
  return g;
}

// ---------- Escenario ----------
export function crearPuerta(color, ancho = 2.2, alto = 3) {
  const g = new THREE.Group();
  const piedra = mat('#5a5f7a');
  g.add(pieza(G.caja(), piedra, -ancho / 2, alto / 2, 0, 0.35, alto, 0.5));
  g.add(pieza(G.caja(), piedra, ancho / 2, alto / 2, 0, 0.35, alto, 0.5));
  g.add(pieza(G.caja(), piedra, 0, alto + 0.15, 0, ancho + 0.35, 0.35, 0.5));
  const panel = pieza(G.caja(), mat(color, 0.9, { transparente: 0.55 }), 0, alto / 2, 0, ancho - 0.35, alto - 0.1, 0.08);
  panel.castShadow = false;
  g.add(panel);
  g.userData.panel = panel;
  return g;
}

export function crearCofre() {
  const g = new THREE.Group();
  g.add(pieza(G.caja(), mat('#8a5a2b'), 0, 0.3, 0, 0.9, 0.6, 0.6));
  const tapa = pieza(G.caja(), mat('#a46c33'), 0, 0.7, 0, 0.92, 0.25, 0.62);
  g.add(tapa, pieza(G.caja(), mat('#ffd84a', 1.5), 0, 0.5, 0.31, 0.2, 0.25, 0.04));
  g.userData.tapa = tapa;
  intentarGlb('modelos/escenario/cofre.glb', g, 0.9);
  return g;
}

export function crearFlecha(color) {
  const g = new THREE.Group();
  const f = pieza(G.cil(), mat(color, 3), 0, 0, 0, 0.06, 0.9, 0.06);
  f.rotation.x = Math.PI / 2;
  const punta = pieza(G.cono(), mat('#ffffff', 3), 0, 0, 0.5, 0.14, 0.25, 0.14);
  punta.rotation.x = Math.PI / 2;
  f.castShadow = false; punta.castShadow = false;
  g.add(f, punta);
  return g;
}

/** Suelo, árboles y rocas con InstancedMesh: cientos de objetos en 4 llamadas de dibujo. */
export function crearDecorado({ ancho = 80, largo = 80, arboles = 60, rocas = 40, libre = 6, suelo = '#2c6e49', centroZ = 0 } = {}) {
  const g = new THREE.Group();
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(ancho, largo, 1, 1), mat(suelo));
  piso.rotation.x = -Math.PI / 2; piso.position.z = centroZ; piso.receiveShadow = true;
  g.add(piso);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const troncos = new THREE.InstancedMesh(G.tronco(), mat('#6b4a2b'), arboles);
  const copas = new THREE.InstancedMesh(G.cono(), mat('#3fae5a'), arboles);
  const copas2 = new THREE.InstancedMesh(G.cono(), mat('#63c96f'), arboles);
  for (let i = 0; i < arboles; i++) {
    let x; do { x = (Math.random() - 0.5) * ancho; } while (Math.abs(x) < libre);
    const z = centroZ + (Math.random() - 0.5) * largo, e = 0.8 + Math.random() * 0.8;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6);
    troncos.setMatrixAt(i, m4.compose(p.set(x, 0.6 * e, z), q, s.set(0.5 * e, 1.2 * e, 0.5 * e)));
    copas.setMatrixAt(i, m4.compose(p.set(x, 1.9 * e, z), q, s.set(1.8 * e, 2 * e, 1.8 * e)));
    copas2.setMatrixAt(i, m4.compose(p.set(x, 2.9 * e, z), q, s.set(1.2 * e, 1.5 * e, 1.2 * e)));
  }
  const piedras = new THREE.InstancedMesh(G.dodeca(), mat('#7d8299'), rocas);
  for (let i = 0; i < rocas; i++) {
    let x; do { x = (Math.random() - 0.5) * ancho; } while (Math.abs(x) < libre - 1);
    const e = 0.3 + Math.random() * 0.9;
    q.setFromEuler(new THREE.Euler(Math.random(), Math.random() * 6, 0));
    piedras.setMatrixAt(i, m4.compose(p.set(x, e * 0.3, centroZ + (Math.random() - 0.5) * largo), q, s.set(e, e * 0.7, e)));
  }
  for (const im of [troncos, copas, copas2, piedras]) { im.castShadow = true; im.receiveShadow = true; g.add(im); }
  // Luciérnagas brillantes (se ven con el bloom).
  const luces = new THREE.InstancedMesh(G.esfera(), mat('#fff3a0', 3), 40);
  for (let i = 0; i < 40; i++) luces.setMatrixAt(i, m4.compose(p.set((Math.random() - 0.5) * ancho, 1 + Math.random() * 4, centroZ + (Math.random() - 0.5) * largo), q.identity(), s.setScalar(0.08)));
  g.add(luces);
  return g;
}

// ---------- Carga opcional de .glb (Kenney / Quaternius) ----------
const cargador = new GLTFLoader();
const cacheGlb = new Map();
function intentarGlb(ruta, destino, altura) {
  if (!cacheGlb.has(ruta)) {
    cacheGlb.set(ruta, fetch(ruta, { method: 'HEAD' })
      .then((r) => (r.ok && !(r.headers.get('content-type') || '').includes('text/html') ? cargador.loadAsync(ruta) : null))
      .catch(() => null));
  }
  cacheGlb.get(ruta).then((gltf) => {
    if (!gltf || !destino.parent) return;
    const m = gltf.scene.clone(true);
    const caja = new THREE.Box3().setFromObject(m);
    const h = caja.max.y - caja.min.y || 1;
    m.scale.setScalar(altura / h);
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    destino.children.forEach((c) => (c.visible = false));
    destino.add(m);
  });
}

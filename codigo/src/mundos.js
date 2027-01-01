// Mundos de Kaelum: cielo, luz, relieve, vegetación y partículas de ambiente de cada uno.
// Todo es geometría propia con InstancedMesh (cientos de objetos en pocas llamadas de dibujo).
import * as THREE from 'three';
import { mat } from './modelos.js';

export const MUNDOS = [
  {
    id: 'bosque', bloom: 0.5, nombre: 'Bosque Esmeralda', desc: 'Pinos, flores y luciérnagas al atardecer.',
    cielo: { arriba: '#24378f', horizonte: '#f6a27a', abajo: '#2b2f55', sol: '#ffd9a0' }, niebla: [45, 140],
    suelo: ['#2d6a4c', '#4f9558'], piedra: '#5d6283',
    luz: { cielo: '#cfe0ff', tierra: '#3a3358', hemi: 1.15, sol: '#ffe6c4', fuerza: 2.6 },
    relieve: 2.6,
    props: [['pino', 70], ['arbusto', 40], ['roca', 28], ['flor', 120], ['pasto', 420], ['nube', 9], ['montana', 9]],
    ambiente: ['luciernagas', '#fff3a0'],
  },
  {
    id: 'desierto', bloom: 0.3, nombre: 'Dunas de Ámbar', desc: 'Cactus, mesetas rojas y un sol que quema.',
    cielo: { arriba: '#2a78d4', horizonte: '#ffe2a8', abajo: '#8a5a3a', sol: '#fff4d0' }, niebla: [50, 150],
    suelo: ['#d49f57', '#efc98a'], piedra: '#b98a5a',
    luz: { cielo: '#fff1d6', tierra: '#a06a3c', hemi: 1.2, sol: '#fff0d0', fuerza: 3.1 },
    relieve: 3.4,
    props: [['cactus', 42], ['roca', 26, '#c98f5a'], ['arbustoSeco', 30], ['meseta', 9], ['nube', 4]],
    ambiente: ['polvo', '#ffe2a8'],
  },
  {
    id: 'nieve', bloom: 0.22, nombre: 'Cumbres Heladas', desc: 'Pinos nevados, hielo brillante y copos que caen.',
    cielo: { arriba: '#4d74c4', horizonte: '#e3eeff', abajo: '#8aa0c8', sol: '#ffffff' }, niebla: [35, 120],
    suelo: ['#e6eefc', '#c9d8f2'], piedra: '#8e9dc2',
    luz: { cielo: '#e8f1ff', tierra: '#7b8fb8', hemi: 1.25, sol: '#ffffff', fuerza: 2.3 },
    relieve: 3.2,
    props: [['pinoNevado', 65], ['hielo', 22], ['roca', 24, '#9aa6c4'], ['montanaNieve', 9], ['nube', 10]],
    ambiente: ['nieve', '#ffffff'],
  },
  {
    id: 'volcan', bloom: 0.7, nombre: 'Volcán Ígneo', desc: 'Ríos de lava, brasas en el aire y cielo rojo.',
    cielo: { arriba: '#170912', horizonte: '#ff6a2a', abajo: '#200a10', sol: '#ff9a4a' }, niebla: [30, 115],
    suelo: ['#2a2030', '#3d2c33'], piedra: '#4d3f4c',
    luz: { cielo: '#ffb08a', tierra: '#3a1010', hemi: 0.95, sol: '#ff9a5a', fuerza: 2.4 },
    relieve: 3,
    props: [['arbolSeco', 34], ['rocaLava', 34], ['grieta', 44], ['volcan', 5], ['humo', 8]],
    ambiente: ['brasas', '#ff8a3d'],
  },
  {
    id: 'oceano', bloom: 0.22, nombre: 'Isla Coral', desc: 'Camino de arena en medio del mar, palmeras y brisa.',
    cielo: { arriba: '#1a86de', horizonte: '#c8f6ff', abajo: '#0d4f7a', sol: '#fffbe8' }, niebla: [50, 160],
    suelo: ['#e3c98c', '#f3e1b0'], piedra: '#c9b48a', agua: '#159fc6', hundir: true, banda: 6,
    luz: { cielo: '#e6fbff', tierra: '#4a8aa0', hemi: 1.25, sol: '#fff8e6', fuerza: 2.9 },
    relieve: 1,
    props: [['palmera', 34], ['roca', 18, '#d8c8a8'], ['isla', 8], ['nube', 12]],
    ambiente: ['brisa', '#ffffff'],
  },
  {
    id: 'cristal', bloom: 0.75, nombre: 'Cavernas de Cristal', desc: 'Cristales que brillan y hongos de luz.',
    cielo: { arriba: '#07041a', horizonte: '#5a2d8a', abajo: '#07041a', sol: '#c58cff' }, niebla: [28, 100], estrellas: 0.45,
    suelo: ['#281a46', '#3b2a66'], piedra: '#4d3a7a',
    luz: { cielo: '#b89cff', tierra: '#1a0f33', hemi: 0.9, sol: '#d8c4ff', fuerza: 1.7 },
    relieve: 3,
    props: [['cristalGrande', 42], ['hongo', 42], ['roca', 24, '#4a3c70'], ['picoCristal', 8]],
    ambiente: ['esporas', '#d39cff'],
  },
  {
    id: 'galaxia', bloom: 0.7, nombre: 'Nebulosa Estelar', desc: 'Asteroides flotantes, planetas y estrellas.',
    cielo: { arriba: '#03020b', horizonte: '#3a1d6e', abajo: '#03020b', sol: '#ffffff' }, niebla: [50, 170], estrellas: 1, planetas: true,
    suelo: ['#332f49', '#4b4568'], piedra: '#4a4a6a',
    luz: { cielo: '#a8b8ff', tierra: '#221c3a', hemi: 1.05, sol: '#ffffff', fuerza: 2.3 },
    relieve: 2.2,
    props: [['asteroide', 26], ['rocaLuna', 34], ['antena', 10], ['cristalGrande', 14]],
    ambiente: ['polvoEstelar', '#aee8ff'],
  },
];

export const mundoPorId = (id) => MUNDOS.find((m) => m.id === id) || MUNDOS[0];

// ---------- Geometrías compartidas ----------
const geos = new Map();
const geo = (k, f) => { if (!geos.has(k)) { const g = f(); g.userData.compartida = true; geos.set(k, g); } return geos.get(k); };
const GEO = {
  caja: () => geo('caja', () => new THREE.BoxGeometry(1, 1, 1)),
  cono: () => geo('cono', () => new THREE.ConeGeometry(0.5, 1, 7)),
  cono4: () => geo('cono4', () => new THREE.ConeGeometry(0.5, 1, 4)),
  cil: () => geo('cil', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 7)),
  tronco: () => geo('tronco', () => new THREE.CylinderGeometry(0.32, 0.5, 1, 6)),
  roca: () => geo('roca', () => new THREE.DodecahedronGeometry(0.5, 0)),
  bola: () => geo('bola', () => new THREE.IcosahedronGeometry(0.5, 1)),
  media: () => geo('media', () => new THREE.SphereGeometry(0.5, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)),
  cristal: () => geo('cristal', () => new THREE.OctahedronGeometry(0.5, 0)),
  mesa: () => geo('mesa', () => new THREE.CylinderGeometry(0.42, 0.5, 1, 7)),
};

// Partes: [geometría, color (o lista de colores), brillo, posición, escala, rotación]
const hojasPalmera = [0, 1.25, 2.5, 3.75, 5].map((a) => {
  const d = new THREE.Vector3(Math.cos(a) * 0.94, -0.34, Math.sin(a) * 0.94);
  return ['cono4', '#3cbf5a', 0, [0.35 + d.x, 3.15 + d.y, d.z], [0.5, 2, 0.14], [0, -a, -Math.PI / 2 - 0.35]];
});
const PROPS = {
  pino: { escala: [0.8, 1.7], partes: [['tronco', '#6b4a2b', 0, [0, 0.6, 0], [0.5, 1.2, 0.5]], ['cono', '#2f9a52', 0, [0, 1.9, 0], [1.9, 2.1, 1.9]], ['cono', '#57c46b', 0, [0, 2.95, 0], [1.25, 1.6, 1.25]]] },
  arbusto: { escala: [0.6, 1.3], partes: [['bola', '#3c9a55', 0, [0, 0.35, 0], [1.1, 0.8, 1.1]], ['bola', '#52b866', 0, [0.35, 0.5, 0.1], [0.7, 0.6, 0.7]]] },
  flor: { escala: [0.7, 1.3], sombra: false, partes: [['cil', '#3c8a45', 0, [0, 0.2, 0], [0.05, 0.4, 0.05]], ['bola', ['#ff7ab8', '#ffd84a', '#7ad8ff', '#ffffff'], 0.5, [0, 0.45, 0], [0.24, 0.16, 0.24]]] },
  pasto: { escala: [0.6, 1.4], sombra: false, partes: [['cono4', ['#4fa865', '#63c070', '#3d8f55'], 0, [0, 0.2, 0], [0.16, 0.45, 0.16]], ['cono4', ['#5cb86e', '#4a9e5e'], 0, [0.12, 0.16, 0.05], [0.12, 0.34, 0.12], [0, 0, 0.3]]] },
  roca: { escala: [0.4, 1.4], partes: [['roca', '#7d8299', 0, [0, 0.22, 0], [1, 0.7, 1]]] },
  nube: { escala: [1, 1.8], flota: [16, 26], sombra: false, partes: [['bola', '#ffffff', 0.12, [0, 0, 0], [4, 1.4, 2.6]], ['bola', '#ffffff', 0.12, [1.6, 0.3, 0.2], [2.6, 1.3, 2]], ['bola', '#ffffff', 0.12, [-1.5, 0.1, -0.2], [2.4, 1.1, 1.8]]] },
  humo: { escala: [1, 1.8], flota: [14, 22], sombra: false, partes: [['bola', '#3a2a2e', 0, [0, 0, 0], [4, 1.6, 2.6]], ['bola', '#4a3236', 0, [1.6, 0.3, 0.2], [2.6, 1.3, 2]]] },
  montana: { escala: [0.8, 1.5], lejos: true, partes: [['cono', '#4a5a8a', 0, [0, 6, 0], [16, 12, 16]], ['cono', '#5c6ea0', 0, [3, 4, 2], [10, 8, 10]]] },
  cactus: { escala: [0.7, 1.4], partes: [['cil', '#3f9a4a', 0, [0, 1, 0], [0.5, 2, 0.5]], ['cil', '#3f9a4a', 0, [0.5, 1.25, 0], [0.26, 0.8, 0.26]], ['cil', '#3f9a4a', 0, [0.3, 0.9, 0], [0.22, 0.42, 0.22], [0, 0, Math.PI / 2]], ['cil', '#3f9a4a', 0, [-0.45, 1.5, 0], [0.24, 0.7, 0.24]], ['cil', '#3f9a4a', 0, [-0.28, 1.2, 0], [0.2, 0.36, 0.2], [0, 0, Math.PI / 2]], ['bola', '#ff6b8a', 0.5, [0, 2.05, 0], [0.26, 0.2, 0.26]]] },
  arbustoSeco: { escala: [0.5, 1.1], partes: [['roca', '#9a7a45', 0, [0, 0.25, 0], [0.9, 0.5, 0.9]]] },
  meseta: { escala: [0.8, 1.5], lejos: true, partes: [['mesa', '#c2703e', 0, [0, 3, 0], [9, 6, 9]], ['mesa', '#d98f55', 0, [0, 6.2, 0], [8.2, 0.5, 8.2]], ['mesa', '#b0653a', 0, [5, 2, 3], [5, 4, 5]]] },
  pinoNevado: { escala: [0.8, 1.7], partes: [['tronco', '#5a3e28', 0, [0, 0.6, 0], [0.5, 1.2, 0.5]], ['cono', '#2b6e4f', 0, [0, 1.9, 0], [1.9, 2.1, 1.9]], ['cono', '#f4f8ff', 0, [0, 2.35, 0], [1.35, 0.9, 1.35]], ['cono', '#2f7a57', 0, [0, 2.95, 0], [1.25, 1.6, 1.25]], ['cono', '#ffffff', 0, [0, 3.45, 0], [0.75, 0.75, 0.75]]] },
  hielo: { escala: [0.6, 1.5], partes: [['cristal', '#aee8ff', 0.9, [0, 0.9, 0], [0.6, 1.8, 0.6]], ['cristal', '#d9f6ff', 0.7, [0.4, 0.5, 0.2], [0.35, 1, 0.35], [0, 0, 0.4]]] },
  montanaNieve: { escala: [0.8, 1.5], lejos: true, partes: [['cono', '#7f8fb5', 0, [0, 6, 0], [15, 12, 15]], ['cono', '#f4f8ff', 0, [0, 10.2, 0], [6.3, 3.6, 6.3]]] },
  arbolSeco: { escala: [0.8, 1.5], partes: [['tronco', '#2e2226', 0, [0, 1, 0], [0.35, 2, 0.35]], ['tronco', '#2e2226', 0, [0.35, 1.75, 0], [0.18, 1, 0.18], [0, 0, -0.8]], ['tronco', '#2e2226', 0, [-0.3, 1.5, 0], [0.16, 0.8, 0.16], [0, 0, 0.9]]] },
  rocaLava: { escala: [0.5, 1.5], partes: [['roca', '#2a2030', 0, [0, 0.3, 0], [1.1, 0.8, 1.1]], ['caja', '#ff5a1a', 2.6, [0, 0.62, 0], [0.9, 0.06, 0.12], [0, 0.5, 0.2]]] },
  grieta: { escala: [0.6, 1.6], sombra: false, partes: [['caja', '#ff6a1a', 2.4, [0, 0.03, 0], [3.2, 0.05, 0.22]], ['caja', '#ffb04a', 2.8, [1.2, 0.035, 0.4], [1.4, 0.05, 0.14], [0, 0.6, 0]]] },
  volcan: { escala: [0.9, 1.4], lejos: true, partes: [['cono', '#332630', 0, [0, 7, 0], [20, 14, 20]], ['cil', '#ff5a1a', 3, [0, 13.7, 0], [3.2, 0.5, 3.2]], ['cono', '#ff7a2a', 2, [0, 12.2, 0], [5, 1.2, 5], [Math.PI, 0, 0]]] },
  palmera: { escala: [0.8, 1.3], partes: [['tronco', '#a57a4a', 0, [0.15, 1.5, 0], [0.3, 3.1, 0.3], [0, 0, -0.1]], ['bola', '#6b4a2b', 0, [0.35, 2.95, 0], [0.5, 0.4, 0.5]], ...hojasPalmera] },
  isla: { escala: [0.8, 1.5], lejos: true, partes: [['media', '#e3c98c', 0, [0, -0.6, 0], [10, 3, 10]], ['cono', '#3cbf5a', 0, [0, 1.6, 0], [4, 2.4, 4]], ['tronco', '#a57a4a', 0, [2, 1.8, 1], [0.4, 3.5, 0.4]]] },
  cristalGrande: { escala: [0.6, 1.6], partes: [['cristal', ['#c58cff', '#5ff3ff', '#ff7ad8'], 1.6, [0, 1.2, 0], [0.8, 2.4, 0.8]], ['cristal', ['#5ff3ff', '#c58cff'], 1.4, [0.5, 0.6, 0.2], [0.45, 1.3, 0.45], [0, 0, 0.5]], ['cristal', ['#ff7ad8', '#9be1ff'], 1.4, [-0.45, 0.5, -0.1], [0.4, 1, 0.4], [0, 0, -0.5]]] },
  hongo: { escala: [0.6, 1.5], partes: [['cil', '#e8dcc8', 0.2, [0, 0.5, 0], [0.22, 1, 0.22]], ['media', ['#ff5fd2', '#5ff3ff', '#c58cff'], 1.3, [0, 0.98, 0], [1.1, 0.7, 1.1]]] },
  picoCristal: { escala: [0.8, 1.4], lejos: true, partes: [['cristal', '#5a3d9a', 0.3, [0, 6, 0], [7, 14, 7]], ['cristal', '#7a5ac8', 0.5, [4, 4, 2], [4, 9, 4], [0, 0, 0.3]]] },
  asteroide: { escala: [0.6, 1.8], flota: [3, 11], partes: [['roca', '#5a5470', 0, [0, 0, 0], [1.6, 1.2, 1.4]], ['cristal', '#5ff3ff', 1.6, [0.55, 0.45, 0], [0.3, 0.6, 0.3]]] },
  rocaLuna: { escala: [0.4, 1.4], partes: [['roca', '#6a6688', 0, [0, 0.2, 0], [1, 0.6, 1]]] },
  antena: { escala: [0.8, 1.2], partes: [['cil', '#8a90b0', 0, [0, 1.2, 0], [0.12, 2.4, 0.12]], ['media', '#c7cce0', 0, [0, 2.3, 0], [1.2, 0.5, 1.2], [Math.PI, 0, 0]], ['bola', '#ff5f5f', 2.5, [0, 2.6, 0], [0.18, 0.18, 0.18]]] },
};

// Relieve: la suma de senos en z usa múltiplos enteros de 2π/largo, así los tramos de la carrera encajan sin cortes.
function ruido(x, z, w) {
  return Math.sin(x * 0.11 + 1.3) * Math.cos(z * w * 2) + 0.55 * Math.sin(x * 0.23 - z * w * 3 + 0.7) + 0.3 * Math.cos(x * 0.47 + z * w * 7);
}
const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const matTerreno = new Map();
const matAgua = new Map();

/**
 * Escenario completo de un mundo: terreno con relieve, agua, vegetación, rocas, nubes y fondo lejano.
 * forma 'pasillo': zona libre a lo largo de z (|x| < libre). forma 'circulo': zona libre alrededor del centro.
 */
export function crearEscenario(id, o = {}) {
  const m = mundoPorId(id);
  const { ancho = 80, largo = 80, libre = 6, centroZ = 0, forma = 'pasillo', densidad = 1 } = o;
  const g = new THREE.Group();
  const w = (Math.PI * 2) / largo;
  const dist = (x, z) => (forma === 'circulo' ? Math.hypot(x, z - centroZ) : Math.abs(x));
  const altura = (x, z) => {
    const k = suave((dist(x, z) - libre) / 7);
    if (!k) return 0;
    const n = ruido(x, z, w);
    if (m.hundir) return k * (-2.6 + n * 0.5);
    return k * m.relieve * (0.55 + n * 0.45);
  };

  // Terreno con colores por vértice.
  const sx = Math.min(110, Math.round(ancho / 1.4)), sz = Math.min(110, Math.round(largo / 1.4));
  const gt = new THREE.PlaneGeometry(ancho, largo, sx, sz);
  gt.rotateX(-Math.PI / 2);
  const pos = gt.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const c1 = new THREE.Color(m.suelo[0]), c2 = new THREE.Color(m.suelo[1]), c = new THREE.Color();
  const fondo = m.agua ? new THREE.Color(m.agua).multiplyScalar(0.5) : null;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) + centroZ;
    const y = altura(x, z);
    pos.setY(i, y);
    const t = 0.5 + 0.5 * Math.sin(x * 0.37 + z * w * 9) * Math.cos(x * 0.19 - z * w * 4);
    c.lerpColors(c1, c2, t);
    if (fondo && y < -0.4) c.lerp(fondo, Math.min(1, (-y - 0.4) / 1.5));
    else if (!m.hundir && y > m.relieve * 0.8) c.offsetHSL(0, -0.05, 0.05);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  gt.setAttribute('color', new THREE.BufferAttribute(col, 3));
  gt.computeVertexNormals();
  if (!matTerreno.has(m.id)) matTerreno.set(m.id, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 }));
  const terreno = new THREE.Mesh(gt, matTerreno.get(m.id));
  terreno.position.z = centroZ;
  terreno.receiveShadow = true;
  g.add(terreno);

  if (m.agua) {
    if (!matAgua.has(m.id)) matAgua.set(m.id, new THREE.MeshStandardMaterial({ color: m.agua, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.86, emissive: m.agua, emissiveIntensity: 0.18 }));
    const agua = new THREE.Mesh(geo('plano', () => new THREE.PlaneGeometry(1, 1)), matAgua.get(m.id));
    agua.rotation.x = -Math.PI / 2; agua.scale.set(ancho, largo, 1);
    agua.position.set(0, -0.32, centroZ);
    agua.receiveShadow = true;
    g.add(agua);
  }

  // Vegetación y objetos.
  const area = ((ancho * largo) / 6400) * densidad;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  for (const [tipo, n0, color] of m.props) {
    const def = PROPS[tipo];
    if (!def) continue;
    const n = Math.max(1, Math.round(n0 * (def.lejos ? Math.sqrt(area) : area)));
    const bases = [];
    for (let k = 0; k < n; k++) {
      let x = 0, z = 0, ok = false;
      for (let intento = 0; intento < 25 && !ok; intento++) {
        if (def.lejos) {
          if (forma === 'circulo') {
            const a = Math.random() * Math.PI * 2, r = ancho * (0.36 + Math.random() * 0.13);
            x = Math.cos(a) * r; z = centroZ + Math.sin(a) * r;
          } else {
            x = (Math.random() < 0.5 ? -1 : 1) * ancho * (0.33 + Math.random() * 0.16);
            z = centroZ + (Math.random() - 0.5) * largo;
          }
          ok = true;
        } else {
          x = (Math.random() - 0.5) * ancho; z = centroZ + (Math.random() - 0.5) * largo;
          const d = dist(x, z);
          ok = d >= libre + 0.6 && (!m.banda || def.flota || d <= libre + m.banda);
        }
      }
      if (!ok) continue;
      const esc = def.escala[0] + Math.random() * (def.escala[1] - def.escala[0]);
      const y = def.flota ? altura(x, z) + def.flota[0] + Math.random() * (def.flota[1] - def.flota[0]) : altura(x, z) - 0.05;
      e.set(def.flota ? Math.random() * 0.6 : 0, Math.random() * Math.PI * 2, def.flota ? Math.random() * 0.6 : 0);
      bases.push(new THREE.Matrix4().compose(v.set(x, y, z), q.setFromEuler(e), s.set(esc, esc, esc)));
    }
    if (!bases.length) continue;
    def.partes.forEach((parte, ip) => {
      const [gk, colorBase, brillo, p, esc, r] = parte;
      const colorParte = ip === 0 && color ? color : colorBase;
      const local = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new THREE.Vector3(...esc));
      const colores = Array.isArray(colorParte) ? colorParte : [colorParte];
      colores.forEach((cc, ci) => {
        const mias = bases.filter((_, i) => i % colores.length === ci);
        if (!mias.length) return;
        const im = new THREE.InstancedMesh(GEO[gk](), mat(cc, brillo), mias.length);
        mias.forEach((b, i) => im.setMatrixAt(i, m4.multiplyMatrices(b, local)));
        im.castShadow = def.sombra !== false && !def.lejos;
        im.receiveShadow = true;
        im.computeBoundingSphere();
        g.add(im);
      });
    });
  }
  g.userData.altura = altura;
  return g;
}

// ---------- Cielo con degradado, sol, estrellas y planetas ----------
export function crearCielo() {
  const u = {
    arriba: { value: new THREE.Color() }, horizonte: { value: new THREE.Color() }, abajo: { value: new THREE.Color() },
    colorSol: { value: new THREE.Color() }, dirSol: { value: new THREE.Vector3(0.35, 0.16, -1).normalize() },
  };
  const malla = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 arriba; uniform vec3 horizonte; uniform vec3 abajo; uniform vec3 colorSol; uniform vec3 dirSol; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 c = h > 0.0 ? mix(horizonte, arriba, pow(clamp(h * 1.6, 0.0, 1.0), 0.7)) : mix(horizonte, abajo, clamp(-h * 4.0, 0.0, 1.0));
        float s = max(dot(d, dirSol), 0.0);
        c += colorSol * (pow(s, 900.0) * 4.0 + pow(s, 14.0) * 0.35);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  malla.geometry.userData.compartida = true;
  malla.frustumCulled = false;
  malla.renderOrder = -10;

  const n = 1600, pe = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, y = Math.random() * 1.1 - 0.1, r = Math.sqrt(1 - Math.min(1, y * y));
    pe[i * 3] = Math.cos(a) * r * 90; pe[i * 3 + 1] = y * 90; pe[i * 3 + 2] = Math.sin(a) * r * 90;
  }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(pe, 3));
  ge.userData.compartida = true;
  const matEstrellas = new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, color: '#ffffff', transparent: true, fog: false, depthWrite: false });
  const estrellas = new THREE.Points(ge, matEstrellas);
  estrellas.frustumCulled = false; estrellas.renderOrder = -9;

  const planetas = new THREE.Group();
  const planeta = (color, r, x, y, z, anillo) => {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.35, fog: false, flatShading: true }));
    p.position.set(x, y, z); p.geometry.userData.compartida = true; planetas.add(p);
    if (anillo) {
      const a = new THREE.Mesh(new THREE.TorusGeometry(r * 1.7, r * 0.12, 3, 48), new THREE.MeshBasicMaterial({ color: anillo, fog: false }));
      a.geometry.userData.compartida = true; a.rotation.x = 1.2; a.position.copy(p.position); planetas.add(a);
    }
  };
  planeta('#ff9a5f', 9, -40, 30, -70, '#ffd8a8');
  planeta('#5fa8ff', 5, 45, 22, -75);
  planeta('#c58cff', 3, 20, 45, -60);
  malla.add(estrellas, planetas);

  return {
    malla,
    aplicar(m) {
      u.arriba.value.set(m.cielo.arriba); u.horizonte.value.set(m.cielo.horizonte);
      u.abajo.value.set(m.cielo.abajo); u.colorSol.value.set(m.cielo.sol);
      estrellas.visible = !!m.estrellas; matEstrellas.opacity = m.estrellas || 0;
      planetas.visible = !!m.planetas;
    },
  };
}

// ---------- Partículas de ambiente que siguen a la cámara ----------
const TIPOS_AMB = {
  luciernagas: { v: [0, 0, 0], azar: 0.5, tam: 5, suma: true, op: 1, alto: [0.4, 5] },
  nieve: { v: [0.4, -1.6, 0], azar: 0.3, tam: 3.5, suma: false, op: 0.95, alto: [0, 14] },
  polvo: { v: [2.2, 0.1, 0.4], azar: 0.4, tam: 2.2, suma: false, op: 0.55, alto: [0, 6] },
  brasas: { v: [0.2, 1.3, 0], azar: 0.5, tam: 4, suma: true, op: 1, alto: [0, 12] },
  brisa: { v: [1.4, 0.05, 0.2], azar: 0.3, tam: 2, suma: false, op: 0.45, alto: [0.5, 8] },
  esporas: { v: [0, 0.45, 0], azar: 0.4, tam: 4, suma: true, op: 1, alto: [0, 9] },
  polvoEstelar: { v: [0.1, 0.1, 0], azar: 0.3, tam: 3, suma: true, op: 1, alto: [0, 12] },
};
const N_AMB = 700;
const CAJA = [28, 0, 30];

class Ambientales {
  constructor(escena) {
    this.off = new Float32Array(N_AMB * 3);
    this.vel = new Float32Array(N_AMB * 3);
    this.pos = new Float32Array(N_AMB * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.userData.compartida = true;
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    this.material = new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, map: tex, transparent: true, depthWrite: false, color: '#ffffff' });
    this.puntos = new THREE.Points(g, this.material);
    this.puntos.frustumCulled = false;
    escena.add(this.puntos);
    this.t = 0;
    this.centro = new THREE.Vector3();
    this.adelante = new THREE.Vector3();
  }

  configurar([tipo, color]) {
    const d = TIPOS_AMB[tipo] || TIPOS_AMB.luciernagas;
    this.d = d;
    this.material.color.set(color);
    this.material.size = d.tam;
    this.material.opacity = d.op;
    this.material.blending = d.suma ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.material.needsUpdate = true;
    for (let i = 0; i < N_AMB; i++) {
      this.off[i * 3] = (Math.random() - 0.5) * CAJA[0] * 2;
      this.off[i * 3 + 1] = d.alto[0] + Math.random() * (d.alto[1] - d.alto[0]);
      this.off[i * 3 + 2] = (Math.random() - 0.5) * CAJA[2] * 2;
      for (let k = 0; k < 3; k++) this.vel[i * 3 + k] = d.v[k] + (Math.random() - 0.5) * d.azar * 2;
    }
  }

  actualizar(dt, camara, visible = true) {
    this.puntos.visible = visible && !!this.d;
    if (!this.puntos.visible) return;
    this.t += dt;
    camara.getWorldDirection(this.adelante); this.adelante.y = 0; this.adelante.normalize();
    this.centro.copy(camara.position).addScaledVector(this.adelante, 14);
    const base = camara.position.y - 5;
    const d = this.d, alto = d.alto[1] - d.alto[0];
    const envolver = (v, min, rango) => ((((v - min) % rango) + rango) % rango) + min;
    for (let i = 0; i < N_AMB; i++) {
      const j = i * 3;
      const osc = Math.sin(this.t * 1.3 + i) * 0.4;
      this.off[j] += (this.vel[j] + osc) * dt;
      this.off[j + 1] += this.vel[j + 1] * dt;
      this.off[j + 2] += (this.vel[j + 2] + Math.cos(this.t + i) * 0.3) * dt;
      const px = envolver(this.centro.x + this.off[j], this.centro.x - CAJA[0], CAJA[0] * 2);
      const pz = envolver(this.centro.z + this.off[j + 2], this.centro.z - CAJA[2], CAJA[2] * 2);
      this.off[j] = px - this.centro.x; this.off[j + 2] = pz - this.centro.z;
      this.off[j + 1] = envolver(this.off[j + 1], d.alto[0], alto);
      this.pos[j] = px; this.pos[j + 1] = Math.max(0, base) + this.off[j + 1]; this.pos[j + 2] = pz;
    }
    this.puntos.geometry.attributes.position.needsUpdate = true;
  }
}

/** Aplica el cielo, la niebla, la luz y las partículas de un mundo al motor. Devuelve la definición del mundo. */
export function aplicarMundo(motor, id) {
  const m = mundoPorId(id);
  if (!motor.cielo) {
    motor.cielo = crearCielo();
    motor.escena.add(motor.cielo.malla);
    motor.ambientales = new Ambientales(motor.escena);
    motor.alCuadro((dt, dtReal) => {
      motor.cielo.malla.position.copy(motor.camara.position);
      motor.ambientales.actualizar(dtReal, motor.camara, motor.nivelCalidad !== 'baja');
    });
  }
  motor.cielo.aplicar(m);
  motor.escena.background.set(m.cielo.abajo);
  motor.escena.fog.color.set(m.cielo.horizonte);
  motor.escena.fog.near = m.niebla[0]; motor.escena.fog.far = m.niebla[1];
  motor.hemi.color.set(m.luz.cielo); motor.hemi.groundColor.set(m.luz.tierra); motor.hemi.intensity = m.luz.hemi;
  motor.sol.color.set(m.luz.sol); motor.sol.intensity = m.luz.fuerza;
  motor.ambientales.configurar(m.ambiente);
  motor.bloom.strength = m.bloom ?? 0.55;
  return m;
}

/** Tonos de piedra del mundo para las construcciones (torre, muros, castillo). */
export function piedras(m) {
  const base = new THREE.Color(m.piedra);
  return {
    clara: '#' + base.clone().offsetHSL(0, 0, 0.08).getHexString(),
    media: '#' + base.getHexString(),
    oscura: '#' + base.clone().offsetHSL(0, 0, -0.1).getHexString(),
  };
}

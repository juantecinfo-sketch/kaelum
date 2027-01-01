// Motor 3D: renderizador, luces, sombras, bloom, partículas, etiquetas y calidad automática.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { CALIDAD } from './config.js';

export class Motor {
  constructor(lienzo) {
    this.lienzo = lienzo;
    this.renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.escena = new THREE.Scene();
    this.escena.background = new THREE.Color('#1B1F3B');
    this.escena.fog = new THREE.Fog('#1B1F3B', 30, 90);

    this.camara = new THREE.PerspectiveCamera(55, 1, 0.1, 260);
    this.camara.position.set(0, 6, 12);
    this.camaras2 = [this.camara.clone(), this.camara.clone()];
    this.pantallaDividida = false;

    this.hemi = new THREE.HemisphereLight('#bfd7ff', '#3a2f5a', 1.1);
    this.escena.add(this.hemi);
    this.sol = new THREE.DirectionalLight('#fff2dd', 2.4);
    this.sol.position.set(8, 16, 6);
    this.sol.castShadow = true;
    const sc = this.sol.shadow.camera;
    sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 80;
    this.sol.shadow.bias = -0.0005;
    this.sol.shadow.normalBias = 0.02;
    this.escena.add(this.sol, this.sol.target);

    // Render con antialias (MSAA) dentro del postproceso.
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    this.pasoRender = new RenderPass(this.escena, this.camara);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 0.82);
    this.composer.addPass(this.pasoRender);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.particulas = new Particulas(this.escena);
    this.actualizadores = new Set();
    this.reloj = new THREE.Clock();
    this.escalaTiempo = 1;

    this.nivelCalidad = 'ultra';
    this.aplicarCalidad('ultra');
    this.fps = { cuadros: 0, t: 0, bajos: 0 };
    this.autoCalidad = true;

    addEventListener('resize', () => this.redimensionar());
    this.redimensionar();
    this.renderer.setAnimationLoop(() => this.cuadro());
  }

  aplicarCalidad(nivel) {
    const c = CALIDAD[nivel];
    this.nivelCalidad = nivel;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, c.pixelRatio));
    this.sol.shadow.mapSize.set(c.sombras, c.sombras);
    this.sol.shadow.map?.dispose(); this.sol.shadow.map = null;
    this.bloom.enabled = c.bloom;
    this.particulas.factor = c.particulas;
    for (const t of [this.composer.renderTarget1, this.composer.renderTarget2]) { if (t.samples !== c.msaa) { t.samples = c.msaa; t.dispose(); } }
    this.redimensionar();
  }

  redimensionar() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w / 2, h / 2);
    this.camara.aspect = w / h; this.camara.updateProjectionMatrix();
    for (const c of this.camaras2) { c.aspect = (w / 2) / h; c.updateProjectionMatrix(); }
  }

  alCuadro(fn) { this.actualizadores.add(fn); return () => this.actualizadores.delete(fn); }

  cuadro() {
    const dtReal = Math.min(this.reloj.getDelta(), 0.05);
    const dt = dtReal * this.escalaTiempo;
    for (const fn of this.actualizadores) fn(dt, dtReal);
    this.particulas.actualizar(dtReal);
    this.medirFps(dtReal);

    if (this.pantallaDividida) {
      const w = innerWidth, h = innerHeight, r = this.renderer;
      r.setScissorTest(true);
      this.camaras2.forEach((cam, i) => {
        r.setViewport(i * w / 2, 0, w / 2, h);
        r.setScissor(i * w / 2, 0, w / 2, h);
        r.render(this.escena, cam);
      });
      r.setScissorTest(false);
      r.setViewport(0, 0, w, h);
    } else if (this.bloom.enabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.escena, this.camara);
    }
  }

  // Baja la calidad sola si el equipo no aguanta 40 FPS de forma sostenida.
  medirFps(dt) {
    const f = this.fps;
    f.cuadros++; f.t += dt;
    if (f.t < 2) return;
    const fps = f.cuadros / f.t;
    f.cuadros = 0; f.t = 0;
    this.fpsActual = Math.round(fps);
    if (!this.autoCalidad) return;
    if (fps < 40) f.bajos++; else f.bajos = 0;
    if (f.bajos >= 2) {
      f.bajos = 0;
      if (this.nivelCalidad === 'ultra') this.aplicarCalidad('alta');
      else if (this.nivelCalidad === 'alta') this.aplicarCalidad('media');
      else if (this.nivelCalidad === 'media') this.aplicarCalidad('baja');
    }
  }

  /** Mueve la luz del sol para que las sombras sigan a un punto (la cámara de sombra es pequeña y rápida). */
  seguirSombra(x, y, z) {
    this.sol.position.set(x + 8, y + 16, z + 6);
    this.sol.target.position.set(x, y, z);
  }

  ambiente(fondo, niebla = [30, 90]) {
    this.escena.background.set(fondo);
    this.escena.fog.color.set(fondo);
    this.escena.fog.near = niebla[0]; this.escena.fog.far = niebla[1];
  }
}

// ---------- Partículas (un solo Points reutilizado: una llamada de dibujo) ----------
const MAX_P = 1500;
class Particulas {
  constructor(escena) {
    this.factor = 1;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(MAX_P * 3);
    this.col = new Float32Array(MAX_P * 3);
    this.vel = new Float32Array(MAX_P * 3);
    this.vida = new Float32Array(MAX_P);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    const tex = texturaPunto();
    const m = new THREE.PointsMaterial({ size: 0.35, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.puntos = new THREE.Points(g, m);
    this.puntos.frustumCulled = false;
    escena.add(this.puntos);
    this.siguiente = 0;
    this.vivas = 0;
  }

  emitir(p, color, cantidad = 30, fuerza = 4, subida = 2) {
    const c = new THREE.Color(color);
    const n = Math.ceil(cantidad * this.factor);
    for (let k = 0; k < n; k++) {
      const i = this.siguiente; this.siguiente = (this.siguiente + 1) % MAX_P;
      this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
      const a = Math.random() * Math.PI * 2, e = Math.random() * 2 - 1, f = fuerza * (0.4 + Math.random() * 0.6);
      this.vel[i * 3] = Math.cos(a) * Math.sqrt(1 - e * e) * f;
      this.vel[i * 3 + 1] = Math.abs(e) * f + subida;
      this.vel[i * 3 + 2] = Math.sin(a) * Math.sqrt(1 - e * e) * f;
      this.col[i * 3] = c.r; this.col[i * 3 + 1] = c.g; this.col[i * 3 + 2] = c.b;
      this.vida[i] = 0.6 + Math.random() * 0.6;
    }
    this.vivas = MAX_P;
  }

  actualizar(dt) {
    if (!this.vivas) return;
    let alguna = 0;
    for (let i = 0; i < MAX_P; i++) {
      if (this.vida[i] <= 0) continue;
      this.vida[i] -= dt;
      if (this.vida[i] <= 0) { this.pos[i * 3 + 1] = -999; continue; }
      alguna++;
      this.vel[i * 3 + 1] -= 9 * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const k = Math.min(1, this.vida[i] * 2);
      this.col[i * 3] *= 0.995 + 0.005 * k;
    }
    this.vivas = alguna;
    this.puntos.geometry.attributes.position.needsUpdate = true;
    this.puntos.geometry.attributes.color.needsUpdate = true;
  }
}

function texturaPunto() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- Etiquetas 3D con texto (sprites) ----------
export function crearEtiqueta(texto, color = '#ffffff', escala = 1, fondo = 'rgba(27,31,59,0.85)', fijo = false) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const fuente = 'bold 72px "Segoe UI", system-ui, sans-serif';
  x.font = fuente;
  const w = Math.ceil(x.measureText(texto).width) + 60;
  c.width = w; c.height = 110;
  x.font = fuente;
  x.fillStyle = fondo;
  redondeado(x, 4, 4, w - 8, 102, 30); x.fill();
  x.lineWidth = 6; x.strokeStyle = color; x.stroke();
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(texto, w / 2, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: !fijo }));
  s.renderOrder = 10;
  const f = fijo ? 0.06 : 0.9; // fijo: mismo tamaño en pantalla a cualquier distancia
  s.scale.set((w / 110) * f * escala, f * escala, 1);
  s.userData.liberar = () => { tex.dispose(); s.material.dispose(); };
  return s;
}

function redondeado(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}

/** Libera la memoria de GPU de un grupo completo (geometrías no compartidas, texturas de etiquetas). */
export function liberar(objeto) {
  objeto.traverse((o) => {
    if (o.userData.liberar) o.userData.liberar();
    if (o.geometry && !o.geometry.userData.compartida) o.geometry.dispose();
  });
  objeto.removeFromParent();
}

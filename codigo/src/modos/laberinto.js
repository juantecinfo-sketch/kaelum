// Laberinto de Precisión: camina hasta la puerta con el resultado exacto. Al tocar una puerta, disparas a su cerradura:
// si es la correcta se abre; si no, es un tiro fuera, ves cómo se resuelve y la sala cambia de operación.
// El reloj de la sala no quita nada: si se acaba, cuenta como tiro fuera y llega otra operación. Cofres: +7 s.
import * as THREE from 'three';
import { ModoBase } from './base.js';
import { mat, crearPuerta, crearCofre } from '../modelos.js';
import { crearEtiqueta, liberar } from '../motor.js';
import { distractores } from '../matematicas.js';
import { sonar } from '../audio.js';
import { logro } from '../progreso.js';

const LADO = 14;
const PUERTAS_X = [-4.2, 0, 4.2];
const SALAS = 8;

export class Laberinto extends ModoBase {
  static usaTeclado = false;
  id = 'laberinto';

  constructor(juego, opciones) {
    super(juego, opciones);
    this.sala = 0; this.salas = [];
    this.teclas = new Set();
    this.soltar = (e) => this.teclas.delete(e.key.toLowerCase());
    addEventListener('keyup', this.soltar);
    // Escenario alrededor del laberinto (se ve desde la cámara alta).
    this.mundo.add(this.escenario({ ancho: 100, largo: 170, libre: 8.5, centroZ: -LADO * SALAS / 2 + 4 }));
    this.jugador = this.crearJugador();
    this.mundo.add(this.jugador);
    this.nuevaSala(0);
    this.nuevaSala(1);
    this.jugador.position.set(0, 0, -1.5);
    this.jugador.rotation.y = Math.PI;
    this.prepararSala();
    this.hud.ocultarHabilidades?.();
  }

  zSala(i) { return -i * LADO; }

  nuevaSala(i) {
    const g = new THREE.Group();
    const z0 = this.zSala(i);
    const suelo = new THREE.Mesh(new THREE.BoxGeometry(LADO, 0.4, LADO), mat(i % 2 ? this.piedra.media : this.piedra.oscura));
    suelo.position.set(0, -0.15, z0 - LADO / 2); suelo.receiveShadow = true;
    g.add(suelo);
    // Baldosas decorativas.
    const baldosas = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 0.05, 1.7), mat(this.piedra.clara), 36);
    const m = new THREE.Matrix4();
    let n = 0;
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) if ((a + b) % 2 === 0) baldosas.setMatrixAt(n++, m.makeTranslation(-5 + a * 2, 0.06, z0 - 2 - b * 2));
    baldosas.count = n; baldosas.receiveShadow = true;
    g.add(baldosas);
    const muroMat = mat(this.piedra.clara), borde = mat(this.partida.color, 1.4);
    const muro = (x, z, w, d) => {
      const mm = new THREE.Mesh(new THREE.BoxGeometry(w, 2.6, d), muroMat);
      mm.position.set(x, 1.3, z); mm.castShadow = mm.receiveShadow = true; g.add(mm);
      const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.12, d + 0.02), borde);
      b.position.set(x, 2.62, z); g.add(b);
    };
    muro(-LADO / 2, z0 - LADO / 2, 0.6, LADO);
    muro(LADO / 2, z0 - LADO / 2, 0.6, LADO);
    // Pared del fondo con tres huecos para las puertas.
    const zf = z0 - LADO + 0.3;
    muro(-6.3, zf, 1.4, 0.6); muro(-2.1, zf, 1.9, 0.6); muro(2.1, zf, 1.9, 0.6); muro(6.3, zf, 1.4, 0.6);
    // Cristales de ambiente sobre pedestales.
    for (const x of [-5.8, 5.8]) for (const z of [z0 - 3, z0 - 9]) {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.4, 6), mat(this.piedra.oscura));
      ped.position.set(x, 0.7, z); ped.castShadow = true; g.add(ped);
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), mat('#5ff3ff', 2.2));
      c.position.set(x, 1.75, z); g.add(c);
      g.userData.cristales = [...(g.userData.cristales || []), c];
    }
    this.mundo.add(g);
    this.salas[i] = { g, puertas: [], cofre: null };
    return this.salas[i];
  }

  prepararSala() {
    const s = this.salas[this.sala];
    s.puertas.forEach((p) => liberar(p.g));
    s.puertas = [];
    const p = this.partida.nuevo(Math.floor(this.sala / 3));
    const valores = [p.respuesta, ...distractores(p, 2)];
    while (valores.length < 3) valores.push(p.respuesta + valores.length * 2);
    valores.sort(() => Math.random() - 0.5);
    const zf = this.zSala(this.sala) - LADO + 0.3;
    const color = p.revancha ? '#2ECC71' : this.partida.color;
    valores.forEach((v, k) => {
      const g = new THREE.Group();
      const puerta = crearPuerta(color, 2.1, 2.5);
      const et = crearEtiqueta(String(v), color, 1.15);
      et.position.set(0, 3.3, 0);
      g.add(puerta, et);
      g.position.set(PUERTAS_X[k], 0, zf);
      s.g.add(g);
      s.puertas.push({ g, valor: v, panel: puerta.userData.panel });
    });
    if (!s.cofre && Math.random() < 0.55) {
      s.cofre = crearCofre();
      s.cofre.position.set((Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2.5), 0, this.zSala(this.sala) - 4 - Math.random() * 5);
      s.cofre.rotation.y = Math.random() * 6;
      s.g.add(s.cofre);
    }
    this.hud.problema(this.textoProblema(p));
    this.limiteSala = this.partida.limite(12) + 2;
    this.bloqueo = 0;
  }

  tecla(e) { this.teclas.add(e.key.toLowerCase()); }

  alSalto() {
    // Fenn olfatea la salida: la puerta correcta brilla unos segundos.
    const s = this.salas[this.sala];
    const buena = s.puertas.find((p) => p.valor === this.partida.problema.respuesta);
    if (!buena) return;
    this.hud.anuncio('¡Fenn olfatea la salida!', '#5ff3ff');
    buena.panel.material = mat('#5ff3ff', 2.5, { transparente: 0.7 });
    setTimeout(() => { if (buena.panel.parent) buena.panel.material = mat(this.partida.color, 0.9, { transparente: 0.55 }); }, 2500);
  }

  actualizar(dt) {
    const p = this.partida;
    const j = this.jugador;
    const z0 = this.zSala(this.sala);
    if (this.pasando) {
      j.position.z -= 7 * this.vel * dt;
      j.userData.animar(dt, 1);
      if (j.position.z <= this.zSala(this.sala + 1) - 1.5) { this.pasando = false; this.entrarSiguiente(); }
    } else if (!this.ocupado) {
      const k = this.teclas;
      let dx = 0, dz = 0;
      if (k.has('a') || k.has('arrowleft')) dx -= 1;
      if (k.has('d') || k.has('arrowright')) dx += 1;
      if (k.has('w') || k.has('arrowup')) dz -= 1;
      if (k.has('s') || k.has('arrowdown')) dz += 1;
      const moviendo = dx || dz;
      if (moviendo) {
        const l = Math.hypot(dx, dz), v = 6.5 * Math.min(1.35, this.vel);
        j.position.x = Math.max(-6.2, Math.min(6.2, j.position.x + (dx / l) * v * dt));
        j.position.z = Math.max(z0 - LADO + 1.3, Math.min(z0 - 0.6, j.position.z + (dz / l) * v * dt));
        const ang = Math.atan2(dx, dz);
        j.rotation.y += ((ang - j.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 12);
      }
      j.userData.animar(dt, moviendo ? 1 : 0);
      this.bloqueo -= dt;
      if (this.bloqueo <= 0 && j.position.z <= z0 - LADO + 1.35) this.tocarPuerta();
      const s = this.salas[this.sala];
      if (s.cofre && !s.cofre.userData.abierto && j.position.distanceTo(s.cofre.position) < 1.3) this.abrirCofre(s.cofre);
      if (!p.relojCongelado && p.tProblema > this.limiteSala) this.seAcaboTiempo();
    } else {
      j.userData.animar(dt, 0);
    }
    for (const s of this.salas) s?.g.userData.cristales?.forEach((c, i) => { c.rotation.y += dt * 2; c.position.y = 1.75 + Math.sin(p.t * 2 + i) * 0.08; });
    const cam = this.motor.camara;
    cam.position.set(j.position.x * 0.5, 9.5, j.position.z + 6.5);
    cam.lookAt(j.position.x * 0.5, 0, j.position.z - 7);
    this.motor.seguirSombra(0, 0, z0 - LADO / 2);
    this.hud.actualizar(p, {
      extra: `${this.sala + 1}/${SALAS}`, extraEt: 'Sala',
      reloj: p.practica ? null : 1 - p.tProblema / this.limiteSala,
    });
  }

  tocarPuerta() {
    const j = this.jugador;
    const s = this.salas[this.sala];
    const puerta = s.puertas.reduce((a, b) => (Math.abs(b.g.position.x - j.position.x) < Math.abs(a.g.position.x - j.position.x) ? b : a));
    if (Math.abs(puerta.g.position.x - j.position.x) > 1.05) return;
    const problema = this.partida.problema;
    const r = this.partida.responder(puerta.valor, problema, this.partida.tProblema, this.limiteSala);
    const blanco = new THREE.Vector3(puerta.g.position.x, 1.3, this.zSala(this.sala) - LADO + 0.3);
    const desde = j.position.clone().add(new THREE.Vector3(0.3, 1.2, 0));
    this.ocupado = true;
    this.lanzarFlecha(desde, blanco, {
      acierto: r.correcto, dur: 0.15,
      alLlegar: () => {
        if (r.correcto) {
          this.ocupado = false;
          this.motor.particulas.emitir(blanco, this.partida.color, 70, 5);
          sonar('impacto');
          this.hud.flotante(`+${r.puntos}`, this.partida.color, innerWidth / 2 - 20, innerHeight / 2 - 60);
          puerta.panel.visible = false;
          this.pasando = true;
          j.position.x = puerta.g.position.x;
          j.rotation.y = Math.PI;
          return;
        }
        // Tiro fuera: la puerta sigue cerrada. Se explica y la sala trae otra operación.
        puerta.panel.material = mat('#E74C3C', 1.2, { transparente: 0.7 });
        j.position.z += 2.2;
        this.explicarLuego(problema, puerta.valor, () => { this.ocupado = false; this.bloqueo = 0.4; this.prepararSala(); });
      },
    });
  }

  abrirCofre(cofre) {
    cofre.userData.abierto = true;
    sonar('moneda');
    this.partida.tProblema = Math.max(0, this.partida.tProblema - 7);
    this.partida.puntos += 40;
    this.hud.anuncio('Cofre de tiempo: +7 s', '#ffd84a');
    this.motor.particulas.emitir(cofre.position.clone().setY(1), '#ffd84a', 50, 4);
    const tapa = cofre.userData.tapa;
    if (tapa) this.tween(0.4, (k) => { tapa.rotation.x = -k * 1.9; tapa.position.z = -k * 0.3; });
  }

  seAcaboTiempo() {
    const problema = this.partida.problema;
    this.partida.responder(NaN, problema, this.partida.tProblema, this.limiteSala);
    this.hud.anuncio('¡Tiempo!', '#F1C40F');
    this.ocupado = true;
    this.explicarLuego(problema, NaN, () => { this.ocupado = false; this.prepararSala(); });
  }

  entrarSiguiente() {
    // Las puertas de la sala anterior quedan detrás de la cámara: se ocultan.
    this.salas[this.sala]?.puertas.forEach((p) => (p.g.visible = false));
    this.sala++;
    if (this.sala >= SALAS) { logro('laberinto'); this.terminar(true, { salas: SALAS }); return; }
    const vieja = this.salas[this.sala - 2];
    if (vieja) { liberar(vieja.g); this.salas[this.sala - 2] = null; }
    if (this.sala + 1 < SALAS) this.nuevaSala(this.sala + 1);
    else this.salaFinal();
    this.prepararSala();
  }

  salaFinal() {
    // Después de la última sala hay un portal de salida.
    const g = new THREE.Group();
    const portal = new THREE.Mesh(new THREE.TorusGeometry(2, 0.25, 8, 28), mat('#F1C40F', 2.5));
    portal.position.set(0, 2.2, this.zSala(SALAS) - 4);
    g.add(portal);
    this.mundo.add(g);
    this.salas[SALAS] = { g, puertas: [] };
  }

  destruir() {
    removeEventListener('keyup', this.soltar);
    super.destruir();
  }
}

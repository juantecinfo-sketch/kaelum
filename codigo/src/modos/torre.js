// Torre de Cálculo: cada respuesta es una flecha. Si aciertas, rompe la runa del piso siguiente y subes.
// Si fallas, es un tiro fuera: te quedas en el piso, ves cómo se resuelve y sigues. En el piso 10 espera el jefe.
import * as THREE from 'three';
import { ModoBase } from './base.js';
import { mat, crearEnemigo } from '../modelos.js';
import { liberar } from '../motor.js';
import { sonar } from '../audio.js';
import { logro } from '../progreso.js';

const ALTO = 1.8;      // altura entre pisos
const GIRO = 0.85;     // radianes entre un piso y el siguiente
const RADIO = 4.4;     // distancia de cada piso a la columna
const META = 10;       // pisos para llegar a la cima
const geoPiso = new THREE.CylinderGeometry(1.75, 1.9, 0.5, 10); geoPiso.userData.compartida = true;
const geoAro = new THREE.TorusGeometry(1.78, 0.07, 4, 24); geoAro.userData.compartida = true;
const geoViga = new THREE.BoxGeometry(1, 0.35, 0.5); geoViga.userData.compartida = true;
const geoRuna = new THREE.OctahedronGeometry(0.42, 0); geoRuna.userData.compartida = true;
const geoAntorcha = new THREE.CylinderGeometry(0.06, 0.08, 0.9, 5); geoAntorcha.userData.compartida = true;
const geoLlama = new THREE.ConeGeometry(0.13, 0.32, 5); geoLlama.userData.compartida = true;
const VIDA_JEFE = 5;

const posPiso = (i) => new THREE.Vector3(Math.cos(i * GIRO) * RADIO, i * ALTO, Math.sin(i * GIRO) * RADIO);

export class Torre extends ModoBase {
  id = 'torre';

  constructor(juego, opciones) {
    super(juego, opciones);
    this.piso = 0;
    this.jefe = null; this.jefeVida = 0;
    this.pisos = [];
    this.runa = null;
    const deco = this.escenario({ ancho: 120, largo: 120, libre: 8, forma: 'circulo' });
    deco.position.y = -0.3;
    this.mundo.add(deco);
    this.columna = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 1, 12), mat(this.piedra.oscura));
    this.columna.castShadow = this.columna.receiveShadow = true;
    this.mundo.add(this.columna);
    // Faro de la cima: se ve desde abajo y marca la meta.
    this.faro = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.12, 6, 24), mat('#ffd84a', 2.4));
    this.faro.position.set(0, posPiso(META).y + 4, 0);
    this.mundo.add(this.faro);
    for (let i = 0; i <= 2; i++) this.agregarPiso(i);
    this.jugador = this.crearJugador();
    this.jugador.scale.setScalar(0.85);
    this.colocarJugador(0);
    this.mundo.add(this.jugador);
    this.foco = posPiso(0);
    this.angCam = 0;
    this.siguienteProblema();
  }

  agregarPiso(i) {
    if (this.pisos[i] || i > META) return this.pisos[i];
    const esCima = i === META;
    const g = new THREE.Group();
    const base = new THREE.Mesh(geoPiso, mat(i % 2 ? this.piedra.media : this.piedra.clara));
    base.castShadow = base.receiveShadow = true;
    const aro = new THREE.Mesh(geoAro, mat(esCima ? '#ffd84a' : '#8a8fb0', esCima ? 1.6 : 0.2));
    aro.rotation.x = Math.PI / 2; aro.position.y = 0.26;
    const viga = new THREE.Mesh(geoViga, mat(this.piedra.oscura));
    viga.scale.x = RADIO - 3.4; viga.position.set(-(RADIO - 1.6) / 2 - 0.2, -0.05, 0);
    viga.castShadow = true;
    const palo = new THREE.Mesh(geoAntorcha, mat('#5a3e28'));
    palo.position.set(1.55, 0.7, 0);
    const llama = new THREE.Mesh(geoLlama, mat('#ffb04a', 3));
    llama.position.set(1.55, 1.25, 0);
    g.add(base, aro, viga, palo, llama);
    g.userData = { aro, llama };
    g.position.copy(posPiso(i));
    g.rotation.y = -i * GIRO; // la viga apunta a la columna
    this.mundo.add(g);
    this.pisos[i] = g;
    const alto = (Math.min(i, META) + 2) * ALTO;
    this.columna.scale.y = Math.max(this.columna.scale.y, alto);
    this.columna.position.y = this.columna.scale.y / 2 - 0.3;
    return g;
  }

  colocarJugador(i) {
    const p = posPiso(i);
    this.jugador.position.set(p.x, p.y + 0.25, p.z);
    this.mirarAdelante(i);
  }

  mirarAdelante(i) {
    const a = posPiso(i), b = posPiso(i + 1);
    this.jugador.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  }

  esPisoJefe() { return this.piso + 1 === META; }

  siguienteProblema() {
    const p = this.partida.nuevo(Math.floor(this.piso / 4));
    this.hud.problema(this.textoProblema(p));
    if (this.esPisoJefe()) { if (!this.jefe) this.aparecerJefe(); }
    else this.ponerRuna();
  }

  ponerRuna() {
    if (this.runa) return;
    this.agregarPiso(this.piso + 1);
    const p = posPiso(this.piso + 1);
    this.runa = new THREE.Mesh(geoRuna, mat(this.partida.color, 2.2));
    this.runa.position.set(p.x, p.y + 1.3, p.z);
    this.runa.castShadow = true;
    this.mundo.add(this.runa);
  }

  aparecerJefe() {
    this.agregarPiso(this.piso + 1);
    this.jefe = crearEnemigo('jefe', '#ff5f5f');
    this.jefe.scale.setScalar(1.2);
    const p = posPiso(this.piso + 1);
    this.jefe.position.set(p.x, p.y + 0.25, p.z);
    const a = posPiso(this.piso);
    this.jefe.rotation.y = Math.atan2(a.x - p.x, a.z - p.z);
    this.mundo.add(this.jefe);
    this.jefeVida = VIDA_JEFE + Math.floor(this.opciones.nivel / 3);
    this.jefeMax = this.jefeVida;
    sonar('jefe');
    this.hud.anuncio('¡Jefe: Golem del Olvido!', '#ff5f5f');
  }

  limiteActual() { return Math.max(3, this.partida.limite(this.jefe ? 7 : 8)); }

  alRespuesta(v) {
    if (this.ocupado) return;
    const problema = this.partida.problema;
    const r = this.partida.responder(v, problema, this.partida.tProblema, this.limiteActual());
    this.hud.marcar(r.correcto);
    const desde = this.jugador.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    const blanco = this.jefe ? this.jefe.position.clone().add(new THREE.Vector3(0, 2.2, 0)) : this.runa.position.clone();
    this.ocupado = true;
    this.lanzarFlecha(desde, blanco, {
      acierto: r.correcto, fuerte: r.rapidez > 0.6,
      alLlegar: () => {
        this.ocupado = false;
        if (!r.correcto) { this.tiroFuera(problema, v); return; }
        this.hud.flotante(`+${r.puntos}`, this.partida.color, innerWidth / 2 - 30, innerHeight / 2 - 40);
        if (this.jefe) this.danarJefe(r.rapidez > 0.6 ? 2 : 1, blanco);
        else this.romperRuna();
      },
    });
  }

  /** Fallo: la runa sigue en su sitio. Se explica y llega otra operación; la fallada volverá luego. */
  tiroFuera(problema, valor) {
    this.ocupado = true;
    this.explicarLuego(problema, valor, () => { this.ocupado = false; this.siguienteProblema(); });
  }

  romperRuna() {
    sonar('impacto');
    this.motor.particulas.emitir(this.runa.position, this.partida.color, 60, 6);
    liberar(this.runa); this.runa = null;
    const sig = this.pisos[this.piso + 1];
    if (sig) sig.userData.aro.material = mat(this.partida.color, 1.6);
    this.subir();
  }

  danarJefe(dano, pos) {
    sonar('impacto');
    this.motor.particulas.emitir(pos, '#ff8a5f', 40, 5);
    if (dano > 1) this.hud.anuncio('¡Flecha de precisión!', '#5ff3ff');
    this.jefeVida -= dano;
    if (this.jefeVida <= 0) {
      this.motor.particulas.emitir(this.jefe.position.clone().setY(this.jefe.position.y + 2), '#ffd84a', 200, 9);
      liberar(this.jefe); this.jefe = null;
      logro('jefe');
      this.partida.puntos += 500;
      this.hud.anuncio('¡Jefe derrotado! +500', '#ffd84a');
      this.subir();
    } else {
      this.siguienteProblema();
    }
  }

  alSalto() {
    if (this.jefe) {
      this.hud.anuncio('¡Salto del lobo!', '#5ff3ff');
      this.motor.particulas.emitir(this.jefe.position.clone().setY(this.jefe.position.y + 2), '#5ff3ff', 50, 6);
      this.jefeVida = Math.max(1, this.jefeVida - 1);
    } else {
      this.partida.puntos += 30;
      this.hud.flotante('Salto del lobo +30', '#5ff3ff', innerWidth / 2 + 80, innerHeight / 2);
    }
  }

  subir() {
    const desde = this.jugador.position.clone();
    this.piso++;
    const nuevo = !this.pisos[this.piso + 2];
    const g = this.agregarPiso(this.piso + 2);
    if (nuevo && g) {
      g.scale.setScalar(0.01);
      this.tween(0.4, (k) => g.scale.setScalar(Math.max(0.01, 1 - Math.pow(1 - k, 3))));
    }
    const p = posPiso(this.piso);
    const hasta = new THREE.Vector3(p.x, p.y + 0.25, p.z);
    this.ocupado = true;
    this.tween(0.42, (k) => {
      this.jugador.position.lerpVectors(desde, hasta, k);
      this.jugador.position.y += Math.sin(k * Math.PI) * 1.1;
    }, () => {
      this.ocupado = false;
      this.mirarAdelante(this.piso);
      this.motor.particulas.emitir(hasta, this.partida.color, 25, 3);
      if (this.piso >= META) { this.llegarCima(hasta); return; }
      if (this.opciones.repaso && this.partida.aciertos >= this.opciones.repaso.length) { this.terminar(true, { pisos: this.piso }); return; }
      this.siguienteProblema();
    });
  }

  llegarCima(pos) {
    this.hud.anuncio('¡Llegaste a la cima!', '#2ECC71');
    this.motor.particulas.emitir(pos.clone().setY(pos.y + 2), '#ffd84a', 220, 10, 4);
    if (this.opciones.nivel >= 5 && !this.opciones.practica) logro('piso30');
    this.terminar(true, { pisos: this.piso });
  }

  actualizar(dt) {
    const p = this.partida;
    const lim = this.limiteActual();
    if (!p.relojCongelado && p.tProblema > lim && !this.ocupado) {
      // Se acabó el tiempo: cuenta como tiro fuera (no se pierde nada, se aprende).
      const problema = p.problema;
      p.responder(NaN, problema, p.tProblema, lim);
      this.hud.marcar(false);
      this.hud.anuncio('¡Tiempo!', '#F1C40F');
      this.tiroFuera(problema, NaN);
    }
    this.jugador.userData.animar(dt, this.ocupado ? 1 : 0);
    this.jefe?.userData.animar(dt);
    if (this.runa) { this.runa.rotation.y += dt * 2; this.runa.position.y += Math.sin(p.t * 3) * dt * 0.3; }
    this.faro.rotation.y += dt; this.faro.rotation.x = Math.sin(p.t) * 0.3;
    for (const g of this.pisos) if (g) g.userData.llama.scale.y = 1 + Math.sin(p.t * 14 + g.id) * 0.18;
    if (this.jefe) this.hud.jefe('Golem del Olvido', Math.max(0, this.jefeVida / this.jefeMax));
    else this.hud.jefe(null);
    // La cámara acompaña desde afuera de la espiral, mirando al piso actual y al siguiente.
    const objetivo = posPiso(this.piso + 0.5);
    this.foco.lerp(objetivo, Math.min(1, dt * 3));
    const angObjetivo = (this.piso + 0.5) * GIRO;
    this.angCam += (angObjetivo - this.angCam) * Math.min(1, dt * 3);
    const cam = this.motor.camara;
    const r = RADIO + 8.5;
    cam.position.set(Math.cos(this.angCam + 0.35) * r, this.foco.y + 4.2, Math.sin(this.angCam + 0.35) * r);
    cam.lookAt(this.foco.x * 0.7, this.foco.y + 1.2, this.foco.z * 0.7);
    this.motor.seguirSombra(this.foco.x, this.foco.y, this.foco.z);
    this.hud.actualizar(p, {
      extra: `${this.piso}/${META}`, extraEt: 'Piso',
      reloj: p.practica ? null : 1 - p.tProblema / lim,
    });
  }
}

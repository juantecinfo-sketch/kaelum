// Base de todos los modos: mundo 3D, HUD, teclado, pausa, explicación al fallar y final.
import * as THREE from 'three';
import { Partida, Hud, mostrarExplicacion } from '../partida.js';
import { liberar } from '../motor.js';
import { sonar } from '../audio.js';
import { crearPersonaje, crearFlecha } from '../modelos.js';
import { P, TRAJES, visitarMundo } from '../progreso.js';
import { MUNDOS, aplicarMundo, crearEscenario, piedras } from '../mundos.js';
import { VELOCIDADES } from '../config.js';

export class ModoBase {
  /** @param opciones { op, nivel, practica, repaso, historia, dosJugadores } */
  constructor(juego, opciones) {
    this.juego = juego;
    this.motor = juego.motor;
    this.opciones = opciones;
    this.mundo = new THREE.Group();
    this.motor.escena.add(this.mundo);
    this.mundoInfo = aplicarMundo(this.motor, opciones.mundo);
    this.piedra = piedras(this.mundoInfo);
    this.vel = (VELOCIDADES[opciones.velocidad] || VELOCIDADES.normal).f;
    visitarMundo(this.mundoInfo.id, MUNDOS.length);
    this.pausado = false;
    this.terminado = false;
    this.animaciones = [];
    this.partida = this.crearPartida(0);
    this.hud = new Hud(juego.hudRaiz, { conRespuesta: this.constructor.usaTeclado !== false, conReloj: this.constructor.usaReloj !== false });
    this.hud.alTeclado((n) => this.teclaVirtual(n));
    this.hud.alPausa(() => juego.pausar());
    this.quitarCuadro = this.motor.alCuadro((dt) => {
      if (this.pausado || this.terminado) return;
      this.partida.actualizar(dt);
      this.animar(dt);
      this.actualizar(dt);
    });
    this.manejarTecla = (e) => this.alTecla(e);
    addEventListener('keydown', this.manejarTecla);
  }

  crearPartida(jugador) {
    return new Partida({
      ...this.opciones, jugador, explicar: false,
      eventos: {
        explicar: (p, v) => this.explicar(p, v),
        salto: () => this.alSalto?.(jugador),
        anuncio: (t, c) => (jugador === 0 ? this.hud : this.hud2)?.anuncio(t, c),
        combo: (n) => this.alCombo?.(n, jugador),
      },
    });
  }

  crearJugador(i = 0) {
    const d = P();
    const elegido = this.opciones.personajes?.[i];
    const id = elegido?.id || d.personaje;
    const traje = TRAJES.find((t) => t.id === (elegido?.traje || d.traje)) || TRAJES[0];
    return crearPersonaje(id, traje);
  }

  /** Escenario del mundo elegido (terreno, vegetación, fondo). */
  escenario(o) { return crearEscenario(this.mundoInfo.id, o); }

  textoProblema(p) { return p.revancha ? `${p.texto} = ? <small class="revancha">revancha</small>` : `${p.texto} = ?`; }

  /**
   * Dispara una flecha de luz. Si es acierto, va directo al blanco. Si es fallo, es un tiro fuera:
   * se desvía, se clava en el suelo y no hace daño.
   */
  lanzarFlecha(desde, hasta, { acierto, fuerte = false, dur = 0.25, alLlegar, seguir = null, hud = this.hud } = {}) {
    const flecha = crearFlecha(acierto ? (fuerte ? '#5ff3ff' : '#fff3a0') : '#b8bdd6');
    flecha.position.copy(desde);
    this.mundo.add(flecha);
    sonar('disparo', fuerte ? 1.3 : acierto ? 1 : 0.8);
    let fin = hasta.clone();
    if (!acierto) {
      const dir = hasta.clone().sub(desde); dir.y = 0;
      const lado = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar((Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 0.8));
      fin = hasta.clone().add(lado).addScaledVector(dir.normalize(), 2.5);
      fin.y = Math.max(0.15, hasta.y - 2.2);
    }
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    const punto = (k, out) => {
      const meta = seguir && acierto ? seguir() : fin;
      out.lerpVectors(desde, meta, k);
      if (!acierto) out.y += Math.sin(k * Math.PI) * 0.8;
      return out;
    };
    this.tween(acierto ? dur : dur * 1.6, (k) => {
      punto(k, a); punto(Math.min(1, k + 0.05), b);
      flecha.position.copy(a);
      if (a.distanceToSquared(b) > 1e-6) flecha.lookAt(b);
    }, () => {
      if (acierto) { liberar(flecha); alLlegar?.(); return; }
      // Tiro fuera: la flecha queda clavada un momento y se apaga.
      this.motor.particulas.emitir(fin, '#9aa0bd', 18, 2, 0.5);
      const s = this.opciones.dosJugadores ? { x: innerWidth / 4, y: innerHeight / 2 } : this.aPantalla(fin);
      hud.flotante('Tiro fuera', '#c9cde0', s.x - 40, s.y - 20);
      this.tween(0.8, () => {}, () => liberar(flecha));
      alLlegar?.();
    });
  }

  /** Después de un tiro fuera: explica cómo se resuelve (la partida sigue después). */
  explicarLuego(problema, valor, despues) {
    if (this.opciones.dosJugadores) { despues?.(); return; }
    this.tween(0.15, () => {}, async () => { await this.explicar(problema, valor); despues?.(); });
  }

  alTecla(e) {
    if (this.pausado || this.terminado) return;
    if (e.key === 'q' || e.key === 'Q') { this.partida.activarMarca(); return; }
    if (this.constructor.usaTeclado !== false) {
      if (/^[0-9]$/.test(e.key)) this.escribir(this.hud.valor + e.key);
      else if (e.key === 'Backspace') this.escribir(this.hud.valor.slice(0, -1));
      else if (e.key === 'Enter') this.enviar();
      else if (e.key === ' ') { e.preventDefault(); this.partida.activarMarca(); }
    }
    this.tecla?.(e);
  }

  teclaVirtual(n) {
    if (this.pausado || this.terminado) return;
    if (n === 'borrar') this.escribir(this.hud.valor.slice(0, -1));
    else if (n === 'ok') this.enviar();
    else this.escribir(this.hud.valor + n);
  }

  escribir(v) { if (v.length > 6) return; this.hud.escrito(v); sonar('click'); }
  enviar() {
    const v = this.hud.valor;
    if (v === '') return;
    this.hud.escrito('');
    this.alRespuesta(Number(v));
  }

  async explicar(problema, valor) {
    if (this.opciones.dosJugadores) return;
    this.pausado = true;
    await mostrarExplicacion(this.juego.pantallasRaiz, problema, valor);
    this.pausado = false;
  }

  /** Animación simple: fn(k) con k de 0 a 1 durante `dur` segundos. */
  tween(dur, fn, fin) { this.animaciones.push({ t: 0, dur, fn, fin }); }
  animar(dt) {
    for (let i = this.animaciones.length - 1; i >= 0; i--) {
      const a = this.animaciones[i];
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      a.fn(k);
      if (k >= 1) { this.animaciones.splice(i, 1); a.fin?.(); }
    }
  }

  /** Posición en pantalla (px) de un punto 3D, para textos flotantes. */
  aPantalla(v, camara = this.motor.camara, mitad = null) {
    const p = v.clone().project(camara);
    const ancho = mitad === null ? innerWidth : innerWidth / 2;
    return { x: (p.x * 0.5 + 0.5) * ancho, y: (-p.y * 0.5 + 0.5) * innerHeight };
  }

  terminar(exito, extra = {}) {
    if (this.terminado) return;
    this.terminado = true;
    const r = this.partida.resumen(exito);
    sonar(exito ? 'victoria' : 'derrota');
    setTimeout(() => this.juego.finPartida({
      ...r, exito, modo: this.id, op: this.opciones.op, nivel: this.opciones.nivel,
      practica: this.opciones.practica, repaso: !!this.opciones.repaso, historia: this.opciones.historia, ...extra,
    }), 1100);
  }

  destruir() {
    this.quitarCuadro();
    removeEventListener('keydown', this.manejarTecla);
    this.hud.destruir();
    this.hud2?.destruir();
    liberar(this.mundo);
    this.motor.pantallaDividida = false;
    this.motor.escalaTiempo = 1;
  }
}

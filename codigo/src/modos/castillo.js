// Defensa del Castillo: los enemigos llevan una operación encima; escribe el resultado para dispararles.
// Fallar es un tiro fuera: la flecha no le da a nadie. Si un enemigo llega al muro, el escudo mágico
// lo empuja hacia atrás (no se pierde la partida) y esa operación vuelve más tarde.
import * as THREE from 'three';
import { ModoBase } from './base.js';
import { mat, crearEnemigo } from '../modelos.js';
import { crearEtiqueta, liberar } from '../motor.js';
import { sonar } from '../audio.js';
import { logro } from '../progreso.js';

const TOTAL = 20;
const TIPOS = ['slime', 'slime', 'murcielago', 'golem'];
const INICIO_Z = -34;

export class Castillo extends ModoBase {
  id = 'castillo';

  constructor(juego, opciones) {
    super(juego, opciones);
    this.enemigos = [];
    this.creados = 0; this.derrotados = 0;
    this.proximo = 1.5;
    this.mundo.add(this.escenario({ ancho: 110, largo: 100, libre: 14, centroZ: -25 }));
    this.construirCastillo();
    this.jugador = this.crearJugador();
    this.jugador.position.set(0, 3.2, 0.6);
    this.jugador.rotation.y = Math.PI;
    this.mundo.add(this.jugador);
    this.fenn = this.jugador.userData.fenn;
    const cam = this.motor.camara;
    cam.position.set(0, 11, 8); cam.lookAt(0, 0, -15);
    this.motor.seguirSombra(0, 0, -10);
    this.hud.problema('¡Defiende el castillo!');
  }

  construirCastillo() {
    const piedra = mat(this.piedra.clara), oscura = mat(this.piedra.oscura);
    const muro = new THREE.Mesh(new THREE.BoxGeometry(24, 3, 1.6), piedra);
    muro.position.set(0, 1.5, 0.8); muro.castShadow = muro.receiveShadow = true;
    this.mundo.add(muro);
    const almena = new THREE.BoxGeometry(0.9, 0.7, 1.6);
    for (let x = -11.5; x <= 11.5; x += 1.8) {
      const a = new THREE.Mesh(almena, oscura); a.position.set(x, 3.35, 0.8); a.castShadow = true; this.mundo.add(a);
    }
    for (const x of [-12.5, 12.5]) {
      const torre = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 6, 10), piedra);
      torre.position.set(x, 3, 0.8); torre.castShadow = true; this.mundo.add(torre);
      const techo = new THREE.Mesh(new THREE.ConeGeometry(2.3, 2.5, 10), mat('#F39C12', 0.2));
      techo.position.set(x, 7.2, 0.8); techo.castShadow = true; this.mundo.add(techo);
      const bandera = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.04), mat(this.partida.color, 0.8));
      bandera.position.set(x + 0.5, 8.9, 0.8); this.mundo.add(bandera);
      const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 4), oscura);
      mastil.position.set(x, 8.8, 0.8); this.mundo.add(mastil);
    }
    // Puerta del castillo.
    const puerta = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.2), mat('#6b4a2b'));
    puerta.position.set(0, 1.1, -0.05); this.mundo.add(puerta);
    // Escudo mágico: brilla cuando empuja a un enemigo.
    this.escudo = new THREE.Mesh(new THREE.BoxGeometry(24, 4, 0.1), new THREE.MeshBasicMaterial({ color: '#5ff3ff', transparent: true, opacity: 0.08, depthWrite: false }));
    this.escudo.position.set(0, 2, -1.2);
    this.mundo.add(this.escudo);
    this.gemas = [];
    for (let k = 0; k < 5; k++) {
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), mat('#5ff3ff', 2.5));
      g.position.set(-2 + k, 4.3, 1.9); this.mundo.add(g); this.gemas.push(g);
    }
  }

  crearUno() {
    this.creados++;
    const esJefe = this.creados === TOTAL;
    const tipo = esJefe ? 'jefe' : TIPOS[Math.floor(Math.random() * TIPOS.length)];
    const sube = Math.floor(this.creados / 7) + (esJefe ? 1 : 0);
    const problema = this.partida.crearExtra(sube);
    const e = { g: crearEnemigo(tipo, this.partida.color), problema, vida: esJefe ? 3 : 1, esJefe, t: 0 };
    e.g.position.set((Math.random() - 0.5) * 16, e.g.position.y, INICIO_Z);
    e.recorrido = 32;
    const lento = tipo === 'golem' || esJefe ? 0.7 : tipo === 'murcielago' ? 1.25 : 1;
    e.velocidad = (1.8 + this.opciones.nivel * 0.16 + this.creados * 0.04) * lento * this.vel;
    this.ponerEtiqueta(e);
    this.mundo.add(e.g);
    this.enemigos.push(e);
    if (esJefe) { sonar('jefe'); this.hud.anuncio('¡Se acerca el Golem Rey!', '#ff5f5f'); }
  }

  ponerEtiqueta(e) {
    if (e.etiqueta) liberar(e.etiqueta);
    e.etiqueta = crearEtiqueta(e.problema.texto, e.problema.revancha ? '#2ECC71' : this.partida.color, e.esJefe ? 1.3 : 1, undefined, true);
    e.etiqueta.position.set(0, e.esJefe ? 3.4 : e.g.userData.tipo === 'murcielago' ? 1.1 : e.g.userData.tipo === 'golem' ? 3.2 : 1.7, 0);
    if (e.esJefe) e.etiqueta.position.y /= 1.8;
    e.g.add(e.etiqueta);
  }

  desdeArco() { return this.jugador.position.clone().add(new THREE.Vector3(0.4, 1.2, -0.4)); }

  alRespuesta(v) {
    if (!this.enemigos.length) return;
    // Apunta al enemigo más cercano al muro cuya respuesta coincide.
    const blanco = this.enemigos.filter((e) => e.problema.respuesta === v && !e.herido).sort((a, b) => b.g.position.z - a.g.position.z)[0];
    if (!blanco) {
      // Tiro fuera contra el más cercano: no le hace daño; se explica su operación y luego cambia.
      const cercano = [...this.enemigos].sort((a, b) => b.g.position.z - a.g.position.z)[0];
      const problema = cercano.problema;
      this.partida.responder(v, problema, cercano.t, cercano.recorrido / cercano.velocidad);
      this.hud.marcar(false);
      this.lanzarFlecha(this.desdeArco(), cercano.g.position.clone().add(new THREE.Vector3(0, 1, 0)), {
        acierto: false,
        alLlegar: () => this.explicarLuego(problema, v, () => this.cambiarProblema(cercano)),
      });
      return;
    }
    const r = this.partida.responder(v, blanco.problema, blanco.t, blanco.recorrido / blanco.velocidad);
    this.hud.marcar(true);
    blanco.herido = true;
    const fuerte = r.rapidez > 0.6;
    this.lanzarFlecha(this.desdeArco(), blanco.g.position.clone(), {
      acierto: true, fuerte, dur: 0.22,
      seguir: () => blanco.g.position.clone().add(new THREE.Vector3(0, 1, 0)),
      alLlegar: () => {
        const s = this.aPantalla(blanco.g.localToWorld(new THREE.Vector3(0, 1, 0)));
        this.hud.flotante(`+${r.puntos}`, this.partida.color, s.x, s.y);
        this.golpear(blanco, fuerte ? 2 : 1);
      },
    });
  }

  cambiarProblema(e) {
    if (!this.enemigos.includes(e)) return;
    e.problema = this.partida.crearExtra(Math.floor(this.creados / 7));
    e.t = 0;
    this.ponerEtiqueta(e);
  }

  golpear(e, dano) {
    if (!this.enemigos.includes(e)) return;
    sonar('impacto');
    e.vida -= dano;
    const pos = e.g.position.clone().setY(e.g.position.y + 1);
    if (e.vida <= 0) {
      this.motor.particulas.emitir(pos, e.esJefe ? '#ffd84a' : this.partida.color, e.esJefe ? 180 : 50, e.esJefe ? 8 : 5);
      this.quitar(e);
      this.derrotados++;
      if (e.esJefe) { logro('jefe'); this.partida.puntos += 500; this.hud.anuncio('¡Golem Rey derrotado! +500', '#ffd84a'); }
      if (this.derrotados >= 20) logro('castillo20');
    } else {
      this.motor.particulas.emitir(pos, '#ff8a5f', 30, 4);
      e.herido = false;
      e.problema = this.partida.crearExtra(2);
      e.t = 0;
      this.ponerEtiqueta(e);
    }
  }

  quitar(e) {
    this.enemigos.splice(this.enemigos.indexOf(e), 1);
    liberar(e.g);
  }

  // Salto del lobo: Fenn derriba a los 3 enemigos más cercanos.
  alSalto() {
    const blancos = [...this.enemigos].filter((e) => !e.esJefe).sort((a, b) => b.g.position.z - a.g.position.z).slice(0, 3);
    if (!blancos.length) return;
    this.hud.anuncio(`¡Salto del lobo! ×${blancos.length}`, '#5ff3ff');
    const lobo = this.fenn || this.jugador;
    const inicio = lobo.position.clone();
    blancos.forEach((e, i) => setTimeout(() => {
      if (!this.enemigos.includes(e)) return;
      this.motor.particulas.emitir(e.g.position.clone().setY(1), '#5ff3ff', 50, 6);
      this.partida.puntos += 25;
      this.derrotados++;
      this.quitar(e);
      sonar('impacto');
    }, 150 + i * 160));
    this.tween(0.7, (k) => { lobo.position.y = inicio.y + Math.sin(k * Math.PI) * 2; lobo.rotation.x = -k * Math.PI * 2; }, () => { lobo.position.copy(inicio); lobo.rotation.x = 0; });
  }

  /** El enemigo llegó al muro: el escudo lo empuja atrás. Cuenta como fallo para repasarlo después. */
  empujar(e) {
    sonar('derrumbe');
    this.motor.particulas.emitir(e.g.position.clone().setY(1.5), '#5ff3ff', 60, 6);
    this.hud.anuncio(`${e.problema.texto} = ${e.problema.respuesta}`, '#F1C40F');
    this.partida.responder(NaN, e.problema, e.t, 1, { sinExplicar: true });
    this.escudoT = 1;
    const z0 = e.g.position.z;
    e.empujado = true;
    this.tween(0.6, (k) => { e.g.position.z = z0 + (-16 - z0) * (1 - Math.pow(1 - k, 3)); e.g.position.y = (e.g.userData.tipo === 'murcielago' ? 1.5 : 0) + Math.sin(k * Math.PI) * 2; }, () => {
      e.empujado = false;
      this.cambiarProblema(e);
    });
  }

  actualizar(dt) {
    const p = this.partida;
    this.proximo -= dt;
    const max = Math.min(6, 2 + Math.floor(this.creados / 5));
    if (this.creados < TOTAL && this.proximo <= 0 && this.enemigos.length < max) {
      this.crearUno();
      this.proximo = Math.max(1.2, (4 - this.opciones.nivel * 0.15 - this.creados * 0.06) / this.vel);
    }
    const quieto = p.congeladoT > 0;
    for (const e of [...this.enemigos]) {
      e.g.userData.animar(dt);
      if (quieto || e.empujado) continue;
      e.t += dt;
      const limiteZ = p.practica ? -8 : -1.6;
      if (e.g.position.z < limiteZ) {
        e.g.position.z += e.velocidad * dt;
        e.g.position.x += Math.sin(e.t * 1.5 + e.g.id) * dt * 0.4;
        e.g.rotation.y = Math.sin(e.t * 2) * 0.15;
      } else if (!p.practica) {
        this.empujar(e);
      }
    }
    if (this.creados >= TOTAL && !this.enemigos.length) { this.terminar(true, { enemigos: this.derrotados }); return; }
    this.escudoT = Math.max(0, (this.escudoT || 0) - dt);
    this.escudo.material.opacity = 0.06 + this.escudoT * 0.45 + Math.sin(p.t * 3) * 0.02;
    this.gemas.forEach((g, i) => { g.rotation.y += dt * (1 + i * 0.2); g.position.y = 4.3 + Math.sin(p.t * 2 + i) * 0.1; });
    this.jugador.userData.animar(dt, 0);
    const cercano = [...this.enemigos].sort((a, b) => b.g.position.z - a.g.position.z)[0];
    if (cercano) this.hud.problema(`Más cerca: ${cercano.problema.texto}`);
    this.hud.actualizar(p, {
      extra: `${Math.min(this.derrotados, TOTAL)}/${TOTAL}`, extraEt: 'Enemigos',
      reloj: cercano && !p.practica ? 1 - (cercano.g.position.z - INICIO_Z) / 32.4 : null,
    });
  }
}

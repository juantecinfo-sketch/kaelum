// Carrera Numérica: corre hasta la meta. Antes de cada puerta disparas a la del carril donde estás:
// si tiene el resultado correcto la rompes y ganas impulso; si no, es un tiro fuera y tropiezas (pierdes velocidad).
// Fallar nunca termina la carrera. Con 2 jugadores: pantalla dividida y gana quien llega primero a la meta.
import * as THREE from 'three';
import { ModoBase } from './base.js';
import { Hud } from '../partida.js';
import { mat, crearPuerta } from '../modelos.js';
import { crearEtiqueta, liberar } from '../motor.js';
import { distractores } from '../matematicas.js';
import { sonar } from '../audio.js';
import { logro, sumarMetros } from '../progreso.js';

const CARRILES = [-2.6, 0, 2.6];
const TRAMO = 100;
const ENTRE_PUERTAS = 42;

export class Carrera extends ModoBase {
  static usaTeclado = false;
  id = 'carrera';

  constructor(juego, opciones) {
    super(juego, opciones);
    this.meta = 300 + opciones.nivel * 50;
    const dos = !!opciones.dosJugadores;
    this.corredores = [this.crearCorredor(0, this.partida, this.hud)];
    if (dos) {
      this.hud.destruir();
      this.hud = new Hud(juego.hudRaiz, { conRespuesta: false, mitad: 'izq' });
      this.hud2 = new Hud(juego.hudRaiz, { conRespuesta: false, mitad: 'der' });
      [this.hud, this.hud2].forEach((h, i) => {
        h.alPausa(() => juego.pausar());
        h.raiz.insertAdjacentHTML('beforeend', `<div class="controles">${i ? 'Flechas ← → · Enter: Marca' : 'A / D · Q: Marca'}</div>`);
      });
      this.corredores[0].hud = this.hud;
      this.partida2 = this.crearPartida(1);
      this.corredores.push(this.crearCorredor(1, this.partida2, this.hud2));
      this.motor.pantallaDividida = true;
      logro('duelo');
    }
    this.hud.ocultarHabilidades?.();
    this.hud2?.ocultarHabilidades();
  }

  crearCorredor(i, partida, hud) {
    const base = i * 90;
    const c = {
      i, partida, hud, base, z: 0, x: 0, carril: 1, velocidad: 0, puertas: [], tramos: [], impulso: 0, tropiezo: 0,
      escudo: false, pasadas: 0, proximaZ: -30, corriendo: true, camara: this.opciones.dosJugadores ? this.motor.camaras2[i] : this.motor.camara,
    };
    for (let k = 0; k < 3; k++) c.tramos.push(this.crearTramo(base, -k * TRAMO));
    c.jugador = this.crearJugador(i);
    c.jugador.rotation.y = Math.PI;
    c.jugador.position.set(base, 0, 0);
    this.mundo.add(c.jugador);
    // Arco de meta.
    const arco = new THREE.Group();
    for (const x of [-4.6, 4.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), mat('#ffffff', 0.4)); p.position.set(x, 3, 0); arco.add(p); }
    const banda = new THREE.Mesh(new THREE.BoxGeometry(9.7, 1, 0.3), mat('#F1C40F', 1.6)); banda.position.y = 6; arco.add(banda);
    const letrero = crearEtiqueta('META', '#F1C40F', 1.6); letrero.position.y = 7.3; arco.add(letrero);
    arco.position.set(base, 0, -this.meta);
    this.mundo.add(arco);
    return c;
  }

  crearTramo(base, z) {
    const g = new THREE.Group();
    g.add(this.escenario({ ancho: 100, largo: TRAMO, libre: 6 }));
    const pista = new THREE.Mesh(new THREE.PlaneGeometry(8.4, TRAMO), mat(this.piedra.oscura));
    pista.rotation.x = -Math.PI / 2; pista.position.y = 0.02; pista.receiveShadow = true;
    g.add(pista);
    const bordes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.25, TRAMO), mat(this.piedra.clara), 2);
    const m = new THREE.Matrix4();
    bordes.setMatrixAt(0, m.makeTranslation(-4.35, 0.12, 0)); bordes.setMatrixAt(1, m.makeTranslation(4.35, 0.12, 0));
    bordes.receiveShadow = true;
    g.add(bordes);
    const rayas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.02, 2), mat('#F1C40F', 1.2), 40);
    let n = 0;
    for (const x of [-1.3, 1.3]) for (let k = 0; k < 20; k++) rayas.setMatrixAt(n++, m.makeTranslation(x, 0.04, -TRAMO / 2 + k * 5));
    g.add(rayas);
    // Faroles a los lados de la pista.
    const postes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 5), mat('#3a3f5a'), 10);
    const luces = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 0), mat('#fff3a0', 3), 10);
    for (let k = 0; k < 10; k++) {
      const x = k % 2 ? 4.8 : -4.8, zz = -TRAMO / 2 + 5 + Math.floor(k / 2) * 20;
      postes.setMatrixAt(k, m.makeTranslation(x, 1.2, zz));
      luces.setMatrixAt(k, m.makeTranslation(x, 2.5, zz));
    }
    postes.castShadow = true;
    g.add(postes, luces);
    g.position.set(base, 0, z - TRAMO / 2 + 10);
    this.mundo.add(g);
    return g;
  }

  crearPuertas(c) {
    const p = c.partida.crearExtra(Math.floor(c.pasadas / 6));
    const valores = [p.respuesta, ...distractores(p, 2)];
    while (valores.length < 3) valores.push(p.respuesta + valores.length * 3);
    valores.sort(() => Math.random() - 0.5);
    const g = new THREE.Group();
    const color = p.revancha ? '#2ECC71' : c.partida.color;
    const paneles = [];
    valores.forEach((v, k) => {
      const puerta = crearPuerta(color, 2.3, 3);
      puerta.position.x = CARRILES[k];
      const et = crearEtiqueta(String(v), color, 1.4);
      et.position.set(CARRILES[k], 4.1, 0);
      g.add(puerta, et);
      paneles.push(puerta.userData.panel);
    });
    g.position.set(c.base, 0, c.proximaZ);
    this.mundo.add(g);
    c.puertas.push({ g, problema: p, valores, paneles, z: c.proximaZ, inicio: null });
    c.proximaZ -= ENTRE_PUERTAS;
  }

  tecla(e) {
    const dos = this.opciones.dosJugadores;
    const mover = (c, d) => { if (c?.corriendo) { c.carril = Math.max(0, Math.min(2, c.carril + d)); sonar('click'); } };
    const [c1, c2] = this.corredores;
    const k = e.key.toLowerCase();
    if (k === 'a') mover(c1, -1);
    if (k === 'd') mover(c1, 1);
    if (e.key === 'ArrowLeft') mover(dos ? c2 : c1, -1);
    if (e.key === 'ArrowRight') mover(dos ? c2 : c1, 1);
    if (e.key === 'Enter' && dos) c2.partida.activarMarca();
  }

  alSalto(jugador) {
    const c = this.corredores[jugador];
    if (!c) return;
    c.escudo = true;
    c.hud.anuncio('¡Salto del lobo! Fenn te protege', '#5ff3ff');
    this.motor.particulas.emitir(c.jugador.position.clone().setY(1), '#5ff3ff', 40, 4);
  }

  actualizar(dt) {
    for (const c of this.corredores) {
      if (!c.corriendo) continue;
      const p = c.partida;
      if (c.i === 1) p.actualizar(dt);
      while (c.puertas.length < 3) this.crearPuertas(c);
      const objetivo = p.practica ? 8 * this.vel : Math.min(40, 11 + this.opciones.nivel * 0.7 + c.pasadas * 0.35) * this.vel;
      c.impulso = Math.max(0, c.impulso - dt);
      c.tropiezo = Math.max(0, c.tropiezo - dt);
      const factor = (p.congeladoT > 0 ? 0.6 : 1) * (c.impulso > 0 ? 1.25 : 1) * (c.tropiezo > 0 ? 0.45 : 1);
      c.velocidad += (objetivo * factor - c.velocidad) * Math.min(1, dt * (c.tropiezo > 0 ? 6 : 2));
      c.z -= c.velocidad * dt;
      c.x += (CARRILES[c.carril] - c.x) * Math.min(1, dt * 12);
      c.jugador.position.set(c.base + c.x, 0, c.z);
      c.jugador.rotation.z = (CARRILES[c.carril] - c.x) * -0.08;
      c.jugador.userData.animar(dt, 1 + c.velocidad / 20);

      // Tramos que quedan atrás pasan adelante (no se crea nada nuevo).
      for (const t of c.tramos) if (t.position.z - TRAMO / 2 > c.z + 20) t.position.z -= TRAMO * c.tramos.length;

      const siguiente = c.puertas[0];
      if (siguiente.inicio === null) { siguiente.inicio = p.t; siguiente.limite = Math.max(2, (c.z - siguiente.z) / Math.max(1, c.velocidad)); }
      c.hud.problema(this.textoProblema(siguiente.problema));
      // Disparo automático un instante antes de llegar a la puerta del carril elegido.
      if (!siguiente.disparo && c.z - siguiente.z < Math.max(3, c.velocidad * 0.32)) this.disparar(c, siguiente);
      if (c.z <= siguiente.z) this.cruzar(c, siguiente);

      const metros = Math.floor(-c.z);
      if (metros >= this.meta) { this.llegar(c); continue; }
      const cam = c.camara;
      cam.position.set(c.base + c.x * 0.6, 4.6, c.z + 8.5);
      cam.lookAt(c.base + c.x * 0.6, 1.2, c.z - 10);
      const falta = siguiente.z - c.z;
      c.hud.actualizar(p, {
        extra: `${Math.min(metros, this.meta)}/${this.meta} m${c.escudo ? ' · escudo' : ''}`, extraEt: 'Distancia',
        reloj: p.practica ? null : Math.max(0, -falta / (siguiente.limite * Math.max(1, c.velocidad))),
      });
    }
    const c0 = this.corredores[0];
    this.motor.seguirSombra(c0.jugador.position.x, 0, c0.z - 4);
  }

  disparar(c, puerta) {
    const valor = puerta.valores[c.carril];
    const tiempo = c.partida.t - puerta.inicio;
    puerta.disparo = c.partida.responder(valor, puerta.problema, tiempo, puerta.limite);
    puerta.valor = valor;
    const panel = puerta.paneles[c.carril];
    const blanco = new THREE.Vector3(c.base + CARRILES[c.carril], 1.6, puerta.z);
    const desde = c.jugador.position.clone().add(new THREE.Vector3(0.3, 1.2, -0.5));
    this.lanzarFlecha(desde, blanco, {
      acierto: puerta.disparo.correcto, dur: 0.12, hud: c.hud,
      alLlegar: () => {
        if (!puerta.disparo.correcto) { panel.material = mat('#E74C3C', 1.2, { transparente: 0.7 }); return; }
        panel.visible = false;
        this.motor.particulas.emitir(blanco, c.partida.color, 60, 6);
        sonar('impacto');
      },
    });
  }

  cruzar(c, puerta) {
    c.puertas.shift();
    if (!puerta.disparo) this.disparar(c, puerta);
    const r = puerta.disparo;
    c.pasadas++;
    const pos = new THREE.Vector3(c.base + CARRILES[c.carril], 1.5, puerta.z);
    if (r.correcto) {
      c.impulso = 1.2;
      const mitad = this.opciones.dosJugadores;
      c.hud.flotante(`+${r.puntos}`, c.partida.color, (mitad ? innerWidth / 4 : innerWidth / 2) - 20, innerHeight / 2);
    } else if (c.escudo) {
      c.escudo = false;
      c.hud.anuncio('Fenn te sostuvo: sin tropiezo', '#5ff3ff');
      this.motor.particulas.emitir(pos, '#5ff3ff', 40, 5);
    } else {
      // Tiro fuera: la puerta no se rompe, la atraviesas a empujones y pierdes velocidad.
      c.tropiezo = 1.1;
      sonar('derrumbe');
      this.motor.particulas.emitir(pos, '#E74C3C', 50, 5);
      if (this.opciones.dosJugadores) c.hud.anuncio(`${puerta.problema.texto} = ${puerta.problema.respuesta}`, '#F1C40F');
      else this.explicarLuego(puerta.problema, puerta.valor);
    }
    // La puerta ya cruzada queda entre la cámara y el jugador: se oculta rápido para no tapar la vista.
    puerta.g.children.forEach((o) => { if (o.isSprite) o.visible = false; });
    this.tween(0.25, (k) => puerta.g.scale.set(1, 1 - k * 0.99, 1), () => liberar(puerta.g));
  }

  llegar(c) {
    c.corriendo = false;
    c.llegada = c.partida.t;
    c.hud.anuncio(this.opciones.dosJugadores ? '¡Meta!' : '¡Llegaste a la meta!', '#2ECC71');
    this.motor.particulas.emitir(c.jugador.position.clone().setY(2), '#ffd84a', 200, 9, 4);
    this.final(c);
  }

  final(primero) {
    const [c1, c2] = this.corredores;
    const metros = Math.floor(-c1.z);
    sumarMetros(Math.min(metros, this.meta));
    const extra = { metros, tiempo: Math.round(c1.partida.t) };
    if (c2) {
      const p1 = this.partida.puntos, p2 = this.partida2.puntos;
      extra.duelo = { j1: p1, j2: p2, ganador: primero === c1 ? 1 : 2, m1: Math.floor(-c1.z), m2: Math.floor(-c2.z) };
    }
    this.terminar(true, extra);
  }
}

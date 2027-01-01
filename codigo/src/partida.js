// Lógica común de una partida: problemas, puntos, combos, habilidades, reloj y HUD.
import { crearProblema, explicar, truco } from './matematicas.js';
import { registrarRespuesta, registrarCombo, registrarAprendida } from './progreso.js';
import { COLORES, VELOCIDADES } from './config.js';
import { sonar } from './audio.js';

export const HABILIDADES = {
  flecha: { nombre: 'Flecha de precisión', desc: 'Cuanto más rápido respondes, más fuerte el disparo y más puntos.' },
  salto: { nombre: 'Salto del lobo', desc: '3 aciertos seguidos: Fenn salta y derriba varios enemigos.' },
  zona: { nombre: 'Zona protegida', desc: 'Combo de 5: el reloj se congela unos segundos.' },
  marca: { nombre: 'Marca de caza', desc: 'Se carga cada 10 aciertos. Actívala con Q o Espacio: doble puntos.' },
};

export class Partida {
  /**
   * @param {object} o { op, nivel, practica, repaso (lista de problemas), jugador (0|1), hud (elemento), eventos }
   */
  constructor(o) {
    Object.assign(this, { op: o.op, nivel: o.nivel || 1, practica: !!o.practica, repaso: o.repaso || null, jugador: o.jugador || 0 });
    this.eventos = o.eventos || {};
    this.puntos = 0; this.combo = 0; this.mejorCombo = 0; this.aciertos = 0; this.fallos = 0;
    this.seguidos = 0; // para Salto del lobo
    this.cargaMarca = 0; this.marcas = 0; this.marcaT = 0;
    this.congeladoT = 0;
    this.t = 0; this.tProblema = 0; this.problema = null;
    this.indiceRepaso = 0;
    // Lo fallado vuelve: cada operación fallada espera unas preguntas y regresa como "revancha".
    this.pendientes = []; this.desdeFallo = 0; this.aprendidas = 0;
    this.vel = VELOCIDADES[o.velocidad] || VELOCIDADES.normal;
    this.explicarAlFallar = o.explicar !== false;
    this.color = COLORES[this.op] || COLORES.mixto;
  }

  get relojCongelado() { return this.congeladoT > 0 || this.practica; }
  get marcaActiva() { return this.marcaT > 0; }

  actualizar(dt) {
    this.t += dt;
    if (this.congeladoT > 0) this.congeladoT -= dt; else this.tProblema += dt;
    if (this.marcaT > 0) this.marcaT -= dt;
  }

  /** Problema nuevo; `subida` sube la dificultad dentro de la partida (pisos, metros...). */
  nuevo(subida = 0) {
    this.problema = this.tomar(subida);
    this.tProblema = 0;
    return this.problema;
  }

  /** Siguiente operación: repaso, una revancha de algo fallado o una nueva. */
  tomar(subida = 0) {
    if (this.repaso?.length) return this.repaso[this.indiceRepaso++ % this.repaso.length];
    this.desdeFallo++;
    if (this.pendientes.length && this.desdeFallo >= 3) {
      this.desdeFallo = 0;
      return { ...this.pendientes.shift(), revancha: true };
    }
    return crearProblema(this.op, Math.min(10, this.nivel + subida));
  }

  crearExtra(subida = 0) { return this.tomar(subida); }

  get precision() {
    const total = this.aciertos + this.fallos;
    return total ? Math.round((this.aciertos / total) * 100) : 100;
  }

  /** Segundos límite por problema según operación y nivel. */
  limite(base = 8) {
    const extra = { suma: 0, resta: 1, multiplicacion: 2, division: 3, mixto: 2 }[this.op] || 0;
    return (base + extra + Math.floor(this.nivel / 3)) / this.vel.f;
  }

  activarMarca() {
    if (this.marcas <= 0 || this.marcaActiva) return false;
    this.marcas--; this.marcaT = 10;
    sonar('combo', 0.8);
    this.eventos.anuncio?.('¡Marca de caza! x2', '#ff5fd2');
    return true;
  }

  /** Registra la respuesta. Devuelve { correcto, puntos, rapidez (0..1) }. */
  responder(valor, problema = this.problema, tiempo = this.tProblema, limite = this.limite(), { sinExplicar = false } = {}) {
    const correcto = Number(valor) === problema.respuesta;
    registrarRespuesta(problema, correcto, tiempo, { repaso: !!this.repaso });
    if (!correcto) {
      this.fallos++; this.combo = 0; this.seguidos = 0;
      this.desdeFallo = 0;
      if (!this.repaso && !this.pendientes.some((x) => x.clave === problema.clave)) this.pendientes.push({ ...problema, revancha: false });
      sonar('fallo');
      if (this.explicarAlFallar && !sinExplicar) this.eventos.explicar?.(problema, valor);
      return { correcto, puntos: 0, rapidez: 0 };
    }
    this.aciertos++; this.combo++; this.seguidos++;
    this.mejorCombo = Math.max(this.mejorCombo, this.combo);
    registrarCombo(this.combo);
    // Flecha de precisión: responder rápido multiplica el daño y los puntos.
    const rapidez = Math.max(0, Math.min(1, 1 - tiempo / limite));
    let pts = Math.round((10 + this.nivel * 5) * (1 + rapidez) * (1 + Math.min(this.combo, 20) * 0.1));
    if (this.marcaActiva) pts *= 2;
    pts = Math.round(pts * this.vel.puntos);
    if (problema.revancha) {
      // Error convertido en mejora: la que fallaste, ahora la dominas.
      this.aprendidas++; pts += 25;
      registrarAprendida();
      this.eventos.anuncio?.(`¡Aprendida! ${problema.texto} = ${problema.respuesta}`, '#2ECC71');
    }
    this.puntos += pts;
    sonar('acierto', 1 + Math.min(this.combo, 10) * 0.03);
    if (this.seguidos >= 3) { this.seguidos = 0; this.eventos.salto?.(); sonar('salto'); }
    if (this.combo > 0 && this.combo % 5 === 0) {
      this.congeladoT = 5; sonar('congelar'); sonar('combo');
      this.eventos.anuncio?.(`¡Combo ${this.combo}! Reloj congelado`, '#a8f0ff');
      this.eventos.combo?.(this.combo);
    }
    this.cargaMarca++;
    if (this.cargaMarca >= 10) { this.cargaMarca = 0; this.marcas++; this.eventos.anuncio?.('Marca de caza lista (Q)', '#ff5fd2'); }
    return { correcto, puntos: pts, rapidez };
  }

  estrellas(exito) {
    if (!exito || this.practica) return 0;
    const total = this.aciertos + this.fallos || 1;
    const precision = this.aciertos / total;
    return precision >= 0.9 ? 3 : precision >= 0.7 ? 2 : 1;
  }

  resumen(exito) {
    const estrellas = this.estrellas(exito);
    return {
      puntos: this.puntos, aciertos: this.aciertos, fallos: this.fallos, mejorCombo: this.mejorCombo, estrellas,
      aprendidas: this.aprendidas, precision: this.precision,
      monedas: Math.round(this.puntos / 20) + estrellas * 15,
    };
  }
}

// ---------- HUD ----------
export class Hud {
  constructor(raiz, { conRespuesta = true, conReloj = true, mitad = null } = {}) {
    this.raiz = document.createElement('div');
    if (mitad) this.raiz.className = `mitad ${mitad}`;
    raiz.appendChild(this.raiz);
    this.raiz.innerHTML = `
      <div class="arriba">
        <div class="marcador">
          <div><span class="et">Puntos</span><span data-puntos>0</span></div>
          <div><span class="et">Precisión</span><span data-precision>100%</span></div>
          <div data-extra-c><span class="et" data-extra-et></span><span data-extra></span></div>
        </div>
        <div class="marcador"><button class="boton" data-pausa style="pointer-events:auto;padding:4px 12px;font-size:14px">Pausa (Esc)</button></div>
      </div>
      <div class="problema" data-problema></div>
      <div class="reloj ${conReloj ? '' : 'oculto'}" data-reloj><div></div></div>
      <div class="combo" data-combo></div>
      <div class="jefe-vida oculto" data-jefe><div class="tenue" style="text-align:center;font-weight:700" data-jefe-nombre></div><div class="progreso"><div></div></div></div>
      <div class="habilidades" data-habs>
        <div class="hab" data-hab="salto"><b>Salto del lobo</b><div class="progreso" style="--c:#5ff3ff"><div></div></div></div>
        <div class="hab" data-hab="zona"><b>Zona protegida</b><div class="progreso" style="--c:#a8f0ff"><div></div></div></div>
        <div class="hab" data-hab="marca"><b>Marca de caza (Q) <span data-marcas></span></b><div class="progreso" style="--c:#ff5fd2"><div></div></div></div>
      </div>
      <div class="respuesta ${conRespuesta ? '' : 'oculto'}">
        <div class="caja" data-caja>&nbsp;</div>
        <div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="borrar">⌫</button><button data-n="ok">OK</button></div>
      </div>`;
    this.el = (s) => this.raiz.querySelector(s);
    this.valor = '';
    this.mostrados = {};
  }

  alTeclado(fn) {
    this.raiz.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(b.dataset.n); }));
  }
  alPausa(fn) { this.el('[data-pausa]').addEventListener('click', fn); }

  poner(selector, valor) {
    if (this.mostrados[selector] === valor) return;
    this.mostrados[selector] = valor;
    const e = this.el(selector); if (e) e.innerHTML = valor;
  }

  actualizar(p, { extra = null, extraEt = '', reloj = null } = {}) {
    this.raiz.style.setProperty('--op', p.color);
    this.poner('[data-puntos]', p.puntos.toLocaleString('es'));
    this.poner('[data-precision]', `${p.precision}%`);
    this.poner('[data-extra-et]', extraEt);
    this.poner('[data-extra]', extra ?? '');
    this.poner('[data-combo]', p.combo >= 2 ? `x${p.combo}<small>combo</small>` : '');
    const r = this.el('[data-reloj]');
    if (reloj !== null) {
      r.firstElementChild.style.width = `${Math.max(0, Math.min(1, reloj)) * 100}%`;
      r.classList.toggle('congelado', p.congeladoT > 0);
    }
    const barra = (id, v, lista) => {
      const h = this.el(`[data-hab="${id}"]`);
      h.querySelector('.progreso > div').style.width = `${Math.min(1, v) * 100}%`;
      h.classList.toggle('lista', lista);
    };
    barra('salto', p.seguidos / 3, false);
    barra('zona', p.congeladoT > 0 ? p.congeladoT / 5 : (p.combo % 5) / 5, p.congeladoT > 0);
    barra('marca', p.marcaActiva ? p.marcaT / 10 : p.cargaMarca / 10, p.marcas > 0 || p.marcaActiva);
    this.poner('[data-marcas]', p.marcas ? `×${p.marcas}` : '');
  }

  problema(texto) { this.poner('[data-problema]', texto); }
  escrito(v) { this.valor = v; this.poner('[data-caja]', v || '&nbsp;'); }
  marcar(bien) {
    const c = this.el('[data-caja]');
    c.classList.remove('bien', 'mal'); void c.offsetWidth;
    c.classList.add(bien ? 'bien' : 'mal');
  }
  jefe(nombre, fraccion) {
    const j = this.el('[data-jefe]');
    j.classList.toggle('oculto', nombre === null);
    if (nombre !== null) { this.poner('[data-jefe-nombre]', nombre); j.querySelector('.progreso > div').style.width = `${fraccion * 100}%`; }
  }
  flotante(texto, color, x = innerWidth / 2, y = innerHeight / 2) {
    const d = document.createElement('div');
    d.className = 'flotante'; d.textContent = texto; d.style.color = color;
    d.style.left = `${x}px`; d.style.top = `${y}px`;
    this.raiz.appendChild(d); setTimeout(() => d.remove(), 1000);
  }
  anuncio(texto, color = '#fff') {
    const d = document.createElement('div');
    d.className = 'anuncio'; d.textContent = texto; d.style.color = color;
    this.raiz.appendChild(d); setTimeout(() => d.remove(), 1600);
  }
  ocultarHabilidades() { this.el('[data-habs]').classList.add('oculto'); }
  destruir() { this.raiz.remove(); }
}

/** Panel "Así se resuelve" con pasos y truco mental. Devuelve una promesa que se cumple al cerrar. */
export function mostrarExplicacion(contenedor, problema, respondido) {
  return new Promise((listo) => {
    const d = document.createElement('div');
    d.className = 'pantalla transparente';
    d.innerHTML = `
      <div class="panel explicacion">
        <h3>Así se resuelve ${problema.texto}</h3>
        ${Number.isFinite(respondido) ? `<div class="tenue">Respondiste ${respondido}.</div>` : '<div class="tenue">Se acabó el tiempo.</div>'}
        <ol>${explicar(problema).map((p) => `<li>${p}</li>`).join('')}</ol>
        <div class="resultado">${problema.texto} = <span style="color:#2ECC71">${problema.respuesta}</span></div>
        <p class="truco"><b>Truco:</b> ${truco(problema)}</p>
        <p class="tenue" style="margin:0">Un fallo no termina nada: esta operación volverá en un rato para que la resuelvas tú.</p>
        <div class="fila"><button class="boton principal" data-ok>Entendido (Enter)</button></div>
      </div>`;
    contenedor.appendChild(d);
    const cerrar = () => { removeEventListener('keydown', tecla, true); d.remove(); listo(); };
    const tecla = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } };
    setTimeout(() => addEventListener('keydown', tecla, true), 250);
    d.querySelector('[data-ok]').addEventListener('click', cerrar);
  });
}

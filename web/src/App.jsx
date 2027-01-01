import { useEffect, useRef, useState } from 'react';
import {
  CIFRAS, MODOS, MUNDOS, ERROR_ENSENA, FUNCIONES, PREGUNTAS, ICONOS,
  DESCARGA, GITHUB, RELEASES, VERSION, TAMANO, JUGAR,
} from './datos.js';

const img = (n) => `/capturas/${n}.webp`;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Icono({ n, className }) {
  return <svg className={className || 'ico'} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONOS[n] }} />;
}

function Logo() {
  return <a className="logo" href="#inicio"><img src="/icono.png" alt="" width="32" height="32" />Kaelum</a>;
}

// Aparece al bajar: de borroso a nítido, como en la web de Kuadre.
function Rev({ as: Tag = 'div', className = '', children, ...resto }) {
  const ref = useRef(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`rev ${visto ? 'visto' : ''} ${className}`} {...resto}>{children}</Tag>;
}

function Contador({ n }) {
  const ref = useRef(null);
  const [v, setV] = useState(n);
  useEffect(() => {
    if (quieto()) return;
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const paso = (t) => { const k = Math.min(1, (t - t0) / 1200); setV(Math.round(n * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(paso); };
      setV(0); requestAnimationFrame(paso);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  return <span ref={ref} className="num">{v}</span>;
}

function BotonDescarga({ grande, claro }) {
  return (
    <a className={`btn ${claro ? 'blanco' : 'prim'} ${grande ? 'grande' : ''}`} href={DESCARGA}>
      <Icono n="windows" /> Descargar para PC
    </a>
  );
}

function BotonJugar({ grande }) {
  return (
    <a className={`btn o ${grande ? 'grande' : ''}`} href={JUGAR}>
      <Icono n="jugar" /> Jugar
    </a>
  );
}

function Cabecera() {
  const [sombra, setSombra] = useState(false);
  useEffect(() => {
    const f = () => setSombra(scrollY > 10);
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return (
    <header className={sombra ? 'sombra' : ''}><div className="w">
      <Logo />
      <nav>
        <a href="#modos">Modos</a><a href="#error">Cómo enseña</a><a href="#mundos">Mundos</a><a href="#funciones">Funciones</a><a href="#preguntas">Preguntas</a>
      </nav>
      <div className="der">
        <a className="enlace" href={GITHUB}><Icono n="github" />GitHub</a>
        <a className="enlace" href={JUGAR}><Icono n="jugar" />Jugar</a>
        <a className="btn prim" href="#descargar">Descargar</a>
      </div>
    </div></header>
  );
}

function Hero({ abrir }) {
  const escena = useRef(null);
  const mover = (e) => {
    if (quieto() || !matchMedia('(pointer:fine)').matches) return;
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    escena.current.style.transform = `translate(${x * -10}px, ${y * -6}px)`;
  };
  return (
    <section className="hero" id="inicio" onMouseMove={mover}><div className="w">
      <span className="eti an">Gratis · Código abierto · Web y Windows</span>
      <h1 className="an"><span>Las matemáticas,</span> <em>convertidas en aventura.</em></h1>
      <p className="lead an">Un juego en 3D para practicar suma, resta, multiplicación y división con Lyra y su lobo Fenn. Aquí fallar no te saca del juego: te enseña.</p>
      <div className="ctas an">
        <BotonDescarga grande claro />
        <BotonJugar grande />
      </div>
      <p className="req an">Recomendado: descárgalo en tu PC con Windows 11 o 10 (64 bits) · versión {VERSION} · {TAMANO}</p>
      <div className="escena an" ref={escena}>
        <button className="cap-hero" onClick={() => abrir('01-inicio')} aria-label="Ampliar la pantalla de inicio de Kaelum">
          <img src={img('01-inicio')} alt="Pantalla de inicio de Kaelum: Lyra y Fenn en el Bosque Esmeralda junto al menú" width="1600" height="900" />
        </button>
      </div>
    </div></section>
  );
}

function Cifras() {
  return (
    <section className="s cifras-s"><div className="w">
      <Rev className="cifras">
        {CIFRAS.map(([n, t]) => <div key={t}><b><Contador n={n} /></b><span>{t}</span></div>)}
      </Rev>
    </div></section>
  );
}

function Modos({ abrir }) {
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);
  const [cambia, setCambia] = useState(false);
  const [mostrada, setMostrada] = useState(0);
  useEffect(() => { MODOS.forEach((m) => { const i = new Image(); i.src = img(m.img); }); }, []);
  useEffect(() => {
    if (pausa) return;
    const t = setTimeout(() => setActual((a) => (a + 1) % MODOS.length), 6000);
    return () => clearTimeout(t);
  }, [actual, pausa]);
  useEffect(() => {
    if (actual === mostrada) return;
    setCambia(true);
    const t = setTimeout(() => { setMostrada(actual); setCambia(false); }, 380);
    return () => clearTimeout(t);
  }, [actual, mostrada]);
  const m = MODOS[mostrada];
  return (
    <section className="s modsec" id="modos"><div className="w">
      <Rev><div className="kicker">Modos de juego</div><h2 className="t">Cuatro modos y un duelo.<br /><span className="tenue-t">Una sola regla: pensar.</span></h2></Rev>
      <Rev className={`mods ${pausa ? 'pausa' : ''}`}>
        <div className="lista" role="tablist">
          {MODOS.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === actual} className={i === actual ? 'on' : ''}
              onClick={() => { setActual(i); setPausa(true); }}>
              <span className="nro">{String(i + 1).padStart(2, '0')}</span>
              <span><b>{x.nombre}</b><span>{x.corto}</span></span>
              <i className="prog" key={i === actual ? `p${actual}` : undefined} />
            </button>
          ))}
        </div>
        <div className="vista">
          <button className="marco" onClick={() => abrir(m.img)} aria-label={`Ampliar captura de ${m.nombre}`}>
            <img className={cambia ? 'cambia' : ''} src={img(m.img)} alt={`Captura real de ${m.nombre} en Kaelum`} width="1600" height="900" />
          </button>
          <p>{m.texto}</p>
        </div>
      </Rev>
    </div></section>
  );
}

function ErrorEnsena({ abrir }) {
  return (
    <section className="s oscuro" id="error"><div className="w dos">
      <Rev>
        <div className="kicker">Cómo enseña</div>
        <h2 className="t">El error no es pérdida. <em>Es mejora.</em></h2>
        <p className="sub">Cada respuesta es una flecha de Lyra. Si fallas, es un tiro fuera: no avanzas, pero aprendes cómo se hace.</p>
        <ul className="check">{ERROR_ENSENA.map((t) => <li key={t}>{t}</li>)}</ul>
      </Rev>
      <Rev className="foto-error">
        <button className="marco oscuro-m" onClick={() => abrir('11-tiro-fuera')} aria-label="Ampliar la explicación paso a paso">
          <img src={img('11-tiro-fuera')} alt="Después de un fallo, el juego explica paso a paso cómo se resuelve 15 + 3 y da un truco mental" width="1600" height="900" loading="lazy" />
        </button>
      </Rev>
    </div></section>
  );
}

function Mundos({ abrir }) {
  const fila = [...MUNDOS, ...MUNDOS];
  return (
    <section className="s" id="mundos">
      <div className="w cen">
        <Rev><div className="kicker">Mundos</div><h2 className="t">Siete mundos para explorar.</h2>
          <p className="sub">Cada uno con su cielo, su luz, su relieve y sus partículas. Todos abiertos desde el principio.</p></Rev>
      </div>
      <Rev className="pista">
        <div className="fila-mundos">
          {fila.map(([n, t, d], i) => (
            <button key={i} className="mundo" onClick={() => abrir(n)} aria-hidden={i >= MUNDOS.length} tabIndex={i >= MUNDOS.length ? -1 : 0}>
              <img src={img(n)} alt={i < MUNDOS.length ? `${t}: ${d}` : ''} width="1600" height="900" loading="lazy" />
              <span><b>{t}</b><small>{d}</small></span>
            </button>
          ))}
        </div>
      </Rev>
      <div className="w">
        <Rev className="menus">
          <button className="marco" onClick={() => abrir('02-modos')}><img src={img('02-modos')} alt="Menú para elegir el modo de juego" width="1600" height="900" loading="lazy" /></button>
          <button className="marco" onClick={() => abrir('03-mundos')}><img src={img('03-mundos')} alt="Menú para elegir el mundo" width="1600" height="900" loading="lazy" /></button>
        </Rev>
      </div>
    </section>
  );
}

function Funciones() {
  return (
    <section className="s suave" id="funciones"><div className="w">
      <Rev><div className="kicker">Funciones</div><h2 className="t">Hecho para aprender de verdad.</h2></Rev>
      <Rev className="func">
        {FUNCIONES.map(([i, t, d]) => (
          <div className="f" key={t}><span className="ic"><Icono n={i} /></span><b>{t}</b><p>{d}</p></div>
        ))}
      </Rev>
    </div></section>
  );
}

function Descargar() {
  return (
    <section className="s" id="descargar"><div className="w">
      <Rev className="bajar">
        <div>
          <div className="kicker claro">Descargar</div>
          <h2 className="t">Listo para jugar.</h2>
          <p className="sub">Descarga el instalador, ábrelo y sigue los pasos. Se crea un acceso directo en el escritorio.</p>
          <div className="ctas izq"><BotonDescarga grande claro /><BotonJugar grande /></div>
          <p className="req">Versión {VERSION} · {TAMANO} · Windows 10 y 11 de 64 bits</p>
        </div>
        <ol className="pasos">
          <li><b>Descarga</b><span>El archivo se llama Kaelum-Setup-Windows-x64.exe.</span></li>
          <li><b>Instala</b><span>Si Windows avisa, pulsa "Más información" y "Ejecutar de todos modos".</span></li>
          <li><b>Juega</b><span>Abre Kaelum desde el escritorio. No necesita internet.</span></li>
        </ol>
      </Rev>
      <Rev className="abierto">
        <Icono n="github" className="ico-g" />
        <div><b>Código abierto</b><p>Todo el juego está en GitHub: puedes leerlo, aprender de él y mejorarlo.</p></div>
        <a className="btn" href={GITHUB}>Ver en GitHub <Icono n="flecha" /></a>
      </Rev>
    </div></section>
  );
}

function Preguntas() {
  return (
    <section className="s" id="preguntas" style={{ paddingTop: 0 }}><div className="w">
      <Rev className="cen"><div className="kicker">Preguntas</div><h2 className="t">Preguntas frecuentes</h2></Rev>
      <Rev className="faq">
        {PREGUNTAS.map(([p, r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}
      </Rev>
    </div></section>
  );
}

function Visor({ n, cerrar }) {
  useEffect(() => {
    if (!n) return;
    const f = (e) => e.key === 'Escape' && cerrar();
    addEventListener('keydown', f);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', f); document.body.style.overflow = ''; };
  }, [n, cerrar]);
  if (!n) return null;
  return (
    <div className="visor" onClick={cerrar} role="dialog" aria-modal="true" aria-label="Captura ampliada">
      <img src={img(n)} alt="Captura ampliada de Kaelum" />
      <button className="cerrar" onClick={cerrar} aria-label="Cerrar"><Icono n="cerrar" /></button>
    </div>
  );
}

export default function App() {
  const [visor, setVisor] = useState(null);
  const abrir = (n) => setVisor(n);
  const cerrar = () => setVisor(null);
  return (
    <>
      <Cabecera />
      <main>
        <Hero abrir={abrir} />
        <Cifras />
        <Modos abrir={abrir} />
        <ErrorEnsena abrir={abrir} />
        <Mundos abrir={abrir} />
        <Funciones />
        <Descargar />
        <Preguntas />
      </main>
      <footer><div className="w">
        <Logo />
        <nav><a href="#modos">Modos</a><a href="#descargar">Descargar</a><a href={GITHUB}>GitHub</a></nav>
        <span>Un proyecto de Nexo Labs · Código abierto</span>
      </div></footer>
      <Visor n={visor} cerrar={cerrar} />
    </>
  );
}

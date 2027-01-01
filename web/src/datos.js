// Todo el texto y los enlaces de la página. Solo datos reales del juego: nada de reseñas ni cifras inventadas.

// Repositorio de GitHub (dueño/nombre). El botón de descarga apunta a su última Release.
export const REPO = 'juantecinfo-sketch/kaelum';
export const VERSION = '0.2.0';
export const ARCHIVO = 'Kaelum-Setup-Windows-x64.exe';
export const TAMANO = '118 MB';
export const GITHUB = `https://github.com/${REPO}`;
export const DESCARGA = `${GITHUB}/releases/latest/download/${ARCHIVO}`;
export const RELEASES = `${GITHUB}/releases`;
// Versión web del juego: se compila desde ../codigo con `npm run juego` y queda en public/jugar/.
export const JUGAR = '/jugar/';

export const CIFRAS = [
  [4, 'modos de juego'],
  [7, 'mundos en 3D'],
  [5, 'operaciones'],
  [10, 'niveles en cada una'],
];

export const MODOS = [
  {
    id: 'torre', img: '04-torre', nombre: 'Torre de Cálculo', corto: 'Sube piso a piso',
    texto: 'Dispara a la runa del piso siguiente para subir. En el piso 9 aparece el Golem del Olvido: derrótalo y llegas a la cima.',
  },
  {
    id: 'carrera', img: '05-carrera', nombre: 'Carrera Numérica', corto: 'Elige la puerta correcta',
    texto: 'Corre hasta la meta y ponte en el carril de la puerta con el resultado. Lyra la rompe y ganas impulso.',
  },
  {
    id: 'castillo', img: '06-castillo', nombre: 'Defensa del Castillo', corto: '20 enemigos y un jefe',
    texto: 'Cada enemigo trae una operación. Escribe el resultado y Lyra le dispara. El escudo mágico protege el muro.',
  },
  {
    id: 'laberinto', img: '07-laberinto', nombre: 'Laberinto de Precisión', corto: '8 salas y cofres de tiempo',
    texto: 'Camina hasta la puerta con el resultado exacto. Los cofres te dan segundos extra.',
  },
  {
    id: 'duelo', img: '12-dos-jugadores', nombre: '2 jugadores', corto: 'Pantalla dividida',
    texto: 'Carrera en pantalla dividida en el mismo teclado. Cada jugador elige su personaje y gana quien llega primero.',
  },
];

export const MUNDOS = [
  ['09-bosque', 'Bosque Esmeralda', 'Pinos, flores y luciérnagas al atardecer.'],
  ['10-desierto', 'Dunas de Ámbar', 'Cactus, mesetas rojas y un sol que quema.'],
  ['06-castillo', 'Cumbres Heladas', 'Pinos nevados, hielo y copos que caen.'],
  ['04-torre', 'Volcán Ígneo', 'Ríos de lava, brasas y cielo rojo.'],
  ['05-carrera', 'Isla Coral', 'Arena en medio del mar, palmeras y brisa.'],
  ['07-laberinto', 'Cavernas de Cristal', 'Cristales que brillan y hongos de luz.'],
  ['08-galaxia', 'Nebulosa Estelar', 'Asteroides, planetas y estrellas.'],
];

export const ERROR_ENSENA = [
  'Fallar nunca termina la partida. No hay vidas.',
  'Ves cómo se resuelve, paso a paso, con un truco mental.',
  'La operación vuelve unas preguntas después como revancha.',
  'Si la resuelves, queda aprendida.',
];

// Íconos de trazo (24x24), sin emojis.
export const ICONOS = {
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  repaso: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  grafica: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  personaje: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/>',
  trofeo: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>',
  escudo: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  rayo: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  windows: '<path fill="currentColor" stroke="none" d="M3 3h8.4v8.4H3zM12.6 3H21v8.4h-8.4zM3 12.6h8.4V21H3zM12.6 12.6H21V21h-8.4z"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  descarga: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  jugar: '<path d="M8 5.5v13l10.5-6.5z"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
};

export const FUNCIONES = [
  ['reloj', 'Práctica sin reloj', 'Cualquier modo y nivel, sin límite de tiempo, para ir a tu ritmo.'],
  ['repaso', 'Repaso', 'Las operaciones que fallaste vuelven hasta que las respondas bien.'],
  ['grafica', 'Mi progreso', 'Precisión y tiempo medio por operación, lo que más fallas y tus récords.'],
  ['personaje', 'Personajes y trajes', 'Lyra y Fenn, y cuatro personajes más que se ganan en la Tienda.'],
  ['trofeo', 'Misiones y logros', 'Misiones del día, estrellas y monedas por jugar bien.'],
  ['rayo', 'Tres velocidades', 'Normal, Rápido o Turbo. Más rápido, más puntos.'],
  ['escudo', 'Sin cuentas ni internet', 'El progreso se guarda en tu equipo. No pide datos a nadie.'],
  ['chip', 'Calidad automática', 'Empieza en Ultra y se ajusta sola si tu equipo no da más.'],
];

export const PREGUNTAS = [
  ['¿Cuánto cuesta?', 'Nada. Kaelum es gratis y su código es abierto.'],
  ['¿Necesita internet?', 'Para jugar en la web, sí. La versión de Windows solo lo necesita para descargarse; después se juega sin conexión y sin crear cuentas.'],
  ['¿Puedo jugar sin instalar nada?', 'Sí: pulsa "Jugar" y se abre en el navegador. Aun así, se disfruta más descargado en la PC: va más fluido, a pantalla completa y sin internet. El progreso queda guardado en ese navegador.'],
  ['¿Qué operaciones practica?', 'Suma, resta, multiplicación, división y un modo mixto. Cada una tiene 10 niveles: más alto, números más grandes y menos tiempo.'],
  ['¿Por qué Windows muestra un aviso al instalar?', 'El instalador todavía no está firmado digitalmente, y Windows SmartScreen avisa con los programas nuevos. Pulsa "Más información" y luego "Ejecutar de todos modos". Puedes revisar el código en GitHub antes de instalarlo.'],
  ['¿En qué equipos funciona?', 'En Windows 10 y 11 de 64 bits. Se probó en una laptop con gráfica integrada (Intel Iris Xe). Si el equipo no da más, la calidad baja sola.'],
  ['¿Cómo se juega con el teclado?', 'Escribes la respuesta con los números y pulsas Enter. Q o Espacio activan la Marca de caza; Esc pausa. También hay botones en pantalla.'],
];

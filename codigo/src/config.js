// Configuración central de Kaelum.
// Para cambiar el nombre del juego: `npm run renombrar -- "Nuevo Nombre"` (cambia este archivo,
// package.json, index.html y el instalador).
export const JUEGO = {
  nombre: 'Kaelum',
  version: '0.2.0',
};

export const COLORES = {
  suma: '#2ECC71',
  resta: '#3498DB',
  multiplicacion: '#F39C12',
  division: '#9B59B6',
  mixto: '#F1C40F',
  interfaz: '#1B1F3B',
  error: '#E74C3C',
};

export const OPERACIONES = [
  { id: 'suma', nombre: 'Suma', simbolo: '+' },
  { id: 'resta', nombre: 'Resta', simbolo: '−' },
  { id: 'multiplicacion', nombre: 'Multiplicación', simbolo: '×' },
  { id: 'division', nombre: 'División', simbolo: '÷' },
  { id: 'mixto', nombre: 'Mixto', simbolo: '±' },
];

export const MODOS = [
  { id: 'torre', nombre: 'Torre de Cálculo', desc: 'Dispara a la runa de cada piso para subir. Arriba te espera el jefe.' },
  { id: 'carrera', nombre: 'Carrera Numérica', desc: 'Corre hasta la meta y dispara a la puerta con el resultado correcto. Cada acierto te acelera.' },
  { id: 'castillo', nombre: 'Defensa del Castillo', desc: 'Escribe el resultado de cada enemigo para dispararle. El escudo del castillo los empuja atrás.' },
  { id: 'laberinto', nombre: 'Laberinto de Precisión', desc: 'Abre la puerta exacta de cada sala. Busca cofres de tiempo.' },
];

// La regla de Kaelum: fallar nunca termina la partida. Un fallo es un tiro fuera: no avanzas, pero aprendes
// cómo se resuelve y esa operación vuelve más tarde. Si la resuelves, queda "aprendida".
export const REGLA = 'Fallar no termina la partida: es un tiro fuera. Ves cómo se resuelve y esa operación vuelve más tarde para que la domines.';

export const NIVELES_POR_OPERACION = 10;

// Calidad gráfica: se ajusta sola si los FPS caen (ver motor.js).
export const CALIDAD = {
  ultra: { pixelRatio: 2, sombras: 4096, bloom: true, particulas: 1, msaa: 4 },
  alta: { pixelRatio: 1.5, sombras: 2048, bloom: true, particulas: 1, msaa: 4 },
  media: { pixelRatio: 1.0, sombras: 1024, bloom: true, particulas: 0.6, msaa: 2 },
  baja: { pixelRatio: 0.75, sombras: 512, bloom: false, particulas: 0.3, msaa: 0 },
};

// Velocidad de juego: más rápido = menos tiempo por operación, todo se mueve más rápido y da más puntos.
export const VELOCIDADES = {
  normal: { nombre: 'Normal', f: 1, puntos: 1 },
  rapido: { nombre: 'Rápido', f: 1.3, puntos: 1.3 },
  turbo: { nombre: 'Turbo', f: 1.65, puntos: 1.7 },
};

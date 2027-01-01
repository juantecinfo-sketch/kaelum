// Modo historia: 8 capítulos con diálogos y jefes. Personajes originales.
export const CAPITULOS = [
  {
    titulo: 'El bosque de los números', modo: 'carrera', op: 'suma', nivel: 1, mundo: 'bosque',
    dialogo: [
      ['Narrador', 'En el reino de Kaelum, los números mantienen encendidas las estrellas. Pero Nulo, el Rey del Olvido, empezó a borrarlos.'],
      ['Lyra', 'Fenn, ¿lo sientes? El bosque se está apagando. Si resolvemos sus puertas, volverá la luz.'],
      ['Fenn', '¡Auuu! (Corre, Lyra. Yo te cuido la espalda.)'],
    ],
  },
  {
    titulo: 'La torre de las dunas', modo: 'torre', op: 'resta', nivel: 2, mundo: 'desierto',
    dialogo: [
      ['Lyra', 'La Torre de las Restas guarda la primera estrella. Cada piso que subimos la hace más firme.'],
      ['Narrador', 'Arriba espera un Golem del Olvido, hecho de números perdidos.'],
    ],
  },
  {
    titulo: 'Asedio en la muralla', modo: 'castillo', op: 'suma', nivel: 3, mundo: 'nieve',
    dialogo: [
      ['Guardiana Ilsa', '¡Cazadora! Las criaturas de Nulo vienen hacia el castillo. Cada una lleva una cuenta en la frente.'],
      ['Lyra', 'Entonces cada respuesta será una flecha de luz.'],
    ],
  },
  {
    titulo: 'Las salas del eco', modo: 'laberinto', op: 'multiplicacion', nivel: 2, mundo: 'cristal',
    dialogo: [
      ['Narrador', 'Bajo el castillo hay un laberinto que cambia de forma. Solo la puerta exacta lleva a la salida.'],
      ['Fenn', '(Huelo tiempo guardado en esos cofres…)'],
    ],
  },
  {
    titulo: 'El Golem de las Tablas', modo: 'torre', op: 'multiplicacion', nivel: 3, mundo: 'volcan',
    dialogo: [
      ['Lyra', 'Las tablas de multiplicar son el escudo de este golem. Si las dominamos, caerá.'],
      ['Nulo', 'Nadie recuerda las tablas, cazadora. Ni siquiera tú.'],
    ],
  },
  {
    titulo: 'Repartir la luz', modo: 'castillo', op: 'division', nivel: 2, mundo: 'oceano',
    dialogo: [
      ['Guardiana Ilsa', 'Nulo rompió la luz en pedazos. Hay que repartirla en partes iguales para reconstruirla.'],
      ['Lyra', 'Dividir es multiplicar al revés. Vamos, Fenn.'],
    ],
  },
  {
    titulo: 'El laberinto mezclado', modo: 'laberinto', op: 'mixto', nivel: 3, mundo: 'cristal',
    dialogo: [
      ['Narrador', 'El último laberinto mezcla todas las operaciones. Aquí no sirve adivinar.'],
      ['Lyra', 'Calma y precisión. Un número a la vez.'],
    ],
  },
  {
    titulo: 'Nulo, el Rey del Olvido', modo: 'torre', op: 'mixto', nivel: 4, mundo: 'galaxia',
    dialogo: [
      ['Nulo', 'Subiste hasta mi torre. Aquí arriba todo se olvida.'],
      ['Lyra', 'No mientras alguien siga practicando. ¡Fenn, ahora!'],
      ['Fenn', '¡AUUUU!'],
    ],
    final: [
      ['Narrador', 'Nulo se desvanece y las estrellas de Kaelum vuelven a brillar, una por cada respuesta correcta.'],
      ['Lyra', 'Los números no se pierden si los usamos cada día. Gracias por cazar con nosotros.'],
    ],
  },
];

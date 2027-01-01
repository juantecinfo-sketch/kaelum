// Generación de problemas, explicaciones paso a paso y trucos mentales.
const azar = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Rangos por nivel (1..10). Cada entrada: [minA, maxA, minB, maxB].
const RANGOS = {
  suma: [
    [1, 5, 1, 5], [1, 9, 1, 9], [5, 20, 1, 9], [10, 40, 5, 20], [10, 60, 10, 40],
    [20, 99, 10, 99], [50, 200, 20, 99], [100, 500, 50, 300], [200, 999, 100, 999], [500, 2500, 300, 2500],
  ],
  resta: [
    [2, 9, 1, 5], [5, 18, 1, 9], [10, 30, 1, 9], [20, 60, 5, 20], [30, 99, 10, 40],
    [50, 150, 10, 99], [100, 300, 20, 150], [200, 700, 50, 300], [500, 1500, 100, 900], [1000, 5000, 300, 2500],
  ],
  multiplicacion: [
    [1, 5, 1, 2], [1, 10, 1, 3], [1, 10, 2, 5], [2, 10, 3, 7], [2, 10, 5, 10],
    [3, 12, 6, 12], [11, 20, 2, 6], [12, 30, 3, 9], [15, 50, 4, 12], [12, 35, 11, 25],
  ],
  // División exacta: [minDivisor, maxDivisor, minCociente, maxCociente]
  division: [
    [1, 2, 1, 5], [2, 3, 1, 10], [2, 5, 2, 10], [3, 7, 2, 10], [4, 10, 2, 10],
    [6, 12, 3, 12], [2, 9, 11, 20], [3, 12, 12, 25], [6, 15, 12, 40], [11, 25, 11, 30],
  ],
};

export const SIMBOLO = { suma: '+', resta: '−', multiplicacion: '×', division: '÷' };

/** Crea un problema para una operación ('suma'|'resta'|'multiplicacion'|'division'|'mixto') y nivel 1..10. */
export function crearProblema(op, nivel = 1) {
  const n = Math.max(1, Math.min(10, nivel)) - 1;
  const real = op === 'mixto' ? elegir(['suma', 'resta', 'multiplicacion', 'division']) : op;
  const [a1, a2, b1, b2] = RANGOS[real][n];
  let a, b, r;
  if (real === 'suma') { a = azar(a1, a2); b = azar(b1, b2); r = a + b; }
  else if (real === 'resta') { a = azar(a1, a2); b = azar(b1, Math.min(b2, a)); r = a - b; }
  else if (real === 'multiplicacion') { a = azar(a1, a2); b = azar(b1, b2); if (Math.random() < 0.5 && a <= 12 && b <= 12) [a, b] = [b, a]; r = a * b; }
  else { b = azar(a1, a2); r = azar(b1, b2); a = b * r; }
  return desdeValores(real, a, b, r);
}

export function desdeValores(op, a, b, r) {
  if (r === undefined) r = op === 'suma' ? a + b : op === 'resta' ? a - b : op === 'multiplicacion' ? a * b : a / b;
  return { op, a, b, respuesta: r, texto: `${a} ${SIMBOLO[op]} ${b}`, clave: `${op}:${a}:${b}` };
}

export function desdeClave(clave) {
  const [op, a, b] = clave.split(':');
  return desdeValores(op, +a, +b);
}

/** Respuestas incorrectas creíbles (para puertas). */
export function distractores(p, cantidad = 2) {
  const r = p.respuesta;
  const candidatos = new Set();
  const add = (v) => { if (Number.isInteger(v) && v >= 0 && v !== r) candidatos.add(v); };
  add(r + 1); add(r - 1); add(r + 10); add(r - 10); add(r + 2); add(r - 2);
  if (p.op === 'multiplicacion') { add(p.a * (p.b + 1)); add(p.a * (p.b - 1)); add(p.a + p.b); }
  if (p.op === 'division') { add(r + 1); add(p.a - p.b); add(Math.round(p.a / (p.b + 1))); }
  if (p.op === 'suma') add(Math.abs(p.a - p.b));
  if (p.op === 'resta') add(p.a + p.b);
  const s = String(r);
  if (s.length >= 2) add(+s.split('').reverse().join(''));
  const lista = [...candidatos].sort(() => Math.random() - 0.5);
  return lista.slice(0, cantidad);
}

/** Explicación paso a paso de cómo resolverlo, en lenguaje sencillo. */
export function explicar(p) {
  const { op, a, b, respuesta: r } = p;
  const pasos = [];
  if (op === 'suma') {
    if (a < 10 && b < 10) {
      const m = Math.max(a, b), n = Math.min(a, b);
      pasos.push(`Empieza por el número más grande: ${m}.`);
      pasos.push(`Cuenta ${n} más: ${Array.from({ length: n }, (_, i) => m + i + 1).join(', ')}.`);
    } else {
      const da = Math.floor(a / 10) * 10, ua = a % 10, db = Math.floor(b / 10) * 10, ub = b % 10;
      pasos.push(`Separa en decenas y unidades: ${a} = ${da} + ${ua} y ${b} = ${db} + ${ub}.`);
      pasos.push(`Suma las decenas: ${da} + ${db} = ${da + db}.`);
      pasos.push(`Suma las unidades: ${ua} + ${ub} = ${ua + ub}.`);
      pasos.push(`Junta todo: ${da + db} + ${ua + ub} = ${r}.`);
    }
  } else if (op === 'resta') {
    if (b < 10) {
      pasos.push(`Quita ${b} a ${a} contando hacia atrás.`);
      if (a % 10 < b && a > 10) {
        const baja = a % 10;
        pasos.push(`Primero baja hasta la decena: ${a} − ${baja} = ${a - baja}.`);
        pasos.push(`Te faltan ${b - baja}: ${a - baja} − ${b - baja} = ${r}.`);
      } else pasos.push(`${a} − ${b} = ${r}.`);
    } else {
      const db = Math.floor(b / 10) * 10, ub = b % 10;
      pasos.push(`Resta por partes: ${b} = ${db} + ${ub}.`);
      pasos.push(`Primero las decenas: ${a} − ${db} = ${a - db}.`);
      pasos.push(`Luego las unidades: ${a - db} − ${ub} = ${r}.`);
      pasos.push(`Compruébalo sumando: ${r} + ${b} = ${a}.`);
    }
  } else if (op === 'multiplicacion') {
    const grande = Math.max(a, b), chico = Math.min(a, b);
    if (grande <= 10) {
      pasos.push(`${a} × ${b} es lo mismo que sumar ${grande} un total de ${chico} ${chico === 1 ? 'vez' : 'veces'}.`);
      if (chico % 2 === 0 && chico > 2) {
        pasos.push(`Usa el doble: ${grande} × ${chico / 2} = ${grande * chico / 2}.`);
        pasos.push(`Y el doble de eso: ${grande * chico / 2} × 2 = ${r}.`);
      } else if (chico > 1) {
        pasos.push(`${grande} × ${chico - 1} = ${grande * (chico - 1)}.`);
        pasos.push(`Súmale un ${grande} más: ${grande * (chico - 1)} + ${grande} = ${r}.`);
      } else pasos.push(`Cualquier número por 1 es el mismo número: ${r}.`);
    } else {
      const d = Math.floor(grande / 10) * 10, u = grande % 10;
      pasos.push(`Separa ${grande} en ${d} + ${u}.`);
      pasos.push(`${d} × ${chico} = ${d * chico}.`);
      pasos.push(`${u} × ${chico} = ${u * chico}.`);
      pasos.push(`Suma las dos partes: ${d * chico} + ${u * chico} = ${r}.`);
    }
  } else {
    pasos.push(`${a} ÷ ${b} pregunta: ¿qué número multiplicado por ${b} da ${a}?`);
    if (r <= 10) pasos.push(`Recorre la tabla del ${b}: ${Array.from({ length: r }, (_, i) => b * (i + 1)).join(', ')}.`);
    else {
      const d = Math.floor(r / 10) * 10;
      pasos.push(`Prueba con decenas: ${b} × ${d} = ${b * d}. Te quedan ${a - b * d}.`);
      pasos.push(`${a - b * d} ÷ ${b} = ${r - d}. Entonces ${d} + ${r - d} = ${r}.`);
    }
    pasos.push(`Comprueba: ${b} × ${r} = ${a}.`);
  }
  return pasos;
}

/** Truco mental que aplica a este problema (o uno general de la operación). */
export function truco(p) {
  const { op, a, b } = p;
  if (op === 'suma') {
    if (b === 9 || a === 9) return 'Sumar 9 es sumar 10 y quitar 1.';
    if (b % 10 === 9 || a % 10 === 9) return 'Si un número termina en 9, redondéalo hacia arriba y luego quita 1.';
    if (a === b) return 'Es un doble: solo duplica el número.';
    return 'Busca parejas que hagan 10 (7 + 3, 6 + 4...). Sumar así es más rápido.';
  }
  if (op === 'resta') {
    if (b === 9) return 'Restar 9 es restar 10 y sumar 1.';
    if (b % 10 === 9) return 'Si restas un número que termina en 9, resta uno redondo y suma la diferencia.';
    return 'Piensa al revés: ¿cuánto le falta al número chico para llegar al grande?';
  }
  if (op === 'multiplicacion') {
    if (a === 9 || b === 9) return 'Tabla del 9: multiplica por 10 y quita el número una vez.';
    if (a === 5 || b === 5) return 'Por 5: multiplica por 10 y parte a la mitad.';
    if (a === 11 || b === 11) return 'Por 11 con un número de una cifra: repite la cifra (11 × 4 = 44).';
    if (a === 4 || b === 4) return 'Por 4: duplica dos veces.';
    if (a === 2 || b === 2) return 'Por 2: es el doble.';
    return 'El orden no importa: 3 × 8 es igual a 8 × 3. Usa la tabla que mejor te sepas.';
  }
  if (b === 2) return 'Dividir entre 2 es sacar la mitad.';
  if (b === 5) return 'Entre 5: multiplica por 2 y divide entre 10.';
  if (b === 10) return 'Entre 10: quita un cero al final.';
  return 'La división es la multiplicación al revés: busca en la tabla del divisor.';
}

export const TRUCOS_GENERALES = [
  'Sumar 9 es sumar 10 y quitar 1.',
  'Busca parejas que sumen 10: 7 + 3, 8 + 2, 6 + 4.',
  'Para restar, piensa cuánto falta para llegar al número grande.',
  'Por 5: multiplica por 10 y saca la mitad.',
  'Tabla del 9: los dígitos del resultado siempre suman 9 (9 × 7 = 63, 6 + 3 = 9).',
  'Por 4: duplica dos veces. Por 8: duplica tres veces.',
  'El orden de la multiplicación no cambia el resultado.',
  'La división es la multiplicación al revés.',
  'Entre 10: quita un cero. Entre 100: quita dos.',
  'Redondea, calcula y corrige: 48 + 27 = 50 + 27 − 2.',
];

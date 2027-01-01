// Saca capturas reales de Kaelum corriendo en Edge (modo desarrollo, http://127.0.0.1:5199).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const salida = process.argv[2];
const headless = process.argv[3] !== 'ventana';
fs.mkdirSync(salida, { recursive: true });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const nav = await puppeteer.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1600,900', '--autoplay-policy=no-user-gesture-required'],
  defaultViewport: { width: 1600, height: 900 },
});
const p = await nav.newPage();
p.on('pageerror', (e) => console.log('ERROR pagina:', e.message));
await p.goto('http://127.0.0.1:5199/', { waitUntil: 'networkidle0' });
console.log('GPU:', await p.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const x = gl.getExtension('WEBGL_debug_renderer_info');
  return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'desconocido';
}));
const foto = async (n) => { await p.screenshot({ path: `${salida}/${n}.png` }); console.log('ok', n); };

await espera(4000);
await foto('01-inicio');

// Pantalla de modos (con sus miniaturas 3D)
await p.evaluate(() => [...document.querySelectorAll('[data-ir="jugar"]')][0].click());
await espera(6000);
await foto('02-modos');
await p.evaluate(() => document.querySelector('[data-m="torre"]').click());
await espera(6000);
await foto('03-mundos');

const partidas = [
  ['04-torre', { modo: 'torre', op: 'suma', nivel: 3, mundo: 'volcan', velocidad: 'normal' }],
  ['05-carrera', { modo: 'carrera', op: 'multiplicacion', nivel: 4, mundo: 'oceano', velocidad: 'normal' }],
  ['06-castillo', { modo: 'castillo', op: 'resta', nivel: 3, mundo: 'nieve', velocidad: 'normal' }],
  ['07-laberinto', { modo: 'laberinto', op: 'division', nivel: 2, mundo: 'cristal', velocidad: 'normal' }],
  ['08-galaxia', { modo: 'torre', op: 'mixto', nivel: 5, mundo: 'galaxia', velocidad: 'normal' }],
  ['09-bosque', { modo: 'castillo', op: 'suma', nivel: 2, mundo: 'bosque', velocidad: 'normal' }],
  ['10-desierto', { modo: 'carrera', op: 'suma', nivel: 2, mundo: 'desierto', velocidad: 'normal' }],
];
for (const [n, o] of partidas) {
  await p.evaluate((o) => window.__kaelum.jugar(o), o);
  await espera(7000);
  await foto(n);
  if (n === '04-torre') {
    // Un tiro fuera a propósito para mostrar la explicación paso a paso
    await p.keyboard.type('0'); await p.keyboard.press('Enter');
    await espera(1800);
    await foto('11-tiro-fuera');
  }
}
await nav.close();

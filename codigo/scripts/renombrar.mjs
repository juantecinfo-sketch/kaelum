// Cambia el nombre del juego en todos lados:  npm run renombrar -- "Nuevo Nombre"
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const nombre = process.argv.slice(2).join(' ').trim();
if (!nombre) { console.error('Uso: npm run renombrar -- "Nuevo Nombre"'); process.exit(1); }
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const id = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const pkgRuta = join(raiz, 'package.json');
const pkg = JSON.parse(readFileSync(pkgRuta, 'utf8'));
const anterior = pkg.productName;
pkg.name = id; pkg.productName = nombre;
pkg.build.productName = nombre; pkg.build.appId = `com.nexolabs.${id.replace(/-/g, '')}`;
pkg.build.nsis.shortcutName = nombre;
writeFileSync(pkgRuta, JSON.stringify(pkg, null, 2) + '\n');

const cfg = join(raiz, 'src', 'config.js');
writeFileSync(cfg, readFileSync(cfg, 'utf8').replace(/nombre: '[^']*'/, `nombre: '${nombre.replace(/'/g, "\\'")}'`));
const html = join(raiz, 'index.html');
writeFileSync(html, readFileSync(html, 'utf8').replace(/<title>.*<\/title>/, `<title>${nombre}</title>`));

console.log(`Nombre cambiado: ${anterior} → ${nombre}. Vuelve a generar el instalador con: npm run exe`);

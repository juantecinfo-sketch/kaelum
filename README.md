# Kaelum

Juego de matemáticas en 3D para Windows. Practica suma, resta, multiplicación y división con Lyra y su lobo Fenn.
Aquí fallar no te saca del juego: la flecha sale desviada, se explica cómo se resuelve y esa operación vuelve
más tarde como revancha.

**Jugar en el navegador:** https://kaelum-juego.netlify.app/jugar/ ·
**Descargar:** [última versión para Windows](https://github.com/juantecinfo-sketch/kaelum/releases/latest) ·
**Página:** https://kaelum-juego.netlify.app

![Kaelum](diseno/capturas/01-inicio.png)

## Qué trae
- 4 modos: Torre de Cálculo, Carrera Numérica, Defensa del Castillo y Laberinto de Precisión.
- 7 mundos en 3D, 5 operaciones con 10 niveles cada una y velocidad Normal, Rápido o Turbo.
- Modo Historia de 8 capítulos, 2 jugadores en pantalla dividida y 9 personajes.
- No necesita internet. El progreso se guarda en el propio equipo.

## Cómo correrlo desde el código
Necesitas Node.js 20 o más nuevo.

```
cd codigo
npm install
npm run dev     # abre el juego en el navegador
npm run app     # lo abre como programa de Windows
npm run exe     # genera el instalador en codigo/release/
```

La página de presentación está en `web/` (`npm install` y `npm run dev` dentro de esa carpeta).

## Hecho con
Three.js, Vite, Howler.js y Electron. Los modelos 3D y los sonidos se generan por código.

## Licencia
MIT. Un proyecto de Nexo Labs, San Pedro de Macorís, República Dominicana.

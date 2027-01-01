import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // rutas relativas: el .exe carga los archivos desde el disco
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
  },
  server: { port: 5199, host: '127.0.0.1' },
});

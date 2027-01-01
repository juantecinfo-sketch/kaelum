const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kaelum', {
  salir: () => ipcRenderer.send('salir'),
  pantallaCompleta: (si) => ipcRenderer.send('pantalla-completa', si),
});

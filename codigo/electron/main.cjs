// Ventana de Windows de Kaelum (Electron).
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');

// Rendimiento: GPU siempre activa, sin límite de FPS por ventana en segundo plano.
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu');

let ventana;

function crear() {
  Menu.setApplicationMenu(null);
  ventana = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 640,
    backgroundColor: '#1B1F3B', show: false, fullscreen: true, autoHideMenuBar: true,
    title: app.getName(),
    icon: path.join(__dirname, '..', 'build', 'icono.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      backgroundThrottling: false, spellcheck: false,
    },
  });
  ventana.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  ventana.once('ready-to-show', () => ventana.show());
  // F11 alterna pantalla completa; F12 herramientas solo en desarrollo.
  ventana.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') ventana.setFullScreen(!ventana.isFullScreen());
    if (input.key === 'F12' && !app.isPackaged) ventana.webContents.toggleDevTools();
  });
  // No abrir enlaces externos dentro del juego.
  ventana.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  ventana.webContents.on('will-navigate', (e) => e.preventDefault());
}

ipcMain.on('salir', () => app.quit());
ipcMain.on('pantalla-completa', (_e, si) => ventana?.setFullScreen(!!si));

app.whenReady().then(crear);
app.on('window-all-closed', () => app.quit());

const { app, BrowserWindow, Tray, Menu, nativeImage, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const http = require('http');
const os = require('os');
const { machineIdSync } = require('node-machine-id');

let mainWindow = null;
let tray = null;
let backendProcess = null;
let isQuitting = false;

// 1. Single Instance Lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  process.exit(0);
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
});

// Helper to check if server is up
function checkHealth(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.end();
  });
}

// Helper to wait until server is listening
async function waitForServer(url, timeoutMs = 30000) {
  // Give the Node process a moment to spawn before we start polling
  await new Promise((r) => setTimeout(r, 500));
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const isUp = await checkHealth(url);
    if (isUp) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

// Start backend server child process if not already running
async function ensureBackendServer() {
  const healthUrl = 'http://localhost:3001/api/health';
  const isAlreadyRunning = await checkHealth(healthUrl);
  if (isAlreadyRunning) {
    console.log('[Electron] Backend server is already running on port 3001');
    return;
  }

  // In production, extraResources are extracted to process.resourcesPath on disk (not in ASAR)
  const isPackaged = app.isPackaged;
  const backendEntry = isPackaged 
    ? path.join(process.resourcesPath, 'backend/dist/index.js')
    : path.resolve(__dirname, '../backend/dist/index.js');

  if (!fs.existsSync(backendEntry)) {
    console.error('[Electron] Cannot find compiled backend at:', backendEntry);
    return;
  }

  console.log('[Electron] Spawning embedded backend server:', backendEntry);
  const deviceId = machineIdSync();
  backendProcess = spawn(process.execPath, [backendEntry], {
    env: { 
      ...process.env, 
      ELECTRON_RUN_AS_NODE: '1',
      PORT: '3001', 
      NODE_ENV: 'production',
      USER_DATA_PATH: app.getPath('userData'),
      RESOURCES_PATH: isPackaged ? process.resourcesPath : '',
      DEVICE_ID: deviceId,
      OS_PLATFORM: os.platform(),
      OS_VERSION: os.release(),
      HOSTNAME: os.hostname()
    },
    stdio: 'inherit'
  });

  backendProcess.on('error', (err) => {
    console.error('[Electron] Backend process error:', err);
  });

  backendProcess.on('exit', (code, signal) => {
    console.log(`[Electron] Backend exited with code ${code}, signal ${signal}`);
  });

  // Wait for health check to succeed
  const ready = await waitForServer(healthUrl, 30000);
  if (ready) {
    console.log('[Electron] Backend server is ready!');
  } else {
    console.error('[Electron] Timeout waiting for backend server on port 3001');
  }
}

function getAppIcon() {
  const possibleIconPaths = [
    path.resolve(__dirname, 'icon.png'),
    path.resolve(__dirname, '../frontend/src/assets/WAMSlogo.png'),
    path.resolve(__dirname, '../frontend/public/WAMSlogo.png'),
    path.resolve(__dirname, '../frontend/dist/WAMSlogo.png'),
  ];
  const iconPath = possibleIconPaths.find((p) => fs.existsSync(p));
  if (iconPath) {
    return nativeImage.createFromPath(iconPath);
  }
  return nativeImage.createEmpty();
}

function createTray() {
  const icon = getAppIcon();
  tray = new Tray(icon);
  tray.setToolTip('WhatsApp Monitor - Signal Intelligence');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open WhatsApp Monitor',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: 'Status: Monitoring Active (Port 3001)',
      enabled: false
    },
    { type: 'separator' },
    {
      label: 'Quit WhatsApp Monitor',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 600,
    title: 'WhatsApp Monitor - Signal Intelligence',
    icon: getAppIcon(),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Handle external links opening in user's browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  const isDev = process.env.NODE_ENV === 'development' || process.argv.includes('--dev');
  let targetUrl = 'http://localhost:3001';

  if (isDev) {
    const isViteUp = await checkHealth('http://localhost:5173');
    if (isViteUp) {
      targetUrl = 'http://localhost:5173';
      console.log('[Electron] Vite Dev Server detected on port 5173');
    } else {
      console.log('[Electron] Vite Dev Server (port 5173) is offline. Using embedded backend server on port 3001');
    }
  }

  console.log(`[Electron] Loading main window from: ${targetUrl}`);
  try {
    await mainWindow.loadURL(targetUrl);
  } catch (error) {
    console.warn(`[Electron] Could not load ${targetUrl} (${error.message}). Attempting fallback to http://localhost:3001...`);
    await mainWindow.loadURL('http://localhost:3001');
  }

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      console.log('[Electron] Minimized to System Tray. Monitoring continues in background.');
    }
  });
}

app.whenReady().then(async () => {
  app.setAppUserModelId('WhatsApp Monitor');
  createTray();
  await ensureBackendServer();
  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  if (backendProcess) {
    console.log('[Electron] Terminating embedded backend child process...');
    backendProcess.kill();
    backendProcess = null;
  }
});

'use strict';
const path = require('path');
const { app, BrowserWindow, ipcMain, powerSaveBlocker, shell } = require('electron');

let win = null;
let blocker = null;
let pending = { bluetooth: null, serial: null };

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 560,
    backgroundColor: '#1c1a17',
    title: 'RoverMEMS',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      sandbox: true,
    },
  });
  win.setMenuBarVisibility(false);

  const ses = win.webContents.session;
  ses.setPermissionCheckHandler((_wc, permission) => ['bluetooth', 'serial', 'clipboard-sanitized-write', 'clipboard-read'].includes(permission) || permission === 'fullscreen');
  ses.setPermissionRequestHandler((_wc, _permission, cb) => cb(true));
  ses.setDevicePermissionHandler((details) => details.deviceType === 'serial' || details.deviceType === 'bluetooth');

  win.webContents.on('select-bluetooth-device', (event, list, callback) => {
    event.preventDefault();
    pending.bluetooth = callback;
    win.webContents.send('devices', 'bluetooth', list.map((d) => ({ id: d.deviceId, name: d.deviceName || d.deviceId })));
  });
  ses.on('select-serial-port', (event, list, _wc, callback) => {
    event.preventDefault();
    pending.serial = callback;
    win.webContents.send('devices', 'serial', list.map((p) => ({
      id: p.portId,
      name: `${p.displayName || 'USB'} (${p.portName})`,
    })));
  });
  ses.on('serial-port-added', () => {});

  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.on('closed', () => { win = null; });
}

ipcMain.on('device-chosen', (_e, kind, id) => {
  const cb = pending[kind];
  pending[kind] = null;
  if (cb) cb(id || '');
});

ipcMain.on('keep-awake', (_e, on) => {
  if (on && blocker === null) blocker = powerSaveBlocker.start('prevent-display-sleep');
  if (!on && blocker !== null) { powerSaveBlocker.stop(blocker); blocker = null; }
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}

module.exports = { getWindow: () => win };

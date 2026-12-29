'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('native', {
  onDevices: (cb) => ipcRenderer.on('devices', (_e, kind, list) => cb(kind, list)),
  choose: (kind, id) => ipcRenderer.send('device-chosen', kind, id),
  keepAwake: (on) => ipcRenderer.send('keep-awake', !!on),
});

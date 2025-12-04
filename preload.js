const { contextBridge } = require('electron');

// Expose a minimal, safe API to the renderer if needed later
contextBridge.exposeInMainWorld('electronAPI', {
  // example: ping: () => ipcRenderer.invoke('ping')
});



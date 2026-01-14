const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  preview: () => ipcRenderer.invoke("preview-invoice"),
  savePDF: () => ipcRenderer.invoke("save-pdf"),
  printPage: () => ipcRenderer.invoke("print-page")
});

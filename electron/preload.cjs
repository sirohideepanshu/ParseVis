const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("parseVisDesktop", {
  platform: process.platform
});

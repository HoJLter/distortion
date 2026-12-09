import {ConfigModel, ServerModel} from "./models/models";

const {contextBridge, ipcRenderer} = require("electron");

contextBridge.exposeInMainWorld('electronAPI', {
    addServer: (server: ServerModel): Promise<void> => ipcRenderer.invoke('add-server', server),
    removeServer: (server: ServerModel):Promise<void> => ipcRenderer.invoke('remove-server', server),
    getConfig: (): Promise<ConfigModel> => ipcRenderer.invoke('get-config'),
})
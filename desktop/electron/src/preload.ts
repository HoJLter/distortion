import {ConfigModel, CreateServerRequest, ServerModel} from "./models/models";

const {contextBridge, ipcRenderer} = require("electron");

contextBridge.exposeInMainWorld('electronAPI', {
    addServer: (server: ServerModel): Promise<boolean> => ipcRenderer.invoke('add-server', server),
    removeServer: (server: ServerModel):Promise<void> => ipcRenderer.invoke('remove-server', server),
    getConfig: (): Promise<ConfigModel> => ipcRenderer.invoke('get-config'),

    hideWin: (): Promise<ConfigModel> => ipcRenderer.invoke('hide-win'),
    minmaxWin: (): Promise<void> => ipcRenderer.invoke('min-max-win'),
    closeWin: (): Promise<ConfigModel> => ipcRenderer.invoke('close-win'),

    createServer: (request: CreateServerRequest): Promise<void> => ipcRenderer.invoke('create-server', request),
})
import {ipcMain} from 'electron'
import {configAddServer, configRemoveServer, loadConfig} from "./storage/storage";
import {ServerModel} from "./models/models";


ipcMain.handle('get-config', async () => {
    try {
        return await loadConfig()
    }
    catch (error) {
        console.error(error);
    }
})

ipcMain.handle('add-server', async (event, server: ServerModel) => {
    try {
        return await configAddServer(server)
    }
    catch (error) {
        console.error(error);
    }
})

ipcMain.handle('remove-server', async (event, server: ServerModel) => {
    try {
        return await configRemoveServer(server)
    }
    catch (error) {
        console.error(error);
    }
})
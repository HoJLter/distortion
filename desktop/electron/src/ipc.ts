import {ipcMain} from 'electron'
import {configAddServer, configRemoveServer, loadConfig} from "./storage/storage";
import {ServerModel} from "./models/models";


ipcMain.handle('get-config', async () => {
    try {
        let config = await loadConfig();
        console.log("get config event handled", config);
        return config
    }
    catch (error) {
        console.error(error);
    }
})

ipcMain.handle('add-server', async (event, server: ServerModel) => {
    try {
        console.log("add server event handled")
        return await configAddServer(server)
    }
    catch (error) {
        console.error(error);
    }
})

ipcMain.handle('remove-server', async (event, server: ServerModel) => {
    try {
        console.log("remove server event handled")
        return await configRemoveServer(server)
    }
    catch (error) {
        console.error(error);
    }
})
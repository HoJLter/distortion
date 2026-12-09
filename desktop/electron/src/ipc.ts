import {ipcMain, app, BrowserWindow} from 'electron'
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


ipcMain.handle('min-max-win', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win == null) {
        return
    }
    if (win.isMaximized()){
        win.unmaximize()
    }
    else {
        win.maximize()
    }
})

ipcMain.handle('close-win', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win == null) {
        return
    }
    win.close()
})


ipcMain.handle('hide-win', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win == null) {
        return
    }
    if (win.isMinimizable()){
        win.minimize()
    }
})
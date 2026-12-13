import {ipcMain, app, BrowserWindow} from 'electron'
import {configAddServer, configRemoveServer, loadConfig} from "./storage/storage";
import {CreateServerRequest, ServerModel} from "./models/models";
import {pathToFileURL} from "node:url";
import {DeploymentService} from "./deployment/deploymentService";
import path from "node:path";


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


ipcMain.handle('create-server', async (event, request: CreateServerRequest) => {
    const frontend = pathToFileURL(
        path.join(process.resourcesPath, 'frontend', 'index.html')
    );

    const frame = event.senderFrame;

    if (!frame || frame !== event.sender.mainFrame) {
        throw new Error('Invalid sender');
    }

    const sender = new URL(frame.url);

    if (sender.protocol !== 'file:' || sender.pathname !== frontend.pathname) {
        throw new Error('Invalid sender');
    }

    const deploymentService = new DeploymentService();

    await deploymentService.deploy(request);
});
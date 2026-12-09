import path from 'node:path'
import {app, BrowserWindow, ipcMain} from 'electron'

app.setName('ordox')

function createWindow() {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        backgroundColor: '#020617',
        darkTheme: true,
        autoHideMenuBar: true,
        minHeight: 600,
        minWidth: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.ts'),
        }
    })

    win.loadURL("http://localhost:4200").then(() => {
        console.log("LOAD SUCCESSFULL");
    }).catch(error => {
        console.error(error);
    })
    win.webContents.openDevTools();
}

ipcMain.on('window:minimize', (event, arg) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.minimize()
});

app.whenReady().then(() => {
    createWindow()
    const config = require('./services/config.js');
})
import path from 'node:path'
import {app, BrowserWindow} from 'electron'

app.setName('ordox')

import './ipc'


function createWindow() {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        backgroundColor: '#020617',
        darkTheme: true,
        autoHideMenuBar: true,
        minHeight: 600,
        minWidth: 600,
        frame: false,
        icon: path.join(__dirname, 'assets/icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
        },
    })

    if (app.isPackaged) {
        win.loadFile(
            path.join(process.resourcesPath, 'frontend', 'index.html')
        );
    } else {
        win.loadURL('http://localhost:4200');
    }
    // win.webContents.openDevTools();
}


app.whenReady().then(() => {
    createWindow()
})
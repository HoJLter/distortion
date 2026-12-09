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
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
        },
    })

    win.loadURL("http://localhost:4200/server").then(() => {
        console.log("LOAD SUCCESSFULL");
    }).catch(error => {
        console.error(error);
    })
    // win.webContents.openDevTools();
}


app.whenReady().then(() => {
    createWindow()
})
import { app, BrowserWindow, protocol, net } from 'electron';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import './ipc';

app.setName('ordox');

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
        win.loadURL('ordox://app/');
    } else {
        win.loadURL('http://localhost:4200');
    }
    win.webContents.openDevTools();
}


protocol.registerSchemesAsPrivileged([
    {
        scheme: 'ordox',
        privileges: {
            standard: true,
            secure: true,
            supportFetchAPI: true,
            corsEnabled: true,
        },
    },
]);

function setupProtocol() {
    const frontendDir = path.join(process.resourcesPath, 'frontend');

    protocol.handle('ordox', (request) => {
        const url = new URL(request.url);

        if (url.host !== 'app') {
            return new Response('Forbidden', { status: 403 });
        }

        const pathname = url.pathname === '/'
            ? '/index.html'
            : decodeURIComponent(url.pathname);

        const filePath = path.resolve(frontendDir, '.' + pathname);
        const relative = path.relative(frontendDir, filePath);

        if (relative.startsWith('..') || path.isAbsolute(relative)) {
            return new Response('Forbidden', { status: 403 });
        }

        return net.fetch(pathToFileURL(filePath).toString());
    });
}


app.whenReady().then(() => {
    setupProtocol()
    createWindow()
})
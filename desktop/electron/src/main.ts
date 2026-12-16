import { app, BrowserWindow, protocol, net } from 'electron';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import './ipc';

app.setName('ordox');


async function createWindow() {

    const splash = new BrowserWindow({
        width: 320,
        height: 350,
        frame: false,
        resizable: false,
        center: true,
        backgroundColor: '#202127',
    });


    await splash.loadFile(
        path.join(app.getAppPath(), 'src/assets/splash.html')
    );
    const startTime = Date.now();
    splash.show();

    const win = new BrowserWindow({
        width: 800,
        height: 600,
        backgroundColor: '#020617',
        darkTheme: true,
        show: false,
        autoHideMenuBar: true,
        minHeight: 600,
        minWidth: 600,
        frame: false,
        icon: path.join(__dirname, 'src/assets/icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
        },
    })

    win.webContents.on('before-input-event', (event, input) => {
        const shortcut = process.platform === 'darwin'
            ? input.meta && input.alt && !input.control && !input.shift
            : input.control && input.shift && !input.meta && !input.alt;

        if (!shortcut || input.code !== 'KeyI' || input.type !== 'keyDown') return;
        event.preventDefault();
        if (!input.isAutoRepeat) win.webContents.toggleDevTools();
    });

    win.once('ready-to-show', () => {
        const elapsed = Date.now() - startTime;
        const delay = Math.max(0, 1500 - elapsed);

        setTimeout(() => {
            win.show();
            splash.close();
        }, delay);
    })

    if (app.isPackaged) {
        await win.loadURL('ordox://app/');
    } else {
        await win.loadURL('http://localhost:4200');
    }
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


app.whenReady().then(async () => {
    setupProtocol()
    await createWindow()
})

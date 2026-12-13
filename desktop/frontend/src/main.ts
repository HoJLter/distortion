import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import {isDevMode} from '@angular/core';
import { mockElectronAPI } from './mocks/electron-api.mock';

// если че можно расскомитить для включения версии электрон
// if (!window.electronAPI) {
//     window.electronAPI = mockElectronAPI;
// }

async function main() {
    // if (isDevMode()) {
    //     const { worker } = await import('./mocks/browser');
    //     await worker.start();
    // }

    await bootstrapApplication(App, appConfig);
}

main().catch(console.error);

import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';

async function main() {
    if (isDevMode() && !window.electronAPI && new URLSearchParams(location.search).has('electron')) {
        const { mockElectronAPI } = await import('./mocks/electron-api.mock');
        window.electronAPI = mockElectronAPI;
        // Hash-маршруты разрешаются относительно <base>. Сохраняем ?electron при навигации.
        document.querySelector('base')?.setAttribute('href', location.pathname + location.search);
    }

    // appConfig выбирает режим маршрутизации при загрузке модуля.
    const { appConfig } = await import('./app/app.config');
    await bootstrapApplication(App, appConfig);
}

main().catch(console.error);

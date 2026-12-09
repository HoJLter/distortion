import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import {isDevMode} from '@angular/core';

async function main() {
    if (isDevMode()) {
        const { worker } = await import('./mocks/browser');
        await worker.start();
    }

    await bootstrapApplication(App, appConfig);
}

main().catch(console.error);

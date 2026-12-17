import { mockElectronAPI } from './mocks/electron-api.mock';

window.electronAPI = mockElectronAPI;

import('./main').catch(console.error);

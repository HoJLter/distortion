import { mockElectronAPI } from './mocks/electron-api.mock';

window.electronAPI = mockElectronAPI;

import('./main.mock').catch(console.error);

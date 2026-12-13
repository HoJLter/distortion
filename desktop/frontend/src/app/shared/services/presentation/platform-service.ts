import { Service } from '@angular/core';

@Service()
export class PlatformService {
    readonly isElectron = !!window.electronAPI;
    readonly isBrowser = !this.isElectron;
}

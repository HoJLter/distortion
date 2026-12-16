import { Service } from '@angular/core';

@Service()
export class AppManager {
    close() {
        window.electronAPI.closeWin()
    }

    hide(){
        window.electronAPI.hideWin()
    }

    minmax(){
        window.electronAPI.minmaxWin()
    }
}

import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import { ServersManager } from '../managers/servers-manager';
import { PlatformService } from '../data-owners/platform-service';


export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService)
    const router = inject(Router);

    if (authService.isAuthenticated()) return true;

    if (inject(PlatformService).isElectron && authService.connectionFailed()) {
        return router.createUrlTree(['/connecting']);
    }
    return router.createUrlTree(['/auth/login']);
}

export const adminGuard: CanActivateFn = () => {
    return inject(AuthService).isAdmin() || inject(Router).createUrlTree(['/server']);
};

export const serverGuard: CanActivateFn = () => {
    let platform = inject(PlatformService)
    let serversManager = inject(ServersManager)
    let router = inject(Router)

    if (platform.isBrowser){
        return true
    }

    if (serversManager.knownServers().length === 0){
        return router.createUrlTree(['/welcome'])
    }

    if (!serversManager.currentServer()){
        return router.createUrlTree(['/unselected'])
    }

    return true
}

import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { inject } from '@angular/core';
import {map} from "rxjs";
import { PlatformService } from '../presentation/platform-service';
import { ServersManager } from '../presentation/servers-manager';


export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService)
    const router = inject(Router);

    return authService.isAuthenticated() ? true : router.createUrlTree(['/auth/login'])
}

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

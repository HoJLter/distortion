import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth-service';
import { inject } from '@angular/core';
import {map} from "rxjs";


export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService)
    const router = inject(Router);

    return authService.isAuthenticated() ? true : router.createUrlTree(['/auth/login'])
}

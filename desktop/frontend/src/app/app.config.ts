import {
    ApplicationConfig,
    inject,
    provideAppInitializer,
    provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {provideRouter, withHashLocation} from '@angular/router';
import { routes } from './app.routes';
import { AuthService } from './shared/services/auth/auth.service';
import {PlatformService} from './shared/services/presentation/platform-service';
import {provideHttpClient, withInterceptors} from '@angular/common/http';

export const appConfig: ApplicationConfig = {
    providers: [
        provideHttpClient(
            withInterceptors([
                (req, next) => {
                    return next(req.clone({
                        withCredentials: true
                    }))
                }
            ])
        ),
        provideBrowserGlobalErrorListeners(),
        provideRouter(
            routes,
            ...(window.electronAPI ? [withHashLocation()] : [])
        ),
        provideAppInitializer(() => {
            const platform = inject(PlatformService);
            const authService = inject(AuthService);

            if (platform.isBrowser) {
                return authService.restoreSession();
            }

            return;
        }),
    ],
};

import {
    ApplicationConfig,
    inject,
    provideAppInitializer,
    provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {provideRouter, withHashLocation} from '@angular/router';
import { routes } from './app.routes';
import { AuthService } from './shared/services/auth/auth.service';
import {provideHttpClient, withInterceptors} from '@angular/common/http';
import { ServersManager } from './shared/services/managers/servers-manager';
import { PlatformService } from './shared/services/data-owners/platform-service';

export const appConfig: ApplicationConfig = {
    providers: [
        provideHttpClient(
            withInterceptors([
                (req, next) => {
                    return next(
                        req.clone({
                            withCredentials: true,
                        }),
                    );
                },
            ]),
        ),
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes, ...(window.electronAPI ? [withHashLocation()] : [])),
        provideAppInitializer(() => {
            const platform = inject(PlatformService);

            if (platform.isBrowser) {
                return inject(AuthService).restoreSession();
            }

            return inject(ServersManager).updateServers();
        }),
    ],
};

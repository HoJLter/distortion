import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { adminGuard, authGuard, serverGuard } from './shared/services/auth/auth.guard';
import { PlatformService } from './shared/services/data-owners/platform-service';

const electronGuard = () => inject(PlatformService).isElectron;

export const routes: Routes = [
    {
        path: 'server',
        canActivate: [serverGuard, authGuard],
        loadComponent: () => import('./server-layout/server-layout').then((m) => m.ServerLayout),
    },
    {
        path: 'settings',
        canActivate: [serverGuard, authGuard, adminGuard],
        loadComponent: () =>
            import('./server-settings-layout/settings-layout').then((m) => m.SettingsLayout),
    },
    {
        path: 'welcome',
        canMatch: [electronGuard],
        loadComponent: () =>
            import('./states/welcome-message/welcome-message').then((m) => m.WelcomeMessage),
    },
    {
        path: 'unselected',
        canMatch: [electronGuard],
        loadComponent: () =>
            import('./states/server-unselected/server-unselected').then((m) => m.ServerUnselected),
    },
    {
        path: 'auth',
        canActivate: [serverGuard],
        loadComponent: () => import('./auth-layout/auth-layout').then((m) => m.AuthLayout),
        children: [
            {
                path: '',
                redirectTo: 'login',
                pathMatch: 'full',
            },
            {
                path: 'login',
                loadComponent: () =>
                    import('./auth-layout/login-form/login-form').then((m) => m.LoginForm),
            },
            {
                path: 'register',
                loadComponent: () =>
                    import('./auth-layout/register-form/register-form').then((m) => m.RegisterForm),
            },
        ],
    },
    {
        path: 'server-setup',
        canMatch: [electronGuard],
        loadComponent: () => import('./setup-layout/setup-layout').then((m) => m.SetupLayout),
        children: [
            {
                path: '',
                redirectTo: 'join',
                pathMatch: 'full',
            },
            {
                path: 'join',
                loadComponent: () =>
                    import('./setup-layout/join-server-form/join-server-form').then(
                        (m) => m.JoinServerForm,
                    ),
            },
            {
                path: 'create',
                loadComponent: () =>
                    import('./setup-layout/create-server-form/create-server-form').then(
                        (m) => m.CreateServerForm,
                    ),
            },
        ],
    },
    {
        path: 'connecting',
        canMatch: [electronGuard],
        canActivate: [serverGuard],
        loadComponent: () =>
            import('./shared/components/server-connecting/server-connecting').then(
                (m) => m.ServerConnecting,
            ),
    },
    {
        path: '**',
        redirectTo: 'server',
        pathMatch: 'full',
    },
];

import { Routes } from '@angular/router';
import { ServerLayout } from './server-layout/server-layout';
import { AuthLayout } from './auth-layout/auth-layout';
import { authGuard, serverGuard } from './shared/services/auth/auth.guard';
import {RegisterForm} from "./auth-layout/register-form/register-form";
import {LoginForm} from "./auth-layout/login-form/login-form";
import {SetupLayout} from './setup-layout/setup-layout';
import {CreateServerForm} from './setup-layout/create-server-form/create-server-form';
import {JoinServerForm} from './setup-layout/join-server-form/join-server-form';
import {inject} from '@angular/core';
import {ServerConnecting} from './shared/components/server-connecting/server-connecting';
import { WelcomeMessage } from './states/welcome-message/welcome-message';
import { ServerUnselected } from './states/server-unselected/server-unselected';
import { PlatformService } from './shared/services/data-owners/platform-service';
import { SettingsModal } from './server-settings-layout/settings-modal';

export const routes: Routes = [
    { path: 'server', component: ServerLayout, canActivate: [serverGuard, authGuard] },
    { path: 'settings', component: SettingsModal, canActivate: [serverGuard, authGuard] },
    {
        path: 'welcome',
        component: WelcomeMessage,
        canMatch: [() => inject(PlatformService).isElectron],
    },
    {
        path: 'unselected',
        component: ServerUnselected,
        canMatch: [() => inject(PlatformService).isElectron],
    },
    {
        path: 'auth',
        canActivate: [serverGuard],
        component: AuthLayout,
        children: [
            { path: '', redirectTo: 'login', pathMatch: 'full' },
            { path: 'login', component: LoginForm },
            { path: 'register', component: RegisterForm },
        ],
    },
    {
        path: 'server-setup',
        component: SetupLayout,
        canMatch: [() => inject(PlatformService).isElectron],
        children: [
            { path: '', redirectTo: 'join', pathMatch: 'full' },
            { path: 'join', component: JoinServerForm },
            { path: 'create', component: CreateServerForm },
        ],
    },
    {
        path: 'connecting',
        component: ServerConnecting,
        canMatch: [() => inject(PlatformService).isElectron],
    },
    { path: '**', redirectTo: 'server', pathMatch: 'full' },
];

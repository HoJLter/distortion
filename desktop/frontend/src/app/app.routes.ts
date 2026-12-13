import { Routes } from '@angular/router';
import { ServerLayout } from './server-layout/server-layout';
import { AuthLayout } from './auth-layout/auth-layout';
import { authGuard } from './shared/services/auth/auth.guard';
import {RegisterForm} from "./auth-layout/register-form/register-form";
import {LoginForm} from "./auth-layout/login-form/login-form";
import {SetupLayout} from './setup-layout/setup-layout';
import {CreateServerForm} from './setup-layout/create-server-form/create-server-form';
import {JoinServerForm} from './setup-layout/join-server-form/join-server-form';
import {ServerUnselected} from './server-layout/empty-states/server-unselected/server-unselected';
import {inject} from '@angular/core';
import {PlatformService} from './shared/services/presentation/platform-service';

export const routes: Routes = [
    { path: 'server', component: ServerLayout, canActivate: [authGuard] },
    {
        path: 'auth',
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
            { path: '', redirectTo: 'join-server', pathMatch: 'full' },
            { path: 'join', component: JoinServerForm },
            { path: 'create', component: CreateServerForm },
        ]
    },
    { path: '**', redirectTo: 'server', pathMatch: 'full' },
];

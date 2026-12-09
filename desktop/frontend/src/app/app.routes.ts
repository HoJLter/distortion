import { Routes } from '@angular/router';
import { ServerLayout } from './server-layout/server-layout';
import { AuthLayout } from './auth-layout/auth-layout';
import { authGuard } from './shared/services/auth/auth.guard';
import {RegisterForm} from "./auth-layout/register-form/register-form";
import {LoginForm} from "./auth-layout/login-form/login-form";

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
    { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
];

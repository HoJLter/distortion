import { Routes } from '@angular/router';
import { ServerLayout } from './server-layout/server-layout';
import { AuthLayout } from './auth-layout/auth-layout';
import { CreateServerForm } from './auth-layout/create-server-form/create-server-form';
import { JoinServerForm } from './auth-layout/join-server-form/join-server-form';
import { authGuard } from './shared/services/auth/auth.guard';
import { CreateChannelModal } from './shared/modal/settings-modal/channels-settings/create-channel-modal/create-channel-modal';
import { SettingsModal } from './shared/modal/settings-modal/settings-modal';

export const routes: Routes = [
    { path: '', component: SettingsModal },
    { path: 'server', component: ServerLayout, canActivate: [authGuard]},
    { path: 'auth', component: AuthLayout, children: [
        { path: '', redirectTo: 'join-server', pathMatch: 'full'},
        { path: 'join-server', component: JoinServerForm },
        { path: 'create-server', component:  CreateServerForm },]},
];

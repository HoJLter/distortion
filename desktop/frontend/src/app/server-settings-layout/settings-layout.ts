import { Component, inject, signal, WritableSignal } from '@angular/core';
import {UsersSettings} from "./users-settings/users-settings";
import {ChannelsSettings} from "./channels-settings/channels-settings";
import {UndefinedSettings} from "./undefined-settings/undefined-settings";
import { ServerSettings } from './server-settings/server-settings';
import { Router } from '@angular/router';

@Component({
    imports: [UsersSettings, ChannelsSettings, UndefinedSettings, ServerSettings],
    selector: 'settings-modal',
    styleUrl: './settings-layout.css',
    templateUrl: './settings-layout.html',
})
export class SettingsLayout {
    selectedTab: WritableSignal<string> = signal<string>('undefined');
    route = inject(Router);
    close() {
        this.route.navigateByUrl('/server').catch(err => console.error(err));
    }
}

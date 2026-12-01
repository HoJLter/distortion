import { Component, signal, WritableSignal } from '@angular/core';
import {UsersSettings} from "./users-settings/users-settings";
import {ChannelsSettings} from "./channels-settings/channels-settings";
import {UndefinedSettings} from "./undefined-settings/undefined-settings";

@Component({
    imports: [UsersSettings, ChannelsSettings, UndefinedSettings],
    selector: 'settings-modal',
    styleUrl: './settings-modal.css',
    templateUrl: './settings-modal.html',
})
export class SettingsModal {
    selectedTab: WritableSignal<string> = signal<string>('undefined');
}

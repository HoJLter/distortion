import { Component, inject, signal, WritableSignal } from '@angular/core';
import {UsersSettings} from "./users-settings/users-settings";
import {ChannelsSettings} from "./channels-settings/channels-settings";
import {UndefinedSettings} from "./undefined-settings/undefined-settings";
import {DialogRef} from "@angular/cdk/dialog";
import { ServerSettings } from './server-settings/server-settings';

@Component({
    imports: [UsersSettings, ChannelsSettings, UndefinedSettings, ServerSettings],
    selector: 'settings-modal',
    styleUrl: './settings-modal.css',
    templateUrl: './settings-modal.html',
})
export class SettingsModal {
    selectedTab: WritableSignal<string> = signal<string>('undefined');
    dialog = inject(DialogRef);
}

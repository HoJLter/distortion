import { Component, inject, Input } from '@angular/core';
import { CreateChannelModal } from '../../../shared/modal/settings-modal/channels-settings/create-channel-modal/create-channel-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
    imports: [],
    selector: 'server-description',
    styleUrl: './server-description.css',
    templateUrl: './server-description.html',
})
export class ServerDescription {
    @Input() serverName: string = 'Undefined server name';

    dialog = inject(MatDialog);
    onSettingsClick(): void {
        this.dialog.open(CreateChannelModal, {});
    }
}

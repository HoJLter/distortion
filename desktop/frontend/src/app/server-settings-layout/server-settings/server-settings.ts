import { Component, inject } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { RenameServerModal } from './rename-server-modal/rename-server-modal';

@Component({
    imports: [],
    selector: 'server-settings',
    styleUrl: './server-settings.css',
    templateUrl: './server-settings.html',
})
export class ServerSettings {
    dialog = inject(Dialog)
    protected readonly RenameServerModal = RenameServerModal;
}

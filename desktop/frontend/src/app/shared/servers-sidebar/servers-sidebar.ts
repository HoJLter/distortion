import {Component, computed, inject, Input} from '@angular/core';
import {ServerModel} from '../data/models/desktop-app.models';
import { ServerItem } from './server-item/server-item';
import {ServersManager} from '../services/presentation/servers-manager';
import {Dialog} from '@angular/cdk/dialog';
import {AddServerModal} from '../modal/add-server-modal/add-server-modal';


@Component({
    imports: [ServerItem],
    selector: 'servers-sidebar',
    styleUrl: './servers-sidebar.css',
    templateUrl: './servers-sidebar.html',
})
export class ServersSidebar {
    private dialog = inject(Dialog)
    private serversManager = inject(ServersManager);
    private readonly servers = this.serversManager.knownServers
    protected readonly AddServerModal = AddServerModal;
}

import {Component, inject} from '@angular/core';
import { ServerItem } from './server-item/server-item';
import { RouterLink } from '@angular/router';
import {ServersManager} from '../../services/managers/servers-manager';


@Component({
    imports: [ServerItem, RouterLink],
    selector: 'servers-sidebar',
    styleUrl: './servers-sidebar.css',
    templateUrl: './servers-sidebar.html',
})
export class ServersSidebar {
    private serversManager = inject(ServersManager);
    private readonly servers = this.serversManager.knownServers
}

import {Component, inject} from '@angular/core';
import {ServersManager} from '../../services/presentation/servers-manager';
import {AppManager} from '../../services/presentation/app-manager';

@Component({
    imports: [],
    selector: 'status-bar',
    styleUrl: './status-bar.css',
    templateUrl: './status-bar.html',
})
export class StatusBar {
    serversManager = inject(ServersManager);
    appManager = inject(AppManager);

    currentServer = this.serversManager.currentServer
}

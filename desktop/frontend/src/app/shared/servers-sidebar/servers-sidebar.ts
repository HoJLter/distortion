import { Component, Input } from '@angular/core';
import {ServerModel} from '../data/models/server.models';
import { ServerNavItem } from './server-nav-item/server-nav-item';


@Component({
    imports: [ServerNavItem],
    selector: 'servers-sidebar',
    styleUrl: './servers-sidebar.css',
    templateUrl: './servers-sidebar.html',
})
export class ServersSidebar {
    servers: ServerModel[] = [];
}

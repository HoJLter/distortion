import {Component, inject, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {ServersSidebar} from './shared/servers-sidebar/servers-sidebar';
import {ServersManager} from './shared/services/presentation/servers-manager';


@Component({
    imports: [RouterOutlet, ServersSidebar],
    selector: 'app-root',
    styleUrl: './app.css',
    templateUrl: './app.html',
})
export class App {
}

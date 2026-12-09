import {Component} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {StatusBar} from './shared/components/status-bar/status-bar';
import {ServersSidebar} from './shared/components/servers-sidebar/servers-sidebar';


@Component({
    imports: [RouterOutlet, ServersSidebar, StatusBar],
    selector: 'app-root',
    styleUrl: './app.css',
    templateUrl: './app.html',
})
export class App {
}

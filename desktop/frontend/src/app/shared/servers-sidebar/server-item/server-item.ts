import { Component, Input } from '@angular/core';
import {ServerModel} from '../../data/models/desktop-app.models';

@Component({
    imports: [],
    selector: 'server-item',
    styleUrl: './server-nav-item.css',
    templateUrl: './server-nav-item.html',
})
export class ServerNavItem {
	@Input({required: true}) server!: ServerModel
}


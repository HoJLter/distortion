import { Component, inject, Input, signal } from '@angular/core';
import { CreateChannelModal } from '../../../server-settings-layout/channels-settings/create-channel-modal/create-channel-modal';
import { MatDialog } from '@angular/material/dialog';
import {SettingsLayout} from "../../../server-settings-layout/settings-layout";
import {Dialog} from "@angular/cdk/dialog";
import { AuthService } from '../../../shared/services/auth/auth.service';
import { authGuard } from '../../../shared/services/auth/auth.guard';
import { Router } from '@angular/router';

@Component({
    imports: [],
    selector: 'server-description',
    styleUrl: './server-description.css',
    templateUrl: './server-description.html',
})
export class ServerDescription {
    @Input() serverName: string = 'Undefined server name';
    isSettingsVisible = signal<boolean>(false);
    authService = inject(AuthService);
    route = inject(Router);

    ngOnInit() {
        let user = this.authService.currentUser()
        let role: string = user ? user.role : "user";

        // if (role == "admin"){
        if (true) {
            this.isSettingsVisible.set(true)
        }
    }

    onSettingsClick(): void {
        console.log('settings clicked');
        this.route.navigateByUrl('/settings').catch(err => console.log(err));
    }
}

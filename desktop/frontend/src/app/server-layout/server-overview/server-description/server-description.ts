import { Component, inject, Input, signal } from '@angular/core';
import { CreateChannelModal } from '../../../shared/modal/settings-modal/channels-settings/create-channel-modal/create-channel-modal';
import { MatDialog } from '@angular/material/dialog';
import {SettingsModal} from "../../../shared/modal/settings-modal/settings-modal";
import {Dialog} from "@angular/cdk/dialog";
import { AuthService } from '../../../shared/services/auth/auth-service';
import { authGuard } from '../../../shared/services/auth/auth.guard';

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

    ngOnInit() {
        let user = this.authService.currentUser()
        let role: string = user ? user.role : "user";

        if (role == "admin"){
            this.isSettingsVisible.set(true)
        }
    }

    dialog = inject(Dialog);
    onSettingsClick(): void {
        this.dialog.open(SettingsModal, {});
    }
}

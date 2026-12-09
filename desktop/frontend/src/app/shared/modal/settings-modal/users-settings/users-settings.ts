import { Component, inject, signal } from '@angular/core';
import { ServerSettingsService } from '../../../services/server-settings-service';
import { MatDialog } from '@angular/material/dialog';
import { Dialog } from '@angular/cdk/dialog';
import { UserModel } from '../../../data/models/user.models';
import { AssuranceModal } from '../../assurance-modal/assurance-modal';

@Component({
    imports: [],
    selector: 'users-settings',
    styleUrl: './users-settings.css',
    templateUrl: './users-settings.html',
})
export class UsersSettings {
    settingsService = inject(ServerSettingsService);
    dialog = inject(Dialog);

    users = signal<UserModel[]>([]);

    constructor() {
        this.getUsers();
    }

    getUsers() {
        this.settingsService.getUsers().subscribe((result) => {
            console.log('getUsers called from settings', result);
            this.users.set(result);
        });
    }

    banUserReq(uid: string) {
        let ref = this.dialog.open(AssuranceModal, {
            data: {
                title: 'Ban user',
                description: 'Are you sure wanna ban this user?',
            },
        });

        ref.closed.subscribe((result) => {
            if (result) {
                this.settingsService.banUser(uid).subscribe((result) => {
                    console.log("User successfully banned", result);
                    this.getUsers();
                });
            }
        })
    }

    pardonUserReq(uid: string) {
        let ref = this.dialog.open(AssuranceModal, {
            data: {
                title: 'Pardon user',
                description: 'Are you sure wanna pardon this user?',
            },
        });
        ref.closed.subscribe((result) => {
            if (result) {
                this.settingsService.pardonUser(uid).subscribe((result) => {
                    console.log("User successfully unbanned", result);
                    this.getUsers();
                });
            }
        })
    }
}

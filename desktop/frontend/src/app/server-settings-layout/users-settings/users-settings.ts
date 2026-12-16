import { Component, inject, signal } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { AssuranceModal } from '../../shared/modal/assurance-modal/assurance-modal';
import { UsersService } from '../../shared/services/data-owners/users-service';
import { filter, switchMap } from 'rxjs';

@Component({
    imports: [],
    selector: 'users-settings',
    styleUrl: './users-settings.css',
    templateUrl: './users-settings.html',
})
export class UsersSettings {
    private readonly usersService = inject(UsersService);
    private readonly dialog = inject(Dialog);

    readonly users = this.usersService.users;

    banUserReq(uid: string) {
        const ref = this.dialog.open(AssuranceModal, {
            data: {
                title: 'Ban user',
                description: 'Are you sure you want to ban this user?',
            },
        });

        ref.closed
            .pipe(
                filter((result) => result === true),
                switchMap(() => this.usersService.banUser(uid)),
            )
            .subscribe({
                error: (err) => console.error(err),
            });
    }

    pardonUserReq(uid: string) {
        const ref = this.dialog.open(AssuranceModal, {
            data: {
                title: 'Unban user',
                description: 'Are you sure you want to unban this user?',
            },
        });

        ref.closed
            .pipe(
                filter((result) => result === true),
                switchMap(() => this.usersService.pardonUser(uid)),
            )
            .subscribe({
                error: (err) => console.error(err),
            });
    }
}

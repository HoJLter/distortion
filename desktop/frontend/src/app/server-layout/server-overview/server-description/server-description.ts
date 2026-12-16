import { Component, inject, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';

@Component({
    imports: [],
    selector: 'server-description',
    styleUrl: './server-description.css',
    templateUrl: './server-description.html',
})
export class ServerDescription {
    @Input() serverName: string = 'Undefined server name';
    readonly isSettingsVisible = inject(AuthService).isAdmin;
    private readonly router = inject(Router);

    onSettingsClick(): void {
        this.router.navigateByUrl('/settings').catch(err => console.log(err));
    }
}

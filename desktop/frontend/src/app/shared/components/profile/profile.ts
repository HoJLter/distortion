import { Component, inject, Input, signal } from '@angular/core';
import { ApiService } from '../../services/transport/api.service';
import { MatDialog } from '@angular/material/dialog';
import { Dialog } from '@angular/cdk/dialog';
import { ProfileModal } from '../../modal/profile-modal/profile-modal';
import { AuthService } from '../../services/auth/auth.service';
import { authGuard } from '../../services/auth/auth.guard';
import { ChatManager } from '../../services/presentation/chat-manager';

@Component({
    imports: [],
    selector: 'profile',
    styleUrl: './profile.css',
    templateUrl: './profile.html',
})
export class Profile {
    authService = inject(AuthService);
    dialog = inject(Dialog);
    username = signal<string>("undefined");

    ngOnInit() {
        let username = this.authService.currentUser()?.username;
        this.username.set(username? username : "undefined" );
    }

    protected readonly ProfileModal = ProfileModal;
}

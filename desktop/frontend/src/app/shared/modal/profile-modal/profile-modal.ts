import { Component, inject, signal, Signal } from '@angular/core';
import { AuthService } from '../../services/auth/auth-service';
import { Router } from '@angular/router';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
    imports: [],
    selector: 'profile-modal',
    styleUrl: './profile-modal.css',
    templateUrl: './profile-modal.html',
})
export class ProfileModal {
    username = signal<string>("")
    role = signal<string>("user")
    authService: AuthService = inject(AuthService);
    dialogRef = inject(DialogRef);
    router: Router = inject(Router);

    ngOnInit() {
        let user = this.authService.currentUser()
        this.username.set(user?.username ? user.username : 'undefined');
    }

    logout(){
        this.authService.logout().subscribe({
            next: (data) => {
                this.router.navigate(['/auth/login']);
                this.dialogRef.close();
            },
            error: () => alert('error while logout'),
        });
    }
}

import {Component, inject, OnInit} from '@angular/core';
import {AuthService} from '../../services/auth/auth.service';
import {Router} from '@angular/router';

@Component({
    imports: [],
    selector: 'server-connecting',
    styleUrl: './server-connecting.css',
    templateUrl: './server-connecting.html',
})
export class ServerConnecting {
    private authService = inject(AuthService);
    private router = inject(Router);

    ngOnInit() {
        this.authService.currentUser.set(null);

        this.authService.restoreSession().subscribe(authenticated => {
            if (authenticated) {
                this.router.navigate(['/server'], { replaceUrl: true });
            } else {
                this.router.navigate(['/auth/login'], { replaceUrl: true });
            }
        });
    }
}

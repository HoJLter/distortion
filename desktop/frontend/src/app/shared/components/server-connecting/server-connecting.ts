import { Component, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { ServersManager } from '../../services/managers/servers-manager';

@Component({
    selector: 'server-connecting',
    styleUrl: './server-connecting.css',
    templateUrl: './server-connecting.html',
})
export class ServerConnecting {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    readonly server = inject(ServersManager).currentServer;
    readonly failed = this.auth.connectionFailed;
    readonly attempt = signal(0);

    constructor() {
        effect((onCleanup) => {
            const server = this.server();
            const retry = this.attempt();
            if (!server) return;

            untracked(() => {
                // Browser startup has already checked this session.
                if (!window.electronAPI && !retry && this.failed()) return;
                this.auth.currentUser.set(null);
                const request = this.auth.restoreSession().subscribe(authenticated => {
                    if (server !== this.server() || this.failed()) return;
                    this.router.navigate([authenticated ? '/server' : '/auth/login'], { replaceUrl: true });
                });
                onCleanup(() => request.unsubscribe());
            });
        });
    }

    retry() {
        this.attempt.update(value => value + 1);
    }

    login() {
        this.failed.set(false);
        this.router.navigate(['/auth/login'], { replaceUrl: true });
    }
}

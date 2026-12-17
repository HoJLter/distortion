import { serverAddress } from './server-address';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../shared/services/auth/auth.service';
import { ServersManager } from '../../shared/services/managers/servers-manager';

@Component({
    imports: [ReactiveFormsModule],
    selector: 'join-server-form',
    styleUrl: './join-server-form.css',
    templateUrl: './join-server-form.html',
})
export class JoinServerForm {
    private serversManager = inject(ServersManager);
    private router = inject(Router);
    private authService = inject(AuthService);

    form = new FormGroup({
        domain: new FormControl('', { nonNullable: true }),
    });

    async onSubmit() {
        const domain = this.form.controls.domain;
        const address = serverAddress(domain.value);
        if (!address) {
            domain.setErrors({ address: true });
            domain.markAsTouched();
            return;
        }
        const server = { domain: address, port: 443 };

        if (!await this.serversManager.addServer(server)) {
            domain.setErrors({ duplicate: true });
            return;
        }

        this.authService.currentUser.set(null);
        this.serversManager.selectServer(server);
        await this.router.navigate(['/connecting'], { replaceUrl: true });
    }
}

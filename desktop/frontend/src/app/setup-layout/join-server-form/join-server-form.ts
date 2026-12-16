import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ServersManager } from '../../shared/services/managers/servers-manager';

@Component({
    imports: [ReactiveFormsModule],
    selector: 'join-server-form',
    styleUrl: './join-server-form.css',
    templateUrl: './join-server-form.html',
})
export class JoinServerForm {
    private serversManager = inject(ServersManager);

    form = new FormGroup({
        domain: new FormControl('', { nonNullable: true }),
    });

    async onSubmit() {
        const domain = this.form.controls.domain;
        const server = { domain: domain.value.trim(), port: 443 };

        if (!await this.serversManager.addServer(server)) {
            domain.setErrors({ duplicate: true });
        }
    }
}

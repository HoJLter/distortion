import {Component, inject} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {ServersManager} from '../../shared/services/managers/servers-manager';

@Component({
    imports: [ReactiveFormsModule],
    selector: 'create-server-form',
    styleUrl: './create-server-form.css',
    templateUrl: './create-server-form.html',
})
export class CreateServerForm {
    form = new FormGroup({
        host: new FormControl('', { nonNullable: true }),
        domain: new FormControl('', { nonNullable: true }),
        username: new FormControl('root', { nonNullable: true }),
        password: new FormControl('', { nonNullable: true }),
        port: new FormControl(22, { nonNullable: true }),
    });

    private serversManager = inject(ServersManager);

    async onSubmit() {
        const domain = this.form.controls.domain;
        const server = { domain: domain.value.trim(), port: 443 };
        if (this.serversManager.hasServer(server)) {
            domain.setErrors({ duplicate: true });
            return;
        }

        await window.electronAPI.createServer(this.form.getRawValue());

        if (!await this.serversManager.addServer(server)) {
            domain.setErrors({ duplicate: true });
        }
    }
}

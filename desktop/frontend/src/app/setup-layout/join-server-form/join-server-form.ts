import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ServersManager } from '../../shared/services/presentation/servers-manager';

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

    onSubmit() {
        this.serversManager.addServer({
            domain: this.form.controls.domain.value,
            port: 443,
        });
    }
}

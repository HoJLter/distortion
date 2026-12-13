import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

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

    async onSubmit() {
        await window.electronAPI.createServer(this.form.getRawValue());
    }
}

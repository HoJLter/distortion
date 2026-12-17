import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ServerSettingsService } from '../../../shared/services/data-owners/server-settings-service';

@Component({
    imports: [FormsModule, ReactiveFormsModule],
    selector: 'rename-channel-modal',
    styleUrl: './rename-server-modal.css',
    templateUrl: './rename-server-modal.html',
})
export class RenameServerModal {
    form: FormGroup = new FormGroup({
        server_name: new FormControl('', [Validators.required]),
    });

    settingsService: ServerSettingsService = inject(ServerSettingsService);
    dialogRef = inject(DialogRef);
    channelUID: string = inject<string>(DIALOG_DATA);

    onSubmit() {
        const name = this.form.controls['server_name'];
        name.setValue(name.value.trim());
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.settingsService.renameServer(this.form.controls['server_name'].value).subscribe((response) => {
            console.log('Server has been renamed', response);
            this.dialogRef.close(true);
        });
    }
}

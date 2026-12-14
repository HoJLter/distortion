import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServerSettingsService } from '../../../../services/server-settings-service';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { CreateChannelRequest, RenameChannelRequest } from '../../../../data/dto-models/channel.models';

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
        this.settingsService.renameServer(this.form.controls['server_name'].value).subscribe((response) => {
            console.log('Server has been renamed', response);
            this.dialogRef.close(true);
        });
    }
}

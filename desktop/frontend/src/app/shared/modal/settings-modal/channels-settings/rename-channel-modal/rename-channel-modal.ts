import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServerSettingsService } from '../../../../services/server-settings-service';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { CreateChannelRequest, RenameChannelRequest } from '../../../../data/dto-models/channel.models';

@Component({
    imports: [FormsModule, ReactiveFormsModule],
    selector: 'rename-channel-modal',
    styleUrl: './rename-channel-modal.css',
    templateUrl: './rename-channel-modal.html',
})
export class RenameChannelModal {
    form: FormGroup = new FormGroup({
        channel_name: new FormControl('', [Validators.required]),
    });

    settingsService: ServerSettingsService = inject(ServerSettingsService);
    dialogRef = inject(DialogRef);
    channelUID: string = inject<string>(DIALOG_DATA);

    onSubmit() {
        this.settingsService.renameChannel(this.channelUID, this.form.controls['channel_name'].value).subscribe((response) => {
            console.log('Channel has been renamed', response);
            this.dialogRef.close(true);
        });
    }
}

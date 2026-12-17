import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChannelsService } from '../../../shared/services/data-owners/channels-service';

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

    channelsService= inject(ChannelsService);
    dialogRef = inject(DialogRef);
    channelUID: string = inject<string>(DIALOG_DATA);

    onSubmit() {
        const name = this.form.controls['channel_name'];
        name.setValue(name.value.trim());
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.channelsService
            .renameChannel(this.channelUID, this.form.controls['channel_name'].value)
            .subscribe(() => {
                this.dialogRef.close();
            });
    }
}

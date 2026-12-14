import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {ServerSettingsService} from "../../../../services/server-settings-service";
import {MatDialogRef} from "@angular/material/dialog";
import {DialogRef} from "@angular/cdk/dialog";
import {CreateChannelRequest} from "../../../../data/dto-models/channel.models";

@Component({
    imports: [ReactiveFormsModule],
    selector: 'create-channel-modal',
    styleUrl: './create-channel-modal.css',
    templateUrl: './create-channel-modal.html',
})
export class CreateChannelModal {
    form: FormGroup = new FormGroup({
        channel_name: new FormControl('', [Validators.required]),
        channel_type: new FormControl('', [Validators.required]),
    });
    settingsService: ServerSettingsService = inject(ServerSettingsService);
    dialogRef = inject(DialogRef);

    onSubmit() {
        let request: CreateChannelRequest = {
            channel_name: this.form.controls['channel_name'].value,
            type: this.form.controls['channel_type'].value,
        }
        this.settingsService.createChannel(request).subscribe((response) => {
            console.log("Channel has been created", response);
            this.dialogRef.close(true);
        });
    }
}

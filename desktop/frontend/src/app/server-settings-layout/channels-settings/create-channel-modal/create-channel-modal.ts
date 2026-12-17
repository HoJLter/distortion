import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {DialogRef} from "@angular/cdk/dialog";
import {CreateChannelRequest} from "../../../shared/data/dto-models/channel.models";
import { ChannelsService } from '../../../shared/services/data-owners/channels-service';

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
    channelsService = inject(ChannelsService);
    dialogRef = inject(DialogRef);

    onSubmit() {
        const name = this.form.controls['channel_name'];
        name.setValue(name.value.trim());
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        let request: CreateChannelRequest = {
            channel_name: this.form.controls['channel_name'].value,
            type: this.form.controls['channel_type'].value,
        }
        this.channelsService.createChannel(request).subscribe((response) => {
            console.log("Channel has been created", response);
            this.dialogRef.close(true);
        });
    }
}

import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChannelsService } from '../../../shared/services/data-owners/channels-service';

@Component({
    imports: [FormsModule, ReactiveFormsModule],
    selector: 'delete-channel-assurance-modal',
    styleUrl: './delete-channel-assurance-modal.css',
    templateUrl: './delete-channel-assurance-modal.html',
})
export class DeleteChannelAssuranceModal {
    channelsService = inject(ChannelsService);
    dialogRef = inject(DialogRef);
    channelUID: string = inject<string>(DIALOG_DATA)

    onSubmit() {
        this.channelsService.deleteChannel(this.channelUID).subscribe((response) => {
            console.log('Channel has been deleted', response);
            this.dialogRef.close(true);
        });
    }
}

import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { ServerSettingsService } from '../../../../services/server-settings-service';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

@Component({
    imports: [FormsModule, ReactiveFormsModule],
    selector: 'delete-channel-assurance-modal',
    styleUrl: './delete-channel-assurance-modal.css',
    templateUrl: './delete-channel-assurance-modal.html',
})
export class DeleteChannelAssuranceModal {
    settingsService: ServerSettingsService = inject(ServerSettingsService);
    dialogRef = inject(DialogRef);
    channelUID: string = inject<string>(DIALOG_DATA)

    onSubmit() {
        this.settingsService.deleteChannel(this.channelUID).subscribe((response) => {
            console.log('Channel has been deleted', response);
            this.dialogRef.close(true);
        });
    }
}

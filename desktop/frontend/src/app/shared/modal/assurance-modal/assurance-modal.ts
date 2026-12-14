import { Component, inject } from '@angular/core';
import {FormsModule} from "@angular/forms";
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ServerSettingsService } from '../../services/server-settings-service';

export interface AssuranceModalParams {
    title:string;
    description:string;
}

@Component({
    imports: [FormsModule],
    selector: 'assurance-modal',
    styleUrl: './assurance-modal.css',
    templateUrl: './assurance-modal.html',
})
export class AssuranceModal {
    dialogRef = inject(DialogRef);
    data = inject<AssuranceModalParams>(DIALOG_DATA);
    title = this.data.title;
    description = this.data.description;
}

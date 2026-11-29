import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
    imports: [],
    selector: 'create-channel-modal',
    styleUrl: './create-channel-modal.css',
    templateUrl: './create-channel-modal.html',
})
export class CreateChannelModal {
    form: FormGroup = new FormGroup({
        channel_name: new FormControl('', [Validators.required]),
    })

    onSubmit() {
        console.log(this.form)
    }
}

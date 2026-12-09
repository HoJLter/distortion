import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';
import {DialogRef} from '@angular/cdk/dialog';

@Component({
    imports: [],
    selector: 'add-server-modal',
    styleUrl: './add-server-modal.css',
    templateUrl: './add-server-modal.html',
})
export class AddServerModal {
    router = inject(Router);
    modal = inject(DialogRef)

    private join(){
        this.router.navigate(['/server-setup/join'])
        this.modal.close()
    }

    private createServer(){
        this.router.navigate(['/server-setup/create'])
        this.modal.close()
    }
}

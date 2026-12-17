import { Component, inject, signal } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { FormsModule } from '@angular/forms';
import { ServerSettingsService } from '../../shared/services/data-owners/server-settings-service';
import { RenameServerModal } from './rename-server-modal/rename-server-modal';

@Component({
    imports: [FormsModule],
    selector: 'server-settings',
    styleUrl: './server-settings.css',
    templateUrl: './server-settings.html',
})
export class ServerSettings {
    dialog = inject(Dialog);
    protected readonly RenameServerModal = RenameServerModal;
    private settings = inject(ServerSettingsService);
    readonly state = signal<'loading' | 'failed' | 'ready' | 'saving' | 'saved' | 'error'>('loading');
    enabled = false;
    addresses = '';

    constructor() {
        this.load();
    }

    load() {
        this.state.set('loading');
        this.settings.getSettings().subscribe({
            next: data => {
                this.enabled = data.stun_enabled ?? false;
                this.addresses = (data.stun_urls ?? []).join('\n');
                this.state.set('ready');
            },
            error: () => this.state.set('failed'),
        });
    }

    saveStun() {
        const urls = this.addresses.split('\n').map(url => url.trim()).filter(Boolean);
        this.state.set('saving');
        this.settings.updateStun(this.enabled, urls).subscribe({
            next: () => this.state.set('saved'),
            error: () => this.state.set('error'),
        });
    }
}

import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../transport/api.service';

@Service()
export class ServerSettingsService {
    private dbService: ApiService = inject(ApiService);
    serverName = signal<string>('Server Name');

    renameServer(name: string): Observable<void> {
        return this.dbService.updateServerSettings({server_name: name }).pipe(
            tap(() => this.serverName.set(name))
        );
    }

    getSettings() {
        return this.dbService.getServerSettings();
    }

    updateStun(enabled: boolean, urls: string[]): Observable<void> {
        return this.dbService.updateServerSettings({
            stun_enabled: enabled,
            stun_urls: enabled ? urls : undefined,
        });
    }
}

import { inject, Service, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { ApiService } from '../transport/api.service';

@Service()
export class ServerSettingsService {
    private dbService: ApiService = inject(ApiService);
    serverName = signal<string>('Server Name');

    constructor() {
        this.loadServerName().subscribe();
    }

    renameServer(name: string): Observable<void> {
        return this.dbService.renameServer({server_name: name }).pipe(
            tap(() => this.serverName.set(name))
        );
    }

    loadServerName(): Observable<void> {
        return this.dbService.getServerSettings().pipe(
            tap((data) => this.serverName.set(data.server_name)),
            map(() => undefined),
        );
    }
}

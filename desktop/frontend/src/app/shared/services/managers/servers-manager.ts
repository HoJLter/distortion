import {computed, inject, Service, signal} from '@angular/core';
import { Router } from '@angular/router';
import {ServerModel} from '../../data/models/desktop-app.models';
import { PlatformService } from '../data-owners/platform-service';

@Service()
export class ServersManager {
    private readonly router = inject(Router);
    private platform = inject(PlatformService);

    readonly knownServers = signal<ServerModel[]>([])
    readonly currentServer = signal<ServerModel | null>(null)

    readonly httpOrigin = computed(() => {
        if (this.platform.isBrowser) {
            return window.location.origin;
        }

        const server = this.currentServer();

        if (!server) return null;

        return `https://${server.domain}:${server.port}`;
    });

    readonly wsOrigin = computed(() => {
        const origin = this.httpOrigin();

        if (!origin) return null;

        return origin.replace('http', 'ws');
    });

    selectServer(server: ServerModel){
        this.currentServer.set(server)
    }

    constructor() {
        if (this.platform.isElectron) {
            this.updateServers()
        }
        else {
            let server: ServerModel = {
                domain: window.location.hostname,
                port: Number(window.location.port)
            }

            this.currentServer.set(server)
        }
    }

    async updateServers(): Promise<void> {
        const config = await window.electronAPI.getConfig();
        this.knownServers.set(config.servers);
    }

    hasServer(server: ServerModel): boolean {
        return this.knownServers().some(existing =>
            existing.port === server.port &&
            existing.domain.trim().toLowerCase() === server.domain.trim().toLowerCase()
        );
    }

    async addServer(server: ServerModel): Promise<boolean> {
        const normalized = { ...server, domain: server.domain.trim().toLowerCase() };
        if (this.hasServer(normalized)) return false;

        const added = await window.electronAPI.addServer(normalized);
        if (added) {
            this.knownServers.update(servers => [...servers, normalized]);
        }
        return added;
    }

    async removeServer(target: ServerModel) {
        await window.electronAPI.removeServer(target);

        const matches = (server: ServerModel) =>
            server.domain.trim().toLowerCase() === target.domain.trim().toLowerCase() &&
            server.port === target.port;

        this.knownServers.update(servers =>
            servers.filter(server => !matches(server))
        );

        const current = this.currentServer();

        if (current && matches(current)) {
            this.currentServer.set(null);
            const destination = this.knownServers().length === 0 ? '/welcome' : '/unselected';
            await this.router.navigateByUrl(destination, { replaceUrl: true });
        }
    }
}

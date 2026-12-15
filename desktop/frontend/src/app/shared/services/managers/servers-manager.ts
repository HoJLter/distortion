import {computed, inject, Service, signal} from '@angular/core';
import {ServerModel} from '../../data/models/desktop-app.models';
import { PlatformService } from '../data-owners/platform-service';

@Service()
export class ServersManager {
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

    addServer(server: ServerModel){
        window.electronAPI.addServer(server).then(() => {
            this.knownServers.update(servers => [...servers, server])
        }).catch((err) => {
            console.error(err)
        })
    }

    async removeServer(target: ServerModel) {
        await window.electronAPI.removeServer(target);

        const matches = (server: ServerModel) =>
            server.domain === target.domain &&
            server.port === target.port;

        this.knownServers.update(servers =>
            servers.filter(server => !matches(server))
        );

        const current = this.currentServer();

        if (current && matches(current)) {
            this.currentServer.set(null);
        }
    }
}

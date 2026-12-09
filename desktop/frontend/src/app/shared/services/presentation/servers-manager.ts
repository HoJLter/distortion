import {Service, signal} from '@angular/core';
import {ServerModel} from '../../data/models/desktop-app.models';

@Service()
export class ServersManager {
    readonly knownServers = signal<ServerModel[]>([])
    readonly currentServer = signal<ServerModel | null>(null)
    
    selectServer(server: ServerModel){
        this.currentServer.set(server)
    }

    constructor() {
        this.updateServers()
    }

    updateServers(){
        window.electronAPI.getConfig().then((config) => {
            this.knownServers.set(config.servers)
        }).catch((err) => {
            console.error(err)
        })
    }

    addServer(server: ServerModel){
        window.electronAPI.addServer(server).then(() => {
            this.knownServers.update(servers => [...servers, server])
        }).catch((err) => {
            console.error(err)
        })
    }

    removeServer(target: ServerModel){
        window.electronAPI.removeServer(target).then(() => {
            this.knownServers.set(
                this.knownServers().filter((server) => server !== target)
            )
        }).catch((err) => {
            console.error(err)
        })
    }
}

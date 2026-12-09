import {Service, signal} from '@angular/core';
import {ServerModel} from '../../data/models/server.models';

@Service()
export class ServersManager {
    knownServers = signal<ServerModel[]>([])


}

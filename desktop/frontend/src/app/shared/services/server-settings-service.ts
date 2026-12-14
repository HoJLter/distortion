import { inject, Service, signal } from '@angular/core';
import { ApiService } from './transport/api-service';
import { map, Observable, tap } from 'rxjs';
import { ChannelModel } from '../data/models/channel.models';
import {
    CreateChannelRequest,
    CreateChannelResponse,
    GetChannelResponse,
    RenameChannelRequest,
} from '../data/dto-models/channel.models';
import { mapChannel, mapUser } from '../data/mappers';
import { UserModel } from '../data/models/user.models';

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

    banUser(uid: string): Observable<void> {
        return this.dbService.banUser(uid);
    }

    pardonUser(uid: string): Observable<void> {
        return this.dbService.pardonUser(uid);
    }

    getUsers(): Observable<UserModel[]> {
        return this.dbService.getUsers().pipe(map((users) => users.map(mapUser)));
    }

    getChannels(): Observable<ChannelModel[]> {
        return this.dbService
            .getChannels()
            .pipe(map((channels: GetChannelResponse[]) => channels.map(mapChannel)));
    }

    deleteChannel(uid: string): Observable<void> {
        return this.dbService.deleteChannel(uid);
    }

    createChannel(request: CreateChannelRequest): Observable<CreateChannelResponse> {
        return this.dbService.createChannel(request);
    }

    renameChannel(channelUID: string, newName: string): Observable<void> {
        let request: RenameChannelRequest = {
            channel_name: newName,
        };
        return this.dbService.renameChannel(channelUID, request);
    }
}

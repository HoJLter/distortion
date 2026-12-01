import { inject, Service } from '@angular/core';
import { DbApiService } from './transport/db-api-service';
import { map, Observable } from 'rxjs';
import { ChannelModel } from '../data/models/channel.models';
import {
    CreateChannelRequest,
    CreateChannelResponse,
    GetChannelResponse,
    RenameChannelRequest,
} from '../data/dto-models/channel.models';
import { mapChannel } from '../data/mappers';

@Service()
export class SettingsService {
    dbService: DbApiService = inject(DbApiService);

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

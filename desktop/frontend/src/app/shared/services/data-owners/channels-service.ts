import { inject, Service, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ChannelModel } from '../../data/models/channel.models';
import { filter, map, Observable, tap } from 'rxjs';
import { ApiService } from '../transport/api.service';
import { mapChannel } from '../../data/mappers';
import { WebsocketService } from '../transport/websocket-service';
import { CreateChannelRequest, CreateChannelResponse } from '../../data/dto-models/channel.models';

@Service()
export class ChannelsService {
    channels = signal<ChannelModel[]>([]);
    dbApi = inject(ApiService);

    updateChannels(): Observable<ChannelModel[]> {
        return this.dbApi.getChannels().pipe(
            map((channels) => (channels ?? []).map(mapChannel)),
            tap((channels) => this.channels.set(channels)),
        );
    }

    renameChannel(uid: string, newName: string): Observable<void> {
        return this.dbApi
            .renameChannel(uid, {
                channel_name: newName,
            })
            .pipe(
                tap(() => {
                    this.channels.update((channels) =>
                        channels.map((channel) =>
                            channel.uid === uid ? { ...channel, name: newName } : channel,
                        ),
                    );
                }),
            );
    }

    createChannel(request: CreateChannelRequest): Observable<CreateChannelResponse> {
        return this.dbApi.createChannel(request).pipe(
            tap((response) => {
                const channel: ChannelModel = {
                    uid: response.channel_uid,
                    name: response.channel_name,
                    type: response.type,
                };

                this.channels.update((channels) => [...channels, channel]);
            }),
        );
    }

    deleteChannel(uid: string): Observable<void> {
        return this.dbApi.deleteChannel(uid).pipe(
            tap(() => {
                this.channels.update((channels) =>
                    channels.filter((channel) => channel.uid !== uid),
                );
            }),
        );
    }
}

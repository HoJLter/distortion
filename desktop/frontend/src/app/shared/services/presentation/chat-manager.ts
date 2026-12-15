import { computed, effect, inject, Service, signal } from '@angular/core';
import { MessageModel } from '../../data/models/message.models';
import { ApiService } from '../transport/api.service';
import { GetMessageResponse, PostMessageRequest } from '../../data/dto-models/message.models';
import { mapChannel, mapMessage } from '../../data/mappers';
import { filter, finalize, map, Observable, tap } from 'rxjs';
import { MembersService } from './members-service';
import { WebsocketService, WSMessageType } from '../transport/websocket-service';
import { HttpClient } from '@angular/common/http';
import { ChannelModel } from '../../data/models/channel.models';
import { AuthService } from '../auth/auth.service';
import { VoiceService } from './voice.service';


@Service()
export class ChatManager {
    messages = signal<MessageModel[]>([]);
    isLoading = signal<boolean>(false);

    selectedTextChannel = signal<ChannelModel | undefined>(undefined);
    selectedVoiceChannel = signal<ChannelModel | undefined>(undefined);
    channels = signal<ChannelModel[]>([]);

    authService: AuthService = inject(AuthService);
    websocketService = inject(WebsocketService);
    dbApi: ApiService = inject(ApiService);
    voiceService = inject(VoiceService);

    updateChannels() {
        console.log('update channels called');
        this.dbApi
            .getChannels()
            .pipe(
                map((channels) => channels.map(mapChannel)),
                map((channels) => channels.map(channel => channel)),
            )
            .subscribe((channels) => {
                console.log(channels);
                this.channels.set(channels);
            });
    }

    selectTextChannel(channel: ChannelModel) {
        this.selectedTextChannel.update(ch => {
            if (ch != null)
                ch.isActive = false;
            return ch;
        });
        this.messages.set([]);
        this.selectedTextChannel.set(channel);
        channel.isActive = true;
        this.loadMessages(channel.uid, 0, 50);

        this.websocketService.changeChannel(channel.uid);

        this.websocketService
            .observe()
            .pipe(
                tap((msg) => console.log('INITIAL', msg)),
                filter((wsMsg) => wsMsg.type === WSMessageType.broadcastMessage),
                tap((msg) => console.log('AFTER FILTER', msg)),
                map((wsMsg) => wsMsg.payload as GetMessageResponse),
                tap((msg) => console.log('AFTER CONVERSION', msg)),
                map((getMsgDTO) => mapMessage(getMsgDTO)),
                tap((msg) => console.log('AFTER MAPPING', msg)),
            )
            .subscribe((message) => {
                this.messages.update((msgs) => [...msgs, message]);
                console.log('Message acquired');
            });
    }
    selectVoiceChannel(channel: ChannelModel) {
        this.voiceService.disconnect();
        this.selectedVoiceChannel.update(channel => {
            if (channel != null)
                channel.isActive = false;
            return channel;
        })

        this.voiceService.connect(channel.uid).then((status) => {
            if (status) {
                channel.isActive = true;
                this.selectedVoiceChannel.set(channel);
            }
        });
    }

    loadMessages(channelUID: string, offset: number, limit: number) {
        if (this.isLoading()) {
            return;
        }
        this.isLoading.set(true);

        this.dbApi
            .getMessages(channelUID, offset, limit)
            .pipe(
                map((dto) => dto.map(mapMessage)),
                finalize(() => this.isLoading.set(false)),
            )
            .subscribe((newMessages: MessageModel[]) => {
                this.messages.update((currentMessages) => [...newMessages, ...currentMessages]);
            });
    }

    // необходимо вебсокетом ловить и это получение сообщения
    sendMessage(message: string): void {
        let currentUser = this.authService.currentUser();
        let userUid = currentUser?.uid ? currentUser.uid : 'undefined';

        const channel = this.selectedTextChannel();
        if (!channel) {
            return;
        }

        let dtoMessage: PostMessageRequest = {
            channel_uid: channel.uid,
            user_uid: userUid,
            content: message,
        };
        console.log(dtoMessage);

        this.websocketService.sendMessage(dtoMessage);
    }
}

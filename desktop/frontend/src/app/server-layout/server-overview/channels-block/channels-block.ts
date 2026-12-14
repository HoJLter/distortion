import { Component, inject } from '@angular/core';
import { ChatManager } from '../../../shared/services/presentation/chat-manager';
import { ChatChannel } from './chat-channel/chat-channel';
import {VoiceService} from '../../../shared/services/presentation/voice-service';

@Component({
    imports: [ChatChannel],
    selector: 'channels-block',
    styleUrl: './channels-block.css',
    templateUrl: './channels-block.html',
})
export class ChannelsBlock {
    chatManager = inject(ChatManager);

    constructor() {
        this.chatManager.updateChannels()
    }

}

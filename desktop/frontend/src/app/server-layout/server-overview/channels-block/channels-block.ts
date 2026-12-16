import { Component, inject } from '@angular/core';
import { ChatManager } from '../../../shared/services/managers/chat-manager';
import { ChatChannel } from './chat-channel/chat-channel';
import {VoiceManager} from '../../../shared/services/managers/voice-manager';
import { ChannelsService } from '../../../shared/services/data-owners/channels-service';

@Component({
    imports: [ChatChannel],
    selector: 'channels-block',
    styleUrl: './channels-block.css',
    templateUrl: './channels-block.html',
})
export class ChannelsBlock {
    channelsService = inject(ChannelsService);
}

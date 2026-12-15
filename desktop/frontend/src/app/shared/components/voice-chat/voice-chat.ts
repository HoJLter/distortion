import { Component, inject, signal } from '@angular/core';
import { ChatManager } from '../../services/presentation/chat-manager';

@Component({
    imports: [],
    selector: 'voice-chat',
    styleUrl: './voice-chat.css',
    templateUrl: './voice-chat.html',
})
export class VoiceChat {
    chatManager = inject(ChatManager);

    leave() {
        this.chatManager.leaveVoiceChannel()
    }
}

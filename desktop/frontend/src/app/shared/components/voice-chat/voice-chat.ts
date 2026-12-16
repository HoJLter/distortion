import { Component, inject } from '@angular/core';
import { ChatManager } from '../../services/managers/chat-manager';
import { VoiceManager } from '../../services/managers/voice-manager';

@Component({
    imports: [],
    selector: 'voice-chat',
    styleUrl: './voice-chat.css',
    templateUrl: './voice-chat.html',
})
export class VoiceChat {
    chatManager = inject(ChatManager);
    voiceManager = inject(VoiceManager);

    leave() {
        this.chatManager.leaveVoiceChannel()
    }
    getState() {
        switch (this.voiceManager.connectionStatus()) {
            case "connecting":
                return '🟡';
            case "failed":
            case "closed":
                return '🔴';
            case "connected":
                return '🟢';
            default:
                return '⚪';
        }

    }
}

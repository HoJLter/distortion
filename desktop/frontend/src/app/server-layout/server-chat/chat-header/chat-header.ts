import { Component, computed, inject, Input, signal } from '@angular/core';
import { ChatManager } from '../../../shared/services/managers/chat-manager';

@Component({
    imports: [],
    selector: 'chat-header',
    styleUrl: './chat-header.css',
    templateUrl: './chat-header.html',
})
export class ChatHeader {
    chatManager = inject(ChatManager);
    header = computed((): string => {
        const channel = this.chatManager.selectedTextChannel()

        if (!channel) {
            return "Create a channel";
        }

        return channel.name;
    })
}

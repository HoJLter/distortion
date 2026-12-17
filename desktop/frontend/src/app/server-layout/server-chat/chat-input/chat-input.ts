import { Component, computed, EventEmitter, inject, Output } from '@angular/core';
import { ChatManager } from '../../../shared/services/managers/chat-manager';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
    imports: [ReactiveFormsModule],
    selector: 'chat-input',
    styleUrl: './chat-input.css',
    templateUrl: './chat-input.html',
})
export class ChatInput {
    chatManager: ChatManager = inject(ChatManager);
    chatInput = new FormControl('', { nonNullable: true });
    selectedChannel = computed((): string => {
        const channel = this.chatManager.selectedTextChannel();
        if (!channel) {
            return "choose-the-channel";
        }
        return channel.name;
    })

    sendMessage() {
        if (!this.chatInput.value.trim()) return;
        this.chatManager.sendMessage(this.chatInput.value);
        this.chatInput.reset();
    }
}

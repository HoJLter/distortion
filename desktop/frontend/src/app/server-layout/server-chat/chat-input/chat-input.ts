import { Component, computed, EventEmitter, inject, Output } from '@angular/core';
import { ChatManager } from '../../../shared/services/presentation/chat-manager';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MembersService } from '../../../shared/services/presentation/members-service';
import {PostMessageRequest} from '../../../shared/data/dto-models/message.models';

@Component({
    imports: [ReactiveFormsModule],
    selector: 'chat-input',
    styleUrl: './chat-input.css',
    templateUrl: './chat-input.html',
})
export class ChatInput {
    chatManager: ChatManager = inject(ChatManager);
    chatInput: FormControl = new FormControl();
    selectedChannel = computed((): string => {
        const channel = this.chatManager.selectedTextChannel();
        if (!channel) {
            return "choose-the-channel";
        }
        return channel.name;
    })

    sendMessage() {
        this.chatManager.sendMessage(this.chatInput.value);
        this.chatInput.reset();
    }
}

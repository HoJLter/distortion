import { Component, effect, inject, signal, untracked } from '@angular/core';
import { ServerChat } from './server-chat/server-chat';
import { ServerOverview } from './server-overview/server-overview';
import { MembersSidebar } from './server-members/members-sidebar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChatManager } from '../shared/services/managers/chat-manager';
import { UsersService } from '../shared/services/data-owners/users-service';
import { ChannelsService } from '../shared/services/data-owners/channels-service';

@Component({
    imports: [ServerChat, ServerOverview, MembersSidebar],
    selector: 'server-layout',
    styleUrl: './server-layout.css',
    templateUrl: './server-layout.html',
})
export class ServerLayout {
    usersService = inject(UsersService);
    channelsService = inject(ChannelsService);

    chatManager = inject(ChatManager);
    channelsLoaded = signal(false);

    constructor() {
        this.usersService.updateUsers().pipe(takeUntilDestroyed()).subscribe();
        this.channelsService.updateChannels().pipe(takeUntilDestroyed()).subscribe(() => {
            this.channelsLoaded.set(true);
        });

        effect(() => {
            if (!this.channelsLoaded()) return;

            const channels = this.channelsService.channels();
            const selected = this.chatManager.selectedTextChannel();
            if (selected && channels.some(c => c.uid === selected.uid && c.type === 'text')) return;

            const first = channels.find(c => c.type === 'text');
            untracked(() => this.chatManager.selectTextChannel(first));
        });
    }

    channelsOpened = signal(false);
    membersOpened = signal(false);

    toggleChannels() {
        this.channelsOpened.update((v) => !v);
        this.membersOpened.set(false);
    }

    toggleMembers() {
        this.membersOpened.update((v) => !v);
        this.channelsOpened.set(false);
    }

    closePanels() {
        this.channelsOpened.set(false);
        this.membersOpened.set(false);
    }

    ngOnDestroy() {
        this.chatManager.selectTextChannel(undefined);
    }
}

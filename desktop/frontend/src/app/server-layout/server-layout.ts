import {Component, inject, signal} from '@angular/core';
import { ServerChat } from './server-chat/server-chat';
import { ServerOverview } from './server-overview/server-overview';
import { MembersSidebar } from './server-members/members-sidebar';
import {ServersManager} from '../shared/services/presentation/servers-manager';
import {ServerUnselected} from './empty-states/server-unselected/server-unselected';
import {WelcomeMessage} from './empty-states/welcome-message/welcome-message';
import {PlatformService} from '../shared/services/presentation/platform-service';

@Component({
    imports: [ServerChat, ServerOverview, MembersSidebar, ServerUnselected, WelcomeMessage],
    selector: 'server-layout',
    styleUrl: './server-layout.css',
    templateUrl: './server-layout.html',
})
export class ServerLayout {
    serversManager = inject(ServersManager);
    platform = inject(PlatformService)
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
}

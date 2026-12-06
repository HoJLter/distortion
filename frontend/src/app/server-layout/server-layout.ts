import { Component, signal } from '@angular/core';
import { ServersSidebar } from '../shared/servers-sidebar/servers-sidebar';
import { ServerChat } from './server-chat/server-chat';
import { ServerOverview } from './server-overview/server-overview';
import { MembersSidebar } from './server-members/members-sidebar';
import {ServerNavItemModel} from '../shared/data/models/server.models';

@Component({
    imports: [ServerChat, ServerOverview, MembersSidebar],
    selector: 'app-server-layout',
    styleUrl: './server-layout.css',
    templateUrl: './server-layout.html',
})
export class ServerLayout {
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

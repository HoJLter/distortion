import {Component, inject, signal} from '@angular/core';
import { ServerChat } from './server-chat/server-chat';
import { ServerOverview } from './server-overview/server-overview';
import { MembersSidebar } from './server-members/members-sidebar';
import {ServersManager} from '../shared/services/managers/servers-manager';
import { PlatformService } from '../shared/services/data-owners/platform-service';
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

    ngOnInit() {
        this.usersService.updateUsers().subscribe();
        this.channelsService.updateChannels().subscribe();
    }
}

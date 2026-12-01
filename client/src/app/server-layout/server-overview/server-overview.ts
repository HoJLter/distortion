import { Component, inject, Input } from '@angular/core';
import { ServerDescription } from './server-description/server-description';
import { ChannelsBlock } from './channels-block/channels-block';
import { Profile } from '../../shared/components/profile/profile';
import { CreateChannelModal } from '../../shared/modal/settings-modal/channels-settings/create-channel-modal/create-channel-modal';
import { MatDialog } from '@angular/material/dialog';



@Component({
    imports: [ServerDescription, Profile, ChannelsBlock],
    selector: 'server-overview',
    styleUrl: './server-overview.css',
    templateUrl: './server-overview.html',
})
export class ServerOverview {
    @Input() serverName: string = 'Server name';
    username: string = 'WASSUP';
}

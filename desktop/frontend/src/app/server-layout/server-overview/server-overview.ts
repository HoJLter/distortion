import { Component, inject, Input } from '@angular/core';
import { ServerDescription } from './server-description/server-description';
import { ChannelsBlock } from './channels-block/channels-block';
import { Profile } from '../../shared/components/profile/profile';
import { CreateChannelModal } from '../../shared/modal/settings-modal/channels-settings/create-channel-modal/create-channel-modal';
import { MatDialog } from '@angular/material/dialog';
import {VoiceChat} from '../../shared/components/voice-chat/voice-chat';
import { ServerSettingsService } from '../../shared/services/data-owners/server-settings-service';


@Component({
    imports: [ServerDescription, Profile, ChannelsBlock, VoiceChat],
    selector: 'server-overview',
    styleUrl: './server-overview.css',
    templateUrl: './server-overview.html',
})
export class ServerOverview {
    serverSettingsService = inject(ServerSettingsService);
}

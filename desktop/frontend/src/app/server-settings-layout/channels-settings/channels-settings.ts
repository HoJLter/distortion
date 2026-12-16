import { Component, inject, Signal, signal } from '@angular/core';
import { CreateChannelModal } from './create-channel-modal/create-channel-modal';
import { Dialog } from '@angular/cdk/dialog';
import { RenameChannelModal } from './rename-channel-modal/rename-channel-modal';
import { DeleteChannelAssuranceModal } from './delete-channel-assurance-modal/delete-channel-assurance-modal';
import { ChannelsService } from '../../shared/services/data-owners/channels-service';

@Component({
    imports: [],
    selector: 'channels-settings',
    styleUrl: './channels-settings.css',
    templateUrl: './channels-settings.html',
})
export class ChannelsSettings {
    private readonly channelsService = inject(ChannelsService);
    private readonly dialog = inject(Dialog);

    readonly channels = this.channelsService.channels;

    createChannelReq() {
        this.dialog.open(CreateChannelModal);
    }

    deleteChannelReq(channelUID: string) {
        this.dialog.open(DeleteChannelAssuranceModal, {
            data: channelUID,
        });
    }

    renameChannelReq(channelUID: string) {
        this.dialog.open(RenameChannelModal, {
            data: channelUID,
        });
    }
}

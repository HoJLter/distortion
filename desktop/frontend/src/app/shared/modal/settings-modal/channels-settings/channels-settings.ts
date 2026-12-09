import { Component, inject, Signal, signal } from '@angular/core';
import { ChatManager } from '../../../services/presentation/chat-manager';
import { ServerSettingsService } from '../../../services/server-settings-service';
import { ChannelModel } from '../../../data/models/channel.models';
import { CreateChannelModal } from './create-channel-modal/create-channel-modal';
import { Dialog } from '@angular/cdk/dialog';
import { RenameChannelModal } from './rename-channel-modal/rename-channel-modal';
import { DeleteChannelAssuranceModal } from './delete-channel-assurance-modal/delete-channel-assurance-modal';

@Component({
    imports: [],
    selector: 'channels-settings',
    styleUrl: './channels-settings.css',
    templateUrl: './channels-settings.html',
})
export class ChannelsSettings {
    settingsService: ServerSettingsService = inject(ServerSettingsService);

    readonly dialog: Dialog = inject(Dialog);

    readonly channels = signal<ChannelModel[]>([]);

    constructor() {
        this.getChannels();
    }

    getChannels(): void {
        this.settingsService.getChannels().subscribe((channelsResp) => {
            this.channels.set(channelsResp);
        });
    }

    createChannelReq() {
        let ref = this.dialog.open(CreateChannelModal);
        ref.closed.subscribe((result) => {
            if (result) {
                console.log('RESULT0');
                this.getChannels();
            }
        });
    }

    deleteChannelReq(channelUID: string) {
        let ref = this.dialog.open(DeleteChannelAssuranceModal, { data: channelUID });
        ref.closed.subscribe((result) => {
            if (result) {
                console.log('RESULT1');

                this.getChannels();
            }
        });
    }
    renameChannelReq(channelUID: string) {
        let ref = this.dialog.open(RenameChannelModal, { data: channelUID });

        ref.closed.subscribe((result) => {
            if (result) {
                console.log('RESULT2');
                this.getChannels();
            }
        });
    }

    protected readonly CreateChannelModal = CreateChannelModal;
    protected readonly RenameChannelModal = RenameChannelModal;
    protected readonly DeleteChannelAssuranceModal = DeleteChannelAssuranceModal;
}

import { MessageAuthorDTO } from './message.models';

export interface GetChannelResponse {
    channel_uid: string;
    channel_name: string;
    type: string;
    isActive: boolean;
}

export interface CreateChannelRequest {
    channel_name: string;
    type: string;
}

export interface CreateChannelResponse {
    channel_uid: string;
    channel_name: string;
    type: string;
}

export interface RenameChannelRequest {
    channel_name: string;
}

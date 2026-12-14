import { UserModel } from './user.models';

export interface ChannelModel {
    uid: string;
    name: string;
    type: string;
    isActive: boolean;
}

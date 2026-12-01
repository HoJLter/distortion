export interface UserModel {
    uid: string;
    username: string;
    isBanned: boolean;
}

export interface UserGroupModel {
    name: string;
    users: UserModel[];
}


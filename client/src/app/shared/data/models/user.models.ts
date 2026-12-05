export interface UserModel {
    uid: string;
    username: string;
    role: string;
    isBanned: boolean;
}

export interface UserGroupModel {
    name: string;
    users: UserModel[];
}


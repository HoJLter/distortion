
export interface GetUserResponse {
    user_uid: string;
    username: string;
    avatar_path: string;
    is_banned: boolean;
    role: string;
}

export interface CreateUserRequest {
    username: string;
    avatar_path: string;
}

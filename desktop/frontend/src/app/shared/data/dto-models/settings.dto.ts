export interface GetServerSettingsResponse {
    server_name: string;
    stun_enabled: boolean;
    stun_urls: string[];
}

export type UpdateServerSettingsRequest = Partial<GetServerSettingsResponse>;

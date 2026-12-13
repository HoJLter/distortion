
export interface ServerModel {
    domain: string
    port: number
}

export interface ConfigModel {
    theme: string;
    servers: ServerModel[]
}

export interface CreateServerRequest {
    host: string;
    port: number;
    username: string;
    password: string;
    domain: string;
}
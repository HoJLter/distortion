
export interface ServerModel {
    domain: string
    port: number
}

export interface ConfigModel {
    theme: string;
    servers: ServerModel[]
}
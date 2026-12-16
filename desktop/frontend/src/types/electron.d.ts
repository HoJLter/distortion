import type {ConfigModel, ServerModel} from '../app/shared/data/models/desktop-app.models';

declare global {
    interface Window {
        electronAPI: {
            addServer(server: ServerModel): Promise<boolean>;
            removeServer(server: ServerModel): Promise<void>;
            getConfig(): Promise<ConfigModel>;

            hideWin(): Promise<void>;
            minmaxWin(): Promise<void>;
            closeWin(): Promise<void>;
            createServer(rawValue: {
                domain: string;
                host: string;
                password: string;
                port: number;
                username: string
            }): any;
        };
    }
}

export {};

import type { ServerModel } from '../app/models/models';
import {ConfigModel} from '../app/shared/data/models/desktop-app.models';

declare global {
    interface Window {
        electronAPI: {
            addServer(server: ServerModel): Promise<void>;
            removeServer(server: ServerModel): Promise<void>;
            getConfig(): Promise<ConfigModel>;

            hideWin(): Promise<void>;
            minmaxWin(): Promise<void>;
            closeWin(): Promise<void>;
            async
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

import type { ServerModel } from '../app/models/models';
import {ConfigModel} from '../app/shared/data/models/desktop-app.models';

declare global {
    interface Window {
        electronAPI: {
            addServer(server: ServerModel): Promise<void>;
            removeServer(server: ServerModel): Promise<void>;
            getConfig(): Promise<ConfigModel>;
        };
    }
}

export {};

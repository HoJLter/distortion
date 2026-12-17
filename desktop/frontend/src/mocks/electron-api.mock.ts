import type { ConfigModel, ServerModel } from '../app/shared/data/models/desktop-app.models';

let config: ConfigModel = {
    theme: 'dark',
    servers: [
        {
            domain: "hojlter.space",
            port: 3000
        },
        {
            domain: "hojlter.spac",
            port: 3000
        }
    ]
};

export const mockElectronAPI = {
    async getConfig() {
        return structuredClone(config);
    },

    async addServer(server: ServerModel) {
        if (config.servers.some(s => s.domain === server.domain && s.port === server.port)) {
            return false;
        }
        config.servers.push(server);
        return true;
    },

    async removeServer(server: ServerModel) {
        config.servers = config.servers.filter(s => s.domain !== server.domain || s.port !== server.port);
    },

    async createServer(): Promise<void> {
        console.info('Electron preview: skipping server deployment');
    },

    async hideWin(): Promise<void> {
	    console.log("hiding window")
    },

    async minmaxWin(): Promise<void>{
        console.log("minmax win")
    },

    async closeWin(): Promise<void>{
        console.log("close win")
    }
};


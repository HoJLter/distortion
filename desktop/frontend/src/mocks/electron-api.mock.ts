import {ConfigModel, ServerModel} from '../app/shared/data/models/desktop-app.models';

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
        return config;
    },

    async addServer(server: ServerModel) {
        config.servers.push(server);
    },

    async removeServer(server: ServerModel) {
        config.servers = config.servers.filter(s => s.domain !== server.domain);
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


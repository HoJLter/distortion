import {ConfigModel, ServerModel} from "../models/models";

const { app } = require('electron');
const fs = require('fs/promises')

const userDir = app.getPath('userData')

const defaultConfig: ConfigModel = {
    theme: 'dark',
    servers: []
}

async function createConfig() {
    await fs.writeFile(`${userDir}/config.json`, JSON.stringify(defaultConfig, null, 4))
    return structuredClone(defaultConfig)
}

async function readConfig() {
    try {
        const result = await fs.readFile(`${userDir}/config.json`, 'utf8')
        console.log(userDir, result)
        let config: ConfigModel = JSON.parse(result)
        return config
    }
    catch (error) {
        if (error instanceof Error && 'code' in error) {
            if (error.code === 'ENOENT') {
                return await createConfig()
            }
        }
        throw error;
    }
}

async function saveConfig(config: ConfigModel) {
    await fs.writeFile(`${userDir}/config.json`, JSON.stringify(config, null, 4))
}

// Keep each read-modify-write together, including simultaneous IPC requests.
let pending = Promise.resolve();

function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = pending.then(operation);
    pending = result.then(() => undefined, () => undefined);
    return result;
}

function loadConfig() {
    return enqueue(readConfig);
}

function matches(a: ServerModel, b: ServerModel) {
    return a.port === b.port && a.domain.trim().toLowerCase() === b.domain.trim().toLowerCase();
}

function configAddServer(server: ServerModel) {
    return enqueue(async () => {
        const config = await readConfig();
        if (config.servers.some(existing => matches(existing, server))) {
            return false;
        }

        config.servers.push(server);
        await saveConfig(config);
        return true;
    });
}

function configRemoveServer(target: ServerModel) {
    return enqueue(async () => {
        const config = await readConfig();
        config.servers = config.servers.filter(server => !matches(server, target));
        await saveConfig(config);
    });
}

export { configAddServer, loadConfig, configRemoveServer }

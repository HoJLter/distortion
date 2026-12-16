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

async function loadConfig() {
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

async function configAddServer(server: ServerModel) {
    let config = await loadConfig()
    if (!config){
        return
    }

    config.servers.push(server)

    await saveConfig(config)
}

async function configRemoveServer(target: ServerModel) {
    let config = await loadConfig()
    if (!config){
        return
    }

    config.servers = config.servers.filter(
        server => server.domain !== target.domain ||
            server.port !== target.port
    );

    await saveConfig(config)
}

export { configAddServer, loadConfig, saveConfig, configRemoveServer }
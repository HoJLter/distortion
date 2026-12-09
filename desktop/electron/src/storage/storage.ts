const { app } = require('electron');
const fs = require('fs/promises')

const userDir = app.getPath('userData')

const defaultConfig = {
    theme: 'dark',
    servers: []
}

async function truncateConfig() {
    await fs.writeFile(`${userDir}/config.json`, JSON.stringify(defaultConfig, null, 4))
}

async function loadConfig() {
    const result = await fs.readFile(`${userDir}/config.json`, 'utf8')
    let config = JSON.parse(result)
    return config
}


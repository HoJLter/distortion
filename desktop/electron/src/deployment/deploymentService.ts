import { CreateServerRequest } from '../models/models';
import { NodeSSH } from 'node-ssh';
import { randomBytes, createHash } from 'node:crypto';
import { isIPv4 } from 'node:net';
import { app, dialog } from 'electron';
import path from 'node:path';

export class DeploymentService {
    private readonly ssh = new NodeSSH();

    private readonly localDir = path.join(process.resourcesPath, 'deploy');
    private readonly remoteDir = '/opt/ordox';

    async deploy(request: CreateServerRequest): Promise<void> {
        if (!isIPv4(request.host)) {
            throw new Error('Invalid IP address');
        }

        if (!Number.isInteger(request.port) ||
            request.port < 1 || request.port > 65535) {
            throw new Error('Invalid SSH port');
        }

        if (!/^[a-zA-Z0-9.-]+$/.test(request.domain)) {
            throw new Error('Invalid domain');
        }

        if (request.username !== 'root') {
            throw new Error('Root access required');
        }

        try {
            await this.connect(request);
            await this.installDocker();
            await this.uploadFiles();
            await this.createEnvironment(request);
            await this.startContainers();
        } finally {
            this.ssh.dispose();
        }
    }

    private async connect(request: CreateServerRequest): Promise<void> {
        console.log('Connecting to server');

        await this.ssh.connect({
            host: request.host,
            port: request.port,
            username: request.username,
            password: request.password,

            hostVerifier: (key: Buffer) => {
                const fingerprint = createHash('sha256')
                    .update(key)
                    .digest('base64')
                    .replace(/=+$/, '');

                return dialog.showMessageBoxSync({
                    title: 'SSH',
                    message: `Подключение к ${request.host}`,
                    detail: `Сверьте отпечаток ключа сервера:\nSHA256:${fingerprint}`,
                    buttons: ['Отмена', 'Подключиться'],
                    defaultId: 0,
                    cancelId: 0,
                }) === 1;
            },
        });
    }

    private async execute(command: string): Promise<void> {
        const result = await this.ssh.execCommand(command);

        if (result.code !== 0) {
            throw new Error(
                result.stderr || result.stdout || 'Command failed'
            );
        }
    }

    private async installDocker(): Promise<void> {
        console.log('Installing Docker');

        const result = await this.ssh.execCommand('docker compose version');

        if (result.code !== 0) {
            await this.execute('apt-get update');

            await this.execute(
                'DEBIAN_FRONTEND=noninteractive apt-get install -y docker.io docker-compose-v2'
            );
        }

        await this.execute('systemctl enable --now docker');
    }

    private async uploadFiles(): Promise<void> {
        console.log('Uploading files');

        await this.execute(`mkdir -m 700 ${this.remoteDir}`);

        await this.ssh.putFile(
            path.join(this.localDir, 'compose.yaml'),
            `${this.remoteDir}/compose.yaml`
        );

        for (const dir of ['nginx', 'caddy', 'migrations']) {
            const success = await this.ssh.putDirectory(
                path.join(this.localDir, dir),
                `${this.remoteDir}/${dir}`,
                { recursive: true }
            );

            if (!success) {
                throw new Error(`Failed to upload ${dir}`);
            }
        }
    }

    private async createEnvironment(
        request: CreateServerRequest
    ): Promise<void> {
        console.log('Creating .env');

        const env = `
APP_VERSION=v${ /* app.getVersion() */ ''}dev
GITHUB_OWNER=hojlter

MESSENGER_DOMAIN=${request.domain}

WEBRTC_EXTERNAL_IP=${request.host}
WEBRTC_UDP_PORT=50000

BACKEND_HOST=backend
BACKEND_PORT=8080

FRONTEND_HOST=nginx
FRONTEND_PORT=8080

REDIS_HOST=redis
REDIS_PORT=6379

DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USER=ordox
DATABASE_PASSWORD=${randomBytes(32).toString('hex')}
DATABASE_NAME=ordox

LOGGER_LEVEL=INFO
LOGGER_FORMAT="%Y-%M-%d"
LOGGER_ADD_SOURCE=false
LOGGER_JSON_FILE=logs.json
LOGGER_TYPE=text
`.trim();

        const result = await this.ssh.execCommand(
            `umask 077 && cat > ${this.remoteDir}/.env`,
            { stdin: env + '\n' }
        );

        if (result.code !== 0) {
            throw new Error('Failed to create .env');
        }
    }

    private async startContainers(): Promise<void> {
        console.log('Starting containers');

        await this.execute(
            `cd ${this.remoteDir} && docker compose up -d --pull always --no-build`
        );
    }
}
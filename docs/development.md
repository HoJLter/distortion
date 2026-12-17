# Руководство разработчика

## Фронтенд без Docker

Браузер и Electron используют один Angular-фронтенд. Для запуска нужны Node.js 24.15+ ветки 24 и npm 11.

Чтобы переключать интерфейс в браузере, добавьте в объект [mockElectronAPI](../desktop/frontend/src/mocks/electron-api.mock.ts) заглушку `async createServer() {},`. В [main.ts](../desktop/frontend/src/main.ts) удалите статический импорт `appConfig` и замените функцию `main` следующей.

```ts
async function main() {
    if (isDevMode() && location.search.includes('electron') && !window.electronAPI) {
        window.electronAPI = mockElectronAPI;
    }

    const { appConfig } = await import('./app/app.config');
    await bootstrapApplication(App, appConfig);
}
```

Запустите из корня проекта.

```bash
cd desktop/frontend
npm ci
npm start
```

- [localhost:4200](http://localhost:4200) — веб-версия.
- [localhost:4200/?electron](http://localhost:4200/?electron) — интерфейс Electron в браузере.

Для входа и чата нужен работающий бэкенд. Чтобы открыть настоящее окно Electron, оставьте Angular запущенным и выполните в другом терминале из корня проекта `cd desktop/electron && npm ci && npm run dev`.

## Вся система через Docker Compose

Нужны Linux x86-64, Git, Bash, OpenSSL, Docker и Compose v2. Откройте 80 и 443/TCP, 50000/UDP. Из корня проекта запустите `bash install.sh` и укажите домен или IP без протокола и порта. Скрипт скачает готовые образы. Для сборки локальных изменений после установки выполните `cd deploy && docker compose up -d --build`.

# Руководство разработчика

[README](../README.md) · [Архитектура фронтенда](frontend.md) · [Бэкенд и API](backend.md)

**Браузер и Electron используют один фронтенд на Angular** из [desktop/frontend](../desktop/frontend). В веб-версии сборку отдаёт Nginx, а настольное приложение включает её в установочный пакет. При разработке обе версии могут одновременно работать с одним Angular-сервером на `localhost:4200`.

Все команды ниже выполняются из корня репозитория. Для каждого блока открывайте новый терминал в корне.

## 1. Вся система через Docker Compose

Для запуска нужны Linux x86-64, Git, Bash, OpenSSL, Docker и Docker Compose v2. Направьте домен на сервер и откройте TCP-порты 80 и 443 для сайта и API, а также UDP-порт 50000 для голосовой связи. При подключении по IP нужен доверенный TLS-сертификат для этого адреса.

```bash
bash install.sh
docker compose -f deploy/compose.yaml ps -a
```

При первом запуске укажите домен или IP без протокола и порта. [install.sh](../install.sh) создаст `deploy/.env`, сгенерирует пароль PostgreSQL, скачает готовые образы и запустит сервисы. При повторном запуске скрипт использует существующий `.env`.

После успешного запуска контейнер `migrations` завершится с кодом 0. Откройте указанный адрес по HTTPS и зарегистрируйтесь. Первый пользователь получает права администратора.

**Для проверки локальных изменений** после настройки `deploy/.env` соберите backend и веб-клиент из текущей рабочей копии.

```bash
cd deploy
docker compose up -d --build --wait
```

Остановить систему с сохранением данных можно командой `docker compose down` из `deploy/`.

## 2. Только фронтенд в браузере

Для локальной разработки подойдут Node.js 24.15+ в ветке 24 и npm 11. Команда `npm ci` нужна при первой установке и после изменения файла зависимостей.

```bash
cd desktop/frontend
npm ci
npm start
```

Откройте [localhost:4200](http://localhost:4200). Angular автоматически подхватывает изменения исходников.

Для входа, загрузки каналов и переписки нужен работающий сервер Ordox. Адрес для запросов `/api` задан в [proxy.conf.json](../desktop/frontend/proxy.conf.json). По умолчанию это `https://localhost`. Если сервер запущен на другой машине, укажите его HTTPS-адрес в `target` и перезапустите `npm start`.

## 3. Тот же фронтенд в Electron

Оставьте Angular из предыдущего раздела запущенным. Во втором терминале выполните команды для настольной оболочки.

```bash
cd desktop/electron
npm ci
npm run dev
```

Electron откроет `http://localhost:4200` в своём окне. [Preload](../desktop/electron/src/preload.ts) предоставит объект `window.electronAPI`, по которому Angular включит панель серверов и управление окном. Править исходники или собирать установщик для этого не требуется.

В Electron адрес API определяется выбранным сервером. Добавьте его в интерфейсе приложения. Настройка `target` из браузерного режима здесь не используется.

## 4. Интерфейс Electron в обычной вкладке

Для проверки вёрстки без запуска Electron можно временно подключить [mockElectronAPI](../desktop/frontend/src/mocks/electron-api.mock.ts). В текущей ветке готового переключателя нет.

В [src/main.ts](../desktop/frontend/src/main.ts) удалите статический импорт `appConfig` и замените функцию `main` приведённым вариантом. Остальные импорты и вызов `main().catch(console.error)` оставьте.

```ts
async function main() {
    if (isDevMode() && !window.electronAPI &&
        new URLSearchParams(location.search).has('electron')) {
        window.electronAPI = {
            ...mockElectronAPI,
            async createServer() {
                throw new Error('Создание сервера в режиме просмотра недоступно');
            },
        };
    }

    const { appConfig } = await import('./app/app.config');
    await bootstrapApplication(App, appConfig);
}
```

Откройте [localhost:4200/?electron](http://localhost:4200/?electron) для настольного интерфейса или [localhost:4200](http://localhost:4200) для веб-версии. Подстановка выполняется до загрузки `appConfig`, поскольку в этот момент Angular выбирает режим маршрутизации.

Мок хранит список серверов в памяти вкладки. Он не запускает бэкенд и не управляет настоящим окном. После проверки отмените локальную правку `main.ts`.

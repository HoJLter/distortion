[Архитектура](README.md) · [Сервер](backend.md) · [Структура репозитория](folders.md)

# Клиентская часть

[Angular](../desktop/frontend) отвечает за интерфейс, состояние приложения и сетевые соединения. [Electron](../desktop/electron) добавляет управление окном и локальной конфигурацией. Обе версии используют одни и те же компоненты чата, авторизации и администрирования.

## Организация Angular

[Маршруты приложения](../desktop/frontend/src/app/app.routes.ts) определяют доступные разделы. Каждый раздел объединяет связанные экраны в общий контейнер — layout. Например, внутри основного экрана одновременно отображаются список каналов, переписка и список участников. Формы входа и регистрации используют другой контейнер.

Для доступа к основному экрану нужны выбранный сервер и действующая сессия. Раздел настроек дополнительно требует роли администратора. Выбор сервера и приветственный экран доступны в Electron.

## Состояние и зависимости

Сервисы из [shared/services](../desktop/frontend/src/app/shared/services) разделены по характеру ответственности. На схеме стрелка означает, что один компонент использует другой.

```mermaid
flowchart TD
    ui["Компоненты Angular"]
    owners["ChannelsService · UsersService · ServerSettingsService"]
    chat["ChatManager"]
    voice["VoiceManager"]
    http["ApiService"]
    ws["WebsocketService"]
    signaler["WebrtcSignalingService"]
    servers["ServersManager"]
    ui --> owners
    ui --> chat
    owners --> http
    chat --> http
    chat --> ws
    chat --> voice
    voice --> signaler
    http --> servers
    ws --> servers
    signaler --> servers
```

### Data owners

[Владельцы данных](../desktop/frontend/src/app/shared/services/data-owners) хранят общее состояние в Angular Signals. Список каналов принадлежит `ChannelsService`, список пользователей — `UsersService`, название сервера — `ServerSettingsService`. Компоненты основного экрана и настроек могут читать одно состояние. В этой же группе находится `PlatformService`, который определяет среду запуска.

Отдельный [AuthService](../desktop/frontend/src/app/shared/services/auth) хранит текущего пользователя и определяет его роль. При восстановлении сессии клиент запрашивает сведения о пользователе у выбранного сервера.

### Managers

[Менеджеры](../desktop/frontend/src/app/shared/services/managers) координируют операции, которые затрагивают несколько компонентов или соединений.

| Компонент | Ответственность |
| --- | --- |
| `ServersManager` | Список известных серверов, текущий сервер и базовые адреса для HTTP и WebSocket |
| `ChatManager` | Выбор текстового и голосового каналов, загрузка истории, подписка на сообщения, переход в голосовой канал |
| `VoiceManager` | Доступ к микрофону, подключение WebRTC, приём аудиопотоков и состояние соединения |
| `AppManager` | Управление окном настольного приложения через API Electron |

Выбранный голосовой канал и состояние WebRTC хранятся отдельно. Выбор канала отражает действие пользователя. Готовность соединения определяется состоянием WebRTC в `VoiceManager`.

### Transport

[Транспортные сервисы](../desktop/frontend/src/app/shared/services/transport) отвечают за обмен с backend. `ApiService` выполняет HTTP-запросы, `WebsocketService` обслуживает текстовый канал, `WebrtcSignalingService` передаёт сигнальные сообщения. Самим медиасоединением управляет `VoiceManager`.

При выборе текстового канала `ChatManager` завершает предыдущую подписку, очищает сообщения, запрашивает историю через `ApiService` и переключает WebSocket. История и новые события пополняют один список сообщений. Список доступных каналов при этом остаётся в `ChannelsService`.

## Граница между Angular и Electron

В браузере адрес API определяется адресом страницы. В установленном приложении интерфейс загружается локально по `ordox://app/`, поэтому сетевые адреса вычисляются из домена и порта выбранного сервера.

```mermaid
flowchart TD
    ui["Angular · процесс отображения"]
    bridge["preload · window.electronAPI"]
    main["Основной процесс Electron"]
    file[("config.json")]
    win["Окно приложения"]
    ui -->|"Локальные операции"| bridge
    bridge <-->|"IPC"| main
    main <-->|"Настройки"| file
    main --> win
    ui <-->|"HTTPS, WSS и WebRTC"| server["Сервер Ordox"]
```

[Preload](../desktop/electron/src/preload.ts) предоставляет Angular набор операций через `window.electronAPI`. Вызовы передаются между процессами по IPC и обрабатываются в [основном процессе](../desktop/electron/src/ipc.ts). Например, при добавлении сервера Electron сохраняет адрес в локальной конфигурации, а Angular обновляет список доступных серверов. Удаление адреса из этого списка затрагивает только локальную конфигурацию клиента.

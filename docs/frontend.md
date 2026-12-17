# Архитектура фронтенда Ordox

[Репозиторий](../README.md) · [Архитектура бэкенда и API](backend.md)

Интерфейс браузерной и настольной версий собран из одного [Angular-приложения](../desktop/frontend/src/app). Angular управляет навигацией, состоянием экранов и соединениями с сервером. [Electron](../desktop/electron/src) загружает локальную сборку интерфейса и предоставляет доступ к окну приложения и конфигурации на диске.

## Организация приложения

[Маршруты](../desktop/frontend/src/app/app.routes.ts) разделяют приложение на четыре основных раздела. Каждый контейнер объединяет компоненты одного экрана и определяет, когда загружать необходимые данные.

| Каталог | Маршрут | Назначение |
| --- | --- | --- |
| `setup-layout` | `/server-setup` | Настройка подключения в Electron |
| `auth-layout` | `/auth` | Вход и регистрация на выбранном сервере |
| `server-layout` | `/server` | Список каналов, переписка и участники |
| `server-settings-layout` | `/settings` | Управление сервером, пользователями и каналами |

Общие компоненты, модели и сервисы находятся в [shared](../desktop/frontend/src/app/shared). В `shared/data/dto-models` описаны форматы сетевого обмена, в `shared/data/models` — модели интерфейса. [Преобразования](../desktop/frontend/src/app/shared/data/mappers.ts) изолируют компоненты от имён полей API. Например, идентификатор канала `channel_uid` доступен в интерфейсе как `uid`.

## Где находятся сервисы

Общий каталог — [desktop/frontend/src/app/shared/services](../desktop/frontend/src/app/shared/services). Внутри него четыре папки. Названия папок ведут в соответствующие каталоги, а имена сервисов — в исходные файлы.

### [shared/services/data-owners/](../desktop/frontend/src/app/shared/services/data-owners) — Общее состояние

Эти сервисы хранят данные, которые читают несколько экранов. Например, список каналов на основном экране и в настройках поступает из одного источника.

- [ChannelsService](../desktop/frontend/src/app/shared/services/data-owners/channels-service.ts) — список текстовых и голосовых каналов.
- [UsersService](../desktop/frontend/src/app/shared/services/data-owners/users-service.ts) — список пользователей и статусы блокировки.
- [ServerSettingsService](../desktop/frontend/src/app/shared/services/data-owners/server-settings-service.ts) — отображаемое имя сервера.
- [PlatformService](../desktop/frontend/src/app/shared/services/data-owners/platform-service.ts) — среда запуска клиента (браузер или Electron).

### [shared/services/managers/](../desktop/frontend/src/app/shared/services/managers) — Управление действиями клиента

Здесь собраны операции, которые требуют согласованной работы нескольких компонентов. Например, при смене канала нужно отменить загрузку старой истории и переключить подписку на сообщения.

- [ServersManager](../desktop/frontend/src/app/shared/services/managers/servers-manager.ts) — выбор сервера, локальный список адресов и базовые URL для HTTP и WebSocket.
- [ChatManager](../desktop/frontend/src/app/shared/services/managers/chat-manager.ts) — выбор каналов, загрузка истории и обработка новых сообщений.
- [VoiceManager](../desktop/frontend/src/app/shared/services/managers/voice-manager.ts) — микрофон, подключение WebRTC и воспроизведение звука.
- [AppManager](../desktop/frontend/src/app/shared/services/managers/app-manager.ts) — управление окном Electron.

### [shared/services/transport/](../desktop/frontend/src/app/shared/services/transport) — Сетевой обмен

Сервисы этой папки формируют запросы и передают события между клиентом и сервером. Для переписки и согласования голосовой связи используются отдельные WebSocket-соединения.

- [ApiService](../desktop/frontend/src/app/shared/services/transport/api.service.ts) — HTTP-запросы к API сервера.
- [WebsocketService](../desktop/frontend/src/app/shared/services/transport/websocket-service.ts) — отправка и получение сообщений текстового канала.
- [WebrtcSignalingService](../desktop/frontend/src/app/shared/services/transport/webrtc-signaling-service.ts) — обмен параметрами голосового соединения.

### [shared/services/auth/](../desktop/frontend/src/app/shared/services/auth) — Аутентификация и доступ

В одной папке находятся сервис текущей сессии и функции, которые Angular Router вызывает перед переходом на защищённый экран.

- [AuthService](../desktop/frontend/src/app/shared/services/auth/auth.service.ts) — вход, регистрация, восстановление сессии и профиль текущего пользователя.
- [auth.guard.ts](../desktop/frontend/src/app/shared/services/auth/auth.guard.ts) — проверка выбранного сервера, авторизации и роли администратора.

## Как связаны сервисы

При выборе текстового канала [ServerLayout](../desktop/frontend/src/app/server-layout/server-layout.ts) читает список из `ChannelsService` и передаёт выбранный канал в `ChatManager`. Менеджер запрашивает историю через `ApiService` и подписывается на новые сообщения через `WebsocketService`. При отправке сообщения он получает сведения об авторе из `AuthService`.

На схеме показаны основные зависимости текстового чата. Рамки соответствуют папкам внутри `shared/services/`. Стрелка ведёт к сервису, который использует компонент или другой сервис.

```mermaid
flowchart TD
    layout["ServerLayout"]
    subgraph owners["data-owners/"]
        channels["ChannelsService"]
    end
    subgraph managers["managers/"]
        chat["ChatManager"]
    end
    subgraph auth["auth/"]
        session["AuthService"]
    end
    subgraph transport["transport/"]
        http["ApiService"]
        ws["WebsocketService"]
    end
    layout --> channels
    layout --> chat
    channels --> http
    chat --> session
    session --> http
    chat --> http
    chat --> ws
```

Сигналы Angular содержат текущее значение, которое читают компоненты. Потоки RxJS используются для HTTP-запросов и событий WebSocket. Например, экран подписывается на загрузку каналов, а после завершения запроса и боковая панель, и настройки читают список из сигнала `ChannelsService.channels`.

## Запуск, выбор сервера и авторизация

### [PlatformService](../desktop/frontend/src/app/shared/services/data-owners/platform-service.ts)

Определяет среду запуска по наличию `window.electronAPI`. Признаки `isBrowser` и `isElectron` используются при инициализации, выборе базового адреса API и проверке доступности маршрутов. От среды зависит порядок восстановления состояния.

| Этап | Браузер | Electron |
| --- | --- | --- |
| Запуск | Адрес сервера известен из URL страницы | Список серверов читается из локальной конфигурации |
| Выбор адреса | Используется адрес страницы с протоколом и портом | Пользователь выбирает сервер по домену или IP и порту |
| Проверка сессии | При [инициализации приложения](../desktop/frontend/src/app/app.config.ts) | После выбора сервера на экране [ServerConnecting](../desktop/frontend/src/app/shared/components/server-connecting/server-connecting.ts) |

### [ServersManager](../desktop/frontend/src/app/shared/services/managers/servers-manager.ts)

Хранит список известных серверов в `knownServers` и текущий выбор в `currentServer`. Из выбранного адреса вычисляются `httpOrigin` и `wsOrigin`. Все три транспортных сервиса используют эти значения при создании новых запросов и соединений.

В Electron список хранится между запусками в `config.json`. При добавлении адреса менеджер сравнивает имя хоста без учёта регистра и внешних пробелов, а также порт. После успешного сохранения через Electron обновляется список в памяти.

При удалении активного сервера менеджер сбрасывает выбор. Если список пуст, приложение открывает `/welcome`, иначе — `/unselected`. Сам сервер и его данные остаются на месте.

### [AuthService](../desktop/frontend/src/app/shared/services/auth/auth.service.ts)

Хранит пользователя текущей сессии в `currentUser`. Признаки `isAuthenticated` и `isAdmin` вычисляются из наличия профиля и его роли. Пользовательский профиль и список участников сервера имеют разные источники данных.

После входа или регистрации сервер устанавливает cookie. Сервис запрашивает профиль через `GET /api/auth/me`. Этот же запрос используется для восстановления сессии. При неудачном восстановлении сервис очищает профиль и возвращает `false`. Поэтому переход к форме входа возможен и при недоступности сервера.

[Ограничения маршрутов](../desktop/frontend/src/app/shared/services/auth/auth.guard.ts) проверяют наличие выбранного сервера, авторизацию и роль администратора. Сервер самостоятельно проверяет права на операции API.

### [AppManager](../desktop/frontend/src/app/shared/services/managers/app-manager.ts)

Обрабатывает команды управления окном — свернуть, развернуть, восстановить размер и закрыть. [Preload](../desktop/electron/src/preload.ts) публикует доступные операции в `window.electronAPI`, а [обработчики IPC](../desktop/electron/src/ipc.ts) выполняют их в основном процессе Electron. Этим же механизмом `ServersManager` пользуется для чтения и изменения списка серверов.

## Общее состояние сервера

[ServerLayout](../desktop/frontend/src/app/server-layout/server-layout.ts) при открытии запрашивает пользователей и каналы. Данные хранятся в сервисах, поэтому переход от основного экрана к администрированию не требует отдельной копии списка для формы настроек.

| Сервис | Состояние | Как обновляется |
| --- | --- | --- |
| [ChannelsService](../desktop/frontend/src/app/shared/services/data-owners/channels-service.ts) | `channels` — текстовые и голосовые каналы | Полная загрузка заменяет список. После создания добавляется объект из ответа сервера. Переименование и удаление меняют запись по UID. |
| [UsersService](../desktop/frontend/src/app/shared/services/data-owners/users-service.ts) | `users` — зарегистрированные пользователи | Загружает список и преобразует его в модели интерфейса. После блокировки или разблокировки меняет `isBanned` у соответствующего пользователя. |
| [ServerSettingsService](../desktop/frontend/src/app/shared/services/data-owners/server-settings-service.ts) | `serverName` — отображаемое имя сервера | При создании сервиса запрашивает настройки. После успешного переименования обновляет сигнал. Адрес подключения остаётся прежним. |

Изменения применяются локально после успешного ответа API. Это синхронизирует компоненты одного клиента. На других клиентах административные изменения становятся видны после повторной загрузки соответствующих данных. Текстовый WebSocket передаёт события переписки.

## Управление каналами

### [ChatManager](../desktop/frontend/src/app/shared/services/managers/chat-manager.ts)

Хранит два независимых выбора — `selectedTextChannel` и `selectedVoiceChannel`. Переключение переписки сохраняет голосовое подключение. За наличие канала в каталоге отвечает `ChannelsService`, за выбор первого доступного текстового канала после загрузки или удаления текущего — `ServerLayout`.

При смене текстового канала менеджер отменяет предыдущий запрос истории и подписку, очищает `messages` и сохраняет новый выбор. Если текстовых каналов нет, список остаётся пустым. Иначе запускаются два независимых потока данных.

```mermaid
sequenceDiagram
    participant C as ChatManager
    participant A as ApiService
    participant W as WebsocketService
    participant S as Backend
    C->>A: Запрос истории выбранного канала
    A->>S: GET с offset=0 и limit=50
    C->>W: Смена подписки
    W->>S: Открытие WebSocket канала
    S-->>A: Страница истории
    A-->>C: Добавление записей в начало списка
    C->>W: Отправка сообщения
    W->>S: postMessage
    S-->>W: broadcastMessage
    W-->>C: Добавление сообщения в конец списка
```

Флаг `isLoading` ограничивает одновременную загрузку страниц истории. При отправке менеджер получает идентификатор автора из `AuthService` и канал из текущего выбора. Собственные сообщения появляются в списке после события рассылки, по тому же пути, что и входящие.

### [VoiceManager](../desktop/frontend/src/app/shared/services/managers/voice-manager.ts)

Управляет одним WebRTC-соединением, потоком микрофона и подпиской на сигнальные сообщения. При выборе другой комнаты `ChatManager` завершает предыдущее подключение и передаёт менеджеру идентификатор нового канала.

1. Менеджер создаёт соединение WebRTC, открывает сигнальный WebSocket и запрашивает доступ к микрофону.
2. Добавляет аудиодорожки и формирует описание соединения (SDP). Перед отправкой дожидается сбора сетевых адресов (ICE).
3. Передаёт описание в `voiceJoin` и применяет ответ сервера. При изменении состава комнаты обрабатывает новые предложения сервера и отправляет ответы.
4. Для каждой входящей аудиодорожки создаёт отдельный источник воспроизведения. При выходе завершает подписку, останавливает микрофон и закрывает оба соединения.

Сигнал `connectionStatus` отражает состояние WebRTC. Выбранный голосовой канал может уже отображаться в интерфейсе, пока соединение находится в состоянии `connecting`. Для определения готовности аудиосоединения используется состояние `connected`.

## Транспортные сервисы

| Сервис | Интерфейс | Ответственность |
| --- | --- | --- |
| [ApiService](../desktop/frontend/src/app/shared/services/transport/api.service.ts) | Angular HttpClient | Формирует запросы авторизации, управления сервером и загрузки истории. Возвращает Observable с ответом API. Общий HTTP-перехватчик включает передачу cookie. |
| [WebsocketService](../desktop/frontend/src/app/shared/services/transport/websocket-service.ts) | `/api/ws/{channel_uid}` | Поддерживает подписку на один текстовый канал. При смене канала завершает старое соединение, создаёт новое и предоставляет поток событий для ChatManager. |
| [WebrtcSignalingService](../desktop/frontend/src/app/shared/services/transport/webrtc-signaling-service.ts) | `/api/voice/ws` | Открывает сигнальное соединение, сериализует исходящие сообщения и передаёт входящие события в VoiceManager. Аудио идёт отдельно через WebRTC. |

Форматы запросов, ответов и событий приведены в [описании API](backend.md).

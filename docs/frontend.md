# Архитектура фронтенда

[README](../README.md) · [Бэкенд и API](backend.md)

Браузер и Electron используют одно приложение на Angular. В браузере адрес API определяется адресом страницы, в Electron — выбранным сервером. В обоих случаях Angular сам устанавливает сетевые соединения.

## Структура клиента

- [desktop/frontend/src/app/](../desktop/frontend/src/app) — интерфейс Angular
  - `auth-layout/` — вход и регистрация
  - `setup-layout/` — добавление сервера в Electron
  - `server-layout/` — каналы, переписка и участники
  - `server-settings-layout/` — администрирование сервера
  - `shared/` — общие части приложения
    - `components/` и `modal/` — компоненты и диалоговые окна
    - `data/` — форматы API, модели интерфейса и преобразования между ними
    - `services/` — состояние приложения, управление подключениями и сетевой обмен
- [desktop/electron/src/](../desktop/electron/src) — настольная оболочка
  - `main.ts` — создание окна и загрузка интерфейса
  - `preload.ts` и `ipc.ts` — взаимодействие Angular с основным процессом Electron
  - `storage/` — сохранение списка серверов и темы в `config.json`

## Где находятся сервисы

Все пути ниже указаны относительно [desktop/frontend/src/app/shared/services/](../desktop/frontend/src/app/shared/services).

- [data-owners/](../desktop/frontend/src/app/shared/services/data-owners) — общее состояние, доступное нескольким экранам
  - `ChannelsService` — список текстовых и голосовых каналов
  - `UsersService` — пользователи и статусы блокировки
  - `ServerSettingsService` — отображаемое имя сервера
  - `PlatformService` — среда запуска, браузер или Electron
- [managers/](../desktop/frontend/src/app/shared/services/managers) — управление действиями клиента
  - `ServersManager` — выбор сервера и адреса HTTP и WebSocket
  - `ChatManager` — выбранные каналы, история и новые сообщения
  - `VoiceManager` — микрофон, соединение WebRTC и воспроизведение звука
  - `AppManager` — управление окном Electron
- [transport/](../desktop/frontend/src/app/shared/services/transport) — обмен с сервером
  - `ApiService` — HTTP-запросы
  - `WebsocketService` — отправка и получение сообщений чата
  - `WebrtcSignalingService` — согласование параметров голосового соединения
- [auth/](../desktop/frontend/src/app/shared/services/auth) — авторизация и доступ к экранам
  - `AuthService` — вход, регистрация, восстановление сессии и профиль
  - `auth.guard.ts` — проверка выбора сервера, сессии и роли перед переходом

## Как связаны сервисы

При открытии сервера `ServerLayout` запрашивает каналы у `ChannelsService` и выбирает первый доступный текстовый канал. `ChatManager` загружает историю через `ApiService` и подписывается на новые сообщения через `WebsocketService`. Оба источника пополняют один список сообщений.

Голосовое подключение независимо от выбранного чата. `VoiceManager` согласует соединение через `WebrtcSignalingService` и передаёт звук по WebRTC. Переключение текстового канала сохраняет голосовое соединение.

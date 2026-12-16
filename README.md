<p align="center">
  <img src="desktop/electron/src/assets/icon.png" width="120" alt="Ordox">
</p>

<h1 align="center">Ordox</h1>

<p align="center">
  Self-hosted мессенджер с текстовыми и голосовыми каналами.
</p>

---

Ordox — мессенджер с открытым исходным кодом, который можно развернуть на собственном сервере. Каждый сервер имеет независимую базу пользователей, каналы, настройки и историю сообщений.

Доступен через браузер и десктопное приложение.

![Ordox](docs/images/preview.png)

## Возможности

- Обмен сообщениями в реальном времени.
- Текстовые и голосовые каналы.
- Голосовая связь на основе WebRTC.
- Управление каналами и пользователями.
- Блокировка и разблокировка пользователей.
- Подключение к нескольким серверам.
- Веб-версия и десктопное приложение для Windows.
- Развёртывание сервера одной командой.

## Скриншоты

![Chat](docs/images/chat.png)
![Voice](docs/images/voice.png)
![Settings](docs/images/settings.png)

## Установка

### Требования

- Linux (x86-64)
- Docker и Docker Compose v2
- Git, Bash, OpenSSL
- Доменное имя
- Публичный IP-адрес

### Необходимые порты

| Порт | Протокол | Назначение |
|---|---|---|
| 80 | TCP | HTTP |
| 443 | TCP | HTTPS, WebSocket |
| 50000 | UDP | WebRTC |

### Запуск

Направьте доменное имя на IP-адрес сервера и выполните следующие команды.

```bash
git clone -b dev https://github.com/HoJLter/ordox.git
cd ordox
bash install.sh
```

Во время установки укажите доменное имя и публичный IP-адрес сервера.

```text
Server domain: chat.example.com
Public IP: 203.0.113.10
```

После завершения установки откройте указанный домен в браузере и зарегистрируйтесь.

> [!IMPORTANT]
> Первый зарегистрированный пользователь автоматически получает права администратора сервера.

## Обновление

Для обновления до последней версии с тегом выполните команду из корневой директории проекта.

```bash
bash update.sh
```

## Технологии

| Компонент | Технологии |
|---|---|
| Backend | Go, Chi, WebSocket |
| Frontend | Angular, TypeScript |
| Desktop | Electron |
| Voice | WebRTC, Pion |
| Database | PostgreSQL |
| Sessions | Redis |
| Reverse proxy | Caddy |
| Web server | Nginx |
| Deployment | Docker Compose |
| CI/CD | GitHub Actions |

## Обратная связь

Сообщить об ошибке или предложить новую функциональность можно в [Issues](https://github.com/HoJLter/ordox/issues).
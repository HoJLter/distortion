# Ordox

Ordox — self-hosted мессенджер с текстовыми каналами, управлением пользователями и настройками сервера.

Проект находится в разработке.

## Возможности

- Регистрация и авторизация пользователей.
- Текстовые каналы с обменом сообщениями в реальном времени.
- Создание, переименование и удаление каналов.
- Управление пользователями, блокировка и разблокировка.
- Настройка имени сервера.
- Веб-интерфейс с поддержкой мобильных устройств.

В дальнейшем планируется добавить голосовые каналы и десктопный клиент.

## Технологии

| Компонент | Технологии |
|---|---|
| Backend | Go, Chi, WebSocket |
| Frontend | Angular, TypeScript |
| База данных | PostgreSQL |
| Сессии | Redis |
| Reverse proxy | Caddy |
| Мониторинг | Prometheus, Grafana |
| Развёртывание | Docker Compose |

## Развёртывание

Для запуска необходимы Docker и Docker Compose.

### 1. Скачать проект

```bash
git clone https://github.com/HoJLter/distortion.git
cd distortion/deploy
```

### 2. Настроить окружение

Создать `.env` на основе шаблона:

```bash
cp .env.example .env
```

Открыть `.env` и указать необходимые параметры, включая данные для подключения к PostgreSQL и настройки Grafana.

### 3. Запустить сервер

```bash
docker compose up -d
```

Docker Compose запустит необходимые сервисы.

Для просмотра логов:

```bash
docker compose logs -f
```

Для остановки:

```bash
docker compose down
```

После запуска веб-интерфейс будет доступен по адресу, настроенному в Caddy.

## Разработка

Репозиторий содержит несколько основных директорий:

```text
distortion/
├── .github/workflows/  # CI/CD
├── backend/            # Go API
├── frontend/           # Angular
└── deploy/             # Docker Compose и конфигурации
```

### Frontend

Для локального запуска:

```bash
cd frontend
npm install
npm start
```

По умолчанию Angular запускается на `http://localhost:4200`.

### Backend

Для локальной разработки потребуется Go, PostgreSQL и Redis.

```bash
cd backend
go mod download
go run ./cmd/distortion
```

Перед запуском необходимо настроить переменные окружения

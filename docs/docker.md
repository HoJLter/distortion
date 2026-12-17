[Архитектура](README.md) · [Сервер](backend.md) · [Структура репозитория](folders.md)

# Развёртывание в Docker Compose

[Конфигурация Compose](../deploy/compose.yaml) включает пять постоянно работающих сервисов и одноразовую задачу `migrations`. Веб-клиент поставляется в виде статической сборки Angular в образе Nginx. Настольный клиент устанавливается отдельно.

## Сетевая топология

```mermaid
flowchart TD
    client["Клиент"]
    subgraph host["Docker Compose"]
        caddy["caddy"]
        nginx["nginx · TCP 8080"]
        api["backend · TCP 8080 + UDP"]
        db[("postgres · TCP 5432")]
        redis[("redis · TCP 6379")]
        mig["migrations · Goose"]
        caddy -->|"/api/*"| api
        caddy -->|"Остальные пути"| nginx
        api -->|"SQL"| db
        api -->|"Сессии"| redis
        mig -->|"Изменения схемы"| db
    end
    client <-->|"HTTPS и WSS · TCP 443"| caddy
    client <-->|"WebRTC · UDP 50000"| api
```

Все шесть сервисов подключены к изолированной сети `internal`. Внутри неё контейнеры обращаются друг к другу по именам сервисов. Одинаковый порт 8080 у Nginx и backend относится к разным контейнерам. К сети `public` дополнительно подключены Caddy и backend.

| Сервис | Опубликованный порт | Назначение |
| --- | --- | --- |
| `caddy` | 80/TCP | HTTP и перенаправление на HTTPS |
| `caddy` | 443/TCP | Завершение TLS, маршрутизация HTTPS и WebSocket |
| `backend` | 50000/UDP по умолчанию | Общий порт WebRTC, задаётся в `WEBRTC_UDP_PORT` |

[Caddy](../deploy/caddy/Caddyfile) разделяет запросы по префиксу пути. Адреса `/api/*`, включая оба WebSocket-соединения, направляются в backend. Остальные запросы обрабатывает [Nginx](../deploy/nginx/nginx.conf). Если запрошенный путь не соответствует файлу приложения, Nginx возвращает `index.html`. Это позволяет Angular обработать прямой переход на внутренний маршрут.

Сигнализация WebRTC проходит через Caddy. Аудиотрафик поступает непосредственно в backend по UDP. Доступность HTTP API и сигнального WebSocket можно проверять независимо от доступности медиасоединения.

## Зависимости при запуске

```mermaid
flowchart TD
    db["postgres"] -->|"Проверка готовности пройдена"| m["migrations"]
    m -->|"Код завершения 0"| app["backend"]
    db -->|"Проверка готовности пройдена"| app
    r["redis"] -->|"Контейнер запущен"| app
```

После успешной проверки PostgreSQL сервис `migrations` запускает Goose, применяет ожидающие [SQL-миграции](../deploy/migrations) и завершается. Ошибка миграции блокирует запуск backend. Для Redis Compose проверяет запуск контейнера. У Caddy и Nginx зависимостей от готовности backend нет, поэтому интерфейс может загрузиться раньше API.

## Постоянные данные

| Том | Содержимое |
| --- | --- |
| `postgres-volume` | База данных Ordox, включая историю сообщений |
| `redis-volume` | Каталог данных Redis, используемого для сессий |
| `caddy-volume` | Данные Caddy, включая сертификаты и ключи |

[install.sh](../install.sh) подготавливает окружение и запускает Compose. [update.sh](../update.sh) обновляет развёрнутый экземпляр.

> [!WARNING]
> [uninstall.sh](../uninstall.sh) удаляет контейнеры и все три тома, включая базу данных. Файл `deploy/.env` сохраняется.

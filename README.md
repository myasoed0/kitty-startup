# Практическое задание: «Котики в мир»

## Исходные требования

- Разделить проект на frontend и backend.
- Создавать отдельные Docker-образы для приложений.
- Запускать систему через `docker compose`.
- Сделать страницу доступной по `http://localhost`.
- Обеспечить получение изображения котика через backend API.
- Направлять внешний HTTP-трафик через Nginx.
- Соединять Nginx с приложениями через Unix domain sockets; не публиковать внутренние сервисы наружу.

## Реализованная архитектура

## Архитектура

```text
Браузер
  |
  | HTTP :80 (единственный опубликованный порт)
  v
Frontend Nginx (nginx)
  |
  | Unix domain socket: /run/frontend/frontend.sock
  v
Node.js / Express (frontend)
  |
  | HTTP GET http://backend:3000/cat_get
  | (TCP-сокет внутри Docker network)
  v
Backend Nginx (backend, :3000)
  |
  | Unix domain socket: /run/backend/backend.sock
  v
Python / Flask / Gunicorn (python)
  |
  | HTTPS-запрос
  v
TheCatAPI
```

Named volumes `frontend_socket` и `backend_socket` разделяют Unix-сокеты между соответствующими парами контейнеров. Порты Node.js, backend Nginx и Python не публикуются на хост. Снаружи доступен только frontend Nginx на порту 80.

## Запуск

Из корневой папки проекта:

```bash
docker compose build
docker compose up -d
docker compose ps
```

Откройте <http://localhost>. Для просмотра журналов:

```bash
docker compose logs -f
```

Остановка:

```bash
docker compose down
```

## Проверка маршрута backend

Backend Nginx доступен другим контейнерам по адресу `http://backend:3000`. Endpoint `GET /cat_get` возвращает URL изображения в виде обычного текста. Сам backend Nginx передаёт этот запрос Python-приложению через Unix-сокет.

## Сервисы Compose

| Сервис | Назначение | Внешний порт |
|---|---|---|
| `nginx` | Внешний Nginx для frontend | `80:80` |
| `frontend` | Node.js / Express | Нет |
| `backend` | Внутренний Nginx для backend API | Нет; только Docker network, порт 3000 |
| `python` | Flask / Gunicorn | Нет |

## Примечания

- Для получения изображения требуется доступ к `api.thecatapi.com` из контейнера Python.
- `docker compose down` сохраняет named volumes. Для полного удаления сокетов вместе с volumes используйте `docker compose down -v`.
- Каталоги сокетов доступны обоим соответствующим контейнерам через named volumes; сокеты создаются приложениями при запуске.

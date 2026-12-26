# Приложение «Котики в мир»

## Архитектура

```text
Браузер
  |
  | HTTP :80
  v
Frontend Nginx (nginx)
  |
  | Unix domain socket: /run/frontend/frontend.sock
  v
Node.js / Express (frontend)
  |
  | HTTP GET http://backend:3000/cat_get
  | TCP-соединение внутри Docker network
  v
Backend Nginx (backend, :3000)
  |
  | Unix domain socket: /run/backend/backend.sock
  v
Python / Flask / Gunicorn (python)
  |
  | HTTPS
  v
TheCatAPI
```

Frontend Nginx передаёт запросы приложению Node.js через Unix-сокет. Node.js запрашивает изображение через Backend Nginx по адресу `http://backend:3000/cat_get`. Backend Nginx передаёт запрос Python-приложению через второй Unix-сокет.

Unix-сокеты расположены в именованных Docker volumes `frontend_socket` и `backend_socket`. На хост опубликован только порт `80` frontend Nginx; остальные сервисы доступны только внутри Docker network.

## Запуск

Из корневой папки проекта выполните:

```bash
docker compose build
docker compose up -d
docker compose ps
```

Откройте <http://localhost> в браузере.

Просмотр логов:

```bash
docker compose logs -f
```

Остановка контейнеров:

```bash
docker compose down
```

## Сервисы

| Сервис Compose | Назначение |
|---|---|
| `nginx` | Внешний Nginx, принимает HTTP-запросы на порту 80 |
| `frontend` | Node.js / Express, формирует HTML-страницу |
| `backend` | Внутренний Nginx, принимает запросы на порту 3000 внутри Docker network |
| `python` | Flask / Gunicorn, получает URL изображения через TheCatAPI |

## Примечание

Для получения изображений контейнеру `python` необходим доступ к `api.thecatapi.com`.

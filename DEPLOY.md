# DEPLOY — Портфолио

Развёртывание на сервере `portfolio.exali54.ru` (IP `5.35.95.79`), изолированно от exali54.ru.

## 1. Загрузить проект на сервер

В папке на сервере (например `~/portfolio`):

```bash
git clone <репозиторий> portfolio
cd portfolio
```

## 2. Настроить секреты

```bash
cp .env.example .env
nano .env
```

Задать `PORTFOLIO_JWT_SECRET` и `PORTFOLIO_ADMIN_PASSWORD` (пароль для входа в админку).

## 3. Запустить

```bash
docker compose up -d --build
```

Проверить:

```bash
docker compose ps
curl http://localhost:8000/health
```

## 4. Обратный прокси + SSL

Поддомен уже резолвится в `5.35.95.79` (A-запись готова). Осталось направить `portfolio.exali54.ru` на порт `8000`.

### Если на сервере nginx

Добавить server-блок (exali54.ru не трогаем, это отдельный конфиг):

```nginx
server {
    listen 80;
    server_name portfolio.exali54.ru;

    client_max_body_size 500M;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Потом SSL через certbot:

```bash
certbot --nginx -d portfolio.exali54.ru
```

### Если на сервере caddy

Добавить блок в Caddyfile (SSL подхватится автоматически):

```
portfolio.exali54.ru {
    reverse_proxy 127.0.0.1:8000
}
```

## 5. Готово

Открыть `https://portfolio.exali54.ru`. Для входа в админку — кнопка «Войти», пароль из `.env`.

## Примечания

- Порт `8000` можно поменять в `docker-compose.yml`, если он занят.
- Файлы хранятся в volume `media`, БД — в volume `pgdata` (переживают перезапуск).
- `client_max_body_size` ставь под размер твоих видео.

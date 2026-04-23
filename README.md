# proga-po-transport-app

## Запуск проекта

Запустить Docker:

```sh
docker compose up -d --build
```

Остановить Docker:

```sh
# Если нужно сохранить данные
docker compose down

# Если нужно полностью удалить все данные
docker compose down -v
```

После запуска доступны:

- Frontend: https://localhost:8888
- Backend API: https://localhost:8888/api/v1
- Swagger: https://localhost:8888/api/v1/swagger/index.html

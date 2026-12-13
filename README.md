# URL Shortener (Lab 6)

## Як запустити
1. Створіть файл `.env` на основі `.env.sample`.
2. Виконайте `docker compose up --build`.
3. Відкрийте Swagger UI: http://localhost:8080/docs

## API
- POST /api/links
- GET /api/links
- GET /api/links/{code}
- PATCH /api/links/{code}
- DELETE /api/links/{code}
- GET /{code}


## API Table
| Method | Path | Description |
|---|---|---|
| POST | /api/links | Створити коротке посилання |
| GET | /api/links | Отримати список усіх посилань |
| GET | /api/links/{code} | Отримати одне посилання |
| PATCH | /api/links/{code} | Змінити оригінальну адресу |
| DELETE | /api/links/{code} | Видалити посилання |
| GET | /{code} | Перехід за коротким посиланням |
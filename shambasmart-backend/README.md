# ShambaSmart Backend

Agricultural advisory backend for WhatsApp - FastAPI-based API server.

## Setup

```bash
poetry install
poetry run uvicorn app.main:app --reload
```

## Health Check

```bash
curl http://localhost:8000/health
```

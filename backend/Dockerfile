FROM python:3.13-slim

WORKDIR /app

# Prevent Python from writing .pyc files and enable unbuffered logging
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./backend/
COPY storage/ ./storage/

# Initialize and seed database if not present, then run FastAPI
CMD ["sh", "-c", "python -m backend.seed && uvicorn backend.app.main:app --host 0.0.0.0 --port 8000"]

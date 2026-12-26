FROM python:3.12-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend.py .

# The named volume mounted here is shared with the backend Nginx container.
RUN mkdir -p /run/backend && chmod 0777 /run/backend

CMD ["gunicorn", "--bind", "unix:/run/backend/backend.sock", "--umask", "000", "--workers", "2", "--access-logfile", "-", "--error-logfile", "-", "backend:app"]

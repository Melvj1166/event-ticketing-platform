FROM python:3.11-slim

WORKDIR /app

COPY event-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY seed/seed.py .
COPY event-service/app ./app

CMD ["python", "seed.py", "--recreate-tables"]

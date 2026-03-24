# Setup and Installation Guide

## Prerequisites

### System Requirements

| Requirement | Version |
|-------------|---------|
| Docker | 20.10+ |
| Docker Compose | 2.0+ |
| Node.js | 18+ (for local frontend development) |
| Python | 3.10+ (for local backend development) |
| PostgreSQL | 15 (optional, for local development) |
| RabbitMQ | 3 (optional, for local development) |

### Software Versions

- **Frontend:** React 18, Vite 5, Tailwind CSS 3
- **Backend:** Flask 2.3, SQLAlchemy 3.0
- **Database:** PostgreSQL 15
- **Message Queue:** RabbitMQ 3

---

## Quick Start with Docker

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd team-01
```

### Step 2: Start All Services

```bash
docker-compose up -d
```

This will start:
- Frontend (http://localhost:3000)
- Event Service (http://localhost:5001)
- Ticketing Service (http://localhost:5002)
- Event Service Database (PostgreSQL)
- Ticketing Service Database (PostgreSQL)
- RabbitMQ (http://localhost:15672)

### Step 3: Seed the Database

```bash
docker-compose run --rm event-service python -c "
import sys
sys.path.insert(0, '.')
from seed.seed import seed_database
seed_database()
"
```

### Step 4: Access the Application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Event Service API | http://localhost:5001 |
| Ticketing Service API | http://localhost:5002 |
| RabbitMQ Management | http://localhost:15672 |

### Sample Credentials

| Role | Username | Password |
|------|----------|----------|
| Organizer | organizer1 | password123 |
| Attendee | attendee1 | password123 |

---

## Local Development Setup

### Frontend (React + Vite)

#### Installation

```bash
cd frontend
npm install
```

#### Running Development Server

```bash
npm run dev
```

The frontend will be available at http://localhost:3000

#### Building for Production

```bash
npm run build
```

The build output will be in the `dist` folder.

#### Linting

```bash
npm run lint
```

### Backend (Flask)

#### Virtual Environment Setup

**Linux/Mac:**
```bash
cd event-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Windows:**
```bash
cd event-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

#### Running Event Service

```bash
cd event-service
python main.py
```

The Event Service will be available at http://localhost:5001

#### Running Ticketing Service

```bash
cd ticketing-service
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python main.py
```

The Ticketing Service will be available at http://localhost:5002

### Database Setup

#### PostgreSQL (Optional)

If running services locally without Docker, you need to set up PostgreSQL:

```bash
# Create databases
createdb events_db
createdb tickets_db

# Create users
createuser eventuser
createuser ticketuser

# Grant permissions
psql -c "ALTER USER eventuser WITH PASSWORD 'eventpass';"
psql -c "GRANT ALL PRIVILEGES ON DATABASE events_db TO eventuser;"
psql -c "ALTER USER ticketuser WITH PASSWORD 'ticketpass';"
psql -c "GRANT ALL PRIVILEGES ON DATABASE tickets_db TO ticketuser;"
```

#### Environment Variables

Create a `.env` file in each service directory:

**event-service/.env:**
```env
FLASK_APP=app
FLASK_ENV=development
DATABASE_URL=postgresql://eventuser:eventpass@localhost:5432/events_db
JWT_SECRET=your-secret-key
RABBITMQ_URL=amqp://guest:guest@localhost:5672/
```

**ticketing-service/.env:**
```env
FLASK_APP=app
FLASK_ENV=development
DATABASE_URL=postgresql://ticketuser:ticketpass@localhost:5433/tickets_db
JWT_SECRET=your-secret-key
EVENT_SERVICE_URL=http://localhost:5001
RABBITMQ_URL=amqp://guest:guest@localhost:5672/
```

---

## Testing

### Running Tests

#### Event Service Tests

```bash
cd event-service
pip install -r requirements.txt
pytest tests/ --cov=app --cov-report=html
```

#### Ticketing Service Tests

```bash
cd ticketing-service
pip install -r requirements.txt
pytest tests/ --cov=app --cov-report=html
```

#### Running a Single Test

```bash
# Event Service
pytest tests/test_events.py::TestEventList::test_list_events_empty

# Ticketing Service
pytest tests/test_bookings.py::TestBookingList::test_list_bookings_empty
```

#### Running Tests by Marker

```bash
pytest -m unit
pytest -m integration
```

#### Test Configuration

The test configuration is in `pytest.ini`:
- Test paths: `tests/`
- Test file pattern: `test_*.py`
- Test class pattern: `Test*`
- Test function pattern: `test_*`
- Markers: `unit`, `integration`

---

## Docker Commands

### Building Images

```bash
docker-compose build
```

### Starting Services

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d event-service
```

### Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f event-service
```

### Stopping Services

```bash
docker-compose down
```

### Removing Volumes (Clean Start)

```bash
docker-compose down -v
```

---

## CI/CD Pipeline

The project uses Gitea Actions for continuous integration and deployment.

### Pipeline Jobs

| Job | Trigger | Purpose |
|-----|---------|---------|
| `lint` | PR + push | Code quality checks (Ruff, ESLint) |
| `test` | PR + push | Unit tests with coverage |
| `security-scan` | push to main | Trivy vulnerability scanning |
| `build` | push to main | Build and push Docker images |

### Running Locally

To replicate the CI pipeline locally:

```bash
# Lint
pip install ruff
ruff check event-service/app ticketing-service/app
cd frontend && npm install && npm run lint

# Tests
cd event-service && pytest tests/ --cov=app
cd ticketing-service && pytest tests/ --cov=app

# Security scan (requires Docker)
docker run --rm -v $(pwd):/src aquasec/trivy:0.50.0 fs --severity CRITICAL,HIGH /src
```

### Trivy Security Scanning

The pipeline includes Trivy vulnerability scanning for dependencies. It runs with:
- Severity filter: CRITICAL, HIGH
- Exit code: 0 (reports but doesn't block - change to 1 to enforce)

---

## Troubleshooting

### Port Already in Use

If you get a port conflict, stop the existing container or change the port in `docker-compose.yml`.

### Database Connection Issues

1. Ensure PostgreSQL containers are running: `docker-compose ps`
2. Check health status: `docker-compose healthcheck`
3. View logs: `docker-compose logs event-db`

### Permission Denied

If you encounter permission errors on Linux:
```bash
sudo chown -R $USER:$USER .
```

### Reset Everything

```bash
docker-compose down -v
docker-compose up -d
```

---

## Building for Production

### Using Docker

```bash
docker-compose up -d --build
```

### Manual Build

```bash
# Frontend
cd frontend
npm install
npm run build

# Backend
cd event-service
pip install -r requirements.txt
# Deploy with gunicorn
gunicorn -w 4 -b 0.0.0.0:5001 app:app
```

---

## Additional Resources

- [README.md](../README.md) - Project overview
- [AGENTS.md](../AGENTS.md) - Agent guidelines for developers
- [API Documentation](API-EVENT-SERVICE.md) - Event Service API reference
- [Architecture](ARCHITECTURE.md) - System architecture details

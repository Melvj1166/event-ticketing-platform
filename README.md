# Local Event Ticketing System

A full-stack event ticketing application built with microservices architecture, containerization, and modern web technologies.

## 📋 Project Overview

This project implements a local event ticketing system with the following components:

- **Frontend**: React + Tailwind CSS user interface
- **Backend 1**: Event Service (Flask) - manages events
- **Backend 2**: Ticketing Service (Flask) - manages bookings

### Features

- ✅ Microservices architecture with REST APIs
- ✅ PostgreSQL databases for both services
- ✅ RabbitMQ for async messaging
- ✅ JWT-based authentication (organizer & attendee)
- ✅ Swagger API documentation
- ✅ CI/CD pipeline with GitHub Actions
- ✅ Docker Compose orchestration
- ✅ Unit tests with ≥80% coverage

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                     │
│                     http://localhost:3000                   │
└────────────────────────────┬────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  Event API    │    │ Ticketing API │    │  RabbitMQ     │
│  :5001        │    │ :5002         │    │  (Message     │
│               │    │               │    │   Queue)       │
└───────┬───────┘    └───────┬───────┘    └───────────────┘
        │                    │
        ▼                    ▼
┌───────────────┐    ┌───────────────┐
│ PostgreSQL    │    │ PostgreSQL    │
│ (events_db)   │    │ (tickets_db)  │
└───────────────┘    └───────────────┘
```

## 🚀 Getting Started

### Prerequisites

- Docker
- Docker Compose
- Git

### Quick Start

1. **Clone the repository**

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Seed the database with sample data**
   ```bash
   docker-compose run --rm event-service python -c "
   import sys
   sys.path.insert(0, '.')
   from seed.seed import seed_database
   seed_database()
   "
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Event Service API Docs: http://localhost:5001/apidocs
   - Ticketing Service API Docs: http://localhost:5002/apidocs
   - RabbitMQ Management: http://localhost:15672 (guest/guest)

### Sample Login Credentials

| Role     | Username    | Password    |
|----------|-------------|-------------|
| Organizer | organizer1 | password123 |
| Attendee  | attendee1  | password123 |

## 📁 Project Structure

```
team-01/
├── event-service/           # Event Service (Flask)
│   ├── app/
│   │   ├── routes/         # API endpoints
│   │   ├── models/         # Database models
│   │   ├── services/       # Business logic
│   │   └── config.py       # Configuration
│   ├── tests/              # Unit tests
│   └── Dockerfile
│
├── ticketing-service/       # Ticketing Service (Flask)
│   ├── app/
│   │   ├── routes/
│   │   ├── models/
│   │   └── services/
│   ├── tests/
│   └── Dockerfile
│
├── frontend/                # React Application
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context
│   │   └── services/     # API services
│   ├── nginx.conf         # Nginx configuration
│   └── Dockerfile
│
├── seed/                    # Database seeding script
├── docker-compose.yml       # Container orchestration
├── .github/workflows/       # CI/CD pipeline
└── .env.example           # Environment variables template
```

## 🔧 API Endpoints

### Event Service (Port 5001)

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/events` | GET | List all events | No |
| `/api/events/<id>` | GET | Get event details | No |
| `/api/events` | POST | Create event | Yes (Organizer) |
| `/api/events/<id>` | PUT | Update event | Yes (Owner) |
| `/api/events/<id>` | DELETE | Delete event | Yes (Owner) |
| `/api/auth/register` | POST | Register user | No |
| `/api/auth/login` | POST | Login user | No |
| `/api/auth/me` | GET | Get current user | Yes |
| `/health` | GET | Health check | No |

### Ticketing Service (Port 5002)

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/bookings` | GET | List user bookings | Yes |
| `/api/bookings/<id>` | GET | Get booking details | Yes |
| `/api/bookings` | POST | Create booking | Yes |
| `/api/bookings/<id>/cancel` | POST | Cancel booking | Yes |
| `/health` | GET | Health check | No |

## 🧪 Testing

Run tests for both services:

```bash
# Event Service
cd event-service
pip install -r requirements.txt
pytest tests/ --cov=app --cov-report=html

# Ticketing Service
cd ticketing-service
pip install -r requirements.txt
pytest tests/ --cov=app --cov-report=html
```

## 📦 Docker Images

The following images are built and pushed to Docker Hub:

| Service | Image Name |
|---------|------------|
| Event Service | `yourusername/ticketing-event-service` |
| Ticketing Service | `yourusername/ticketing-service` |
| Frontend | `yourusername/ticketing-frontend` |

## 🔨 CI/CD Pipeline

The GitHub Actions pipeline:

1. **Test Stage**: Runs unit tests with coverage reporting
2. **Build Stage**: Builds Docker images on merge to main
3. **Push Stage**: Pushes images to Docker Hub

Configure secrets in GitHub:
- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`

## 🛠️ Development

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Running Services Individually

```bash
# Event Service
cd event-service
pip install -r requirements.txt
python main.py

# Ticketing Service
cd ticketing-service
pip install -r requirements.txt
python main.py

# Frontend
cd frontend
npm install
npm run dev
```

## 📄 License

This project is for educational purposes.

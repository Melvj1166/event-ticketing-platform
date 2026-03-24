# Local Event Ticketing System

A full-stack event ticketing application built with microservices architecture, containerization, and modern web technologies.

## Overview

This project implements a local event ticketing system with the following components:

- **Frontend**: React + Tailwind CSS user interface
- **Backend 1**: Event Service (Flask) - manages events and authentication
- **Backend 2**: Ticketing Service (Flask) - manages bookings

### Features

- Microservices architecture with REST APIs
- PostgreSQL databases for both services
- RabbitMQ for async messaging
- JWT-based authentication (organizer & attendee)
- CI/CD pipeline with Gitea Actions
- Trivy security scanning
- Docker Compose orchestration
- Unit tests with coverage reporting

## Quick Start

### Prerequisites

- Docker
- Docker Compose
- Git

### Starting the Application

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Seed the database with sample data**
   ```bash
   docker-compose run --rm event-service python -c "
   import sys
   sys.path.insert(0, '.')
   from seed.seed import seed_database
   seed_database()
   "
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Event Service API: http://localhost:5001
   - Ticketing Service API: http://localhost:5002
   - RabbitMQ Management: http://localhost:15672 (guest/guest)

### Sample Login Credentials

| Role     | Username    | Password    |
|----------|-------------|-------------|
| Organizer | organizer1 | password123 |
| Attendee  | attendee1  | password123 |

## Project Structure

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
├── documentation/          # Documentation
├── docker-compose.yml       # Container orchestration
└── AGENTS.md              # Agent guidelines
```

## API Endpoints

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

## Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Flask 2.3, SQLAlchemy |
| Database | PostgreSQL 15 |
| Message Queue | RabbitMQ 3 |
| CI/CD | Gitea Actions, Trivy |
| Containerization | Docker, Docker Compose |
| Testing | pytest, pytest-cov, Ruff, ESLint |

## License

This project is for educational purposes.

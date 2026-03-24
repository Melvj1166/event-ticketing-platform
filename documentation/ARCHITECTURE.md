# Architecture Documentation

## System Overview

The Local Event Ticketing System is a microservices-based application designed to manage events and ticket bookings. The system follows a service-oriented architecture pattern with clear separation of concerns.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                     │
│                     http://localhost:3000                   │
└────────────────────────────┬────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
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

## Components

### 1. Frontend (React + Vite)

**Port:** 3000

The React frontend provides the user interface for:
- Browsing events
- Creating events (organizers)
- Booking tickets (attendees)
- Managing bookings

**Technology Stack:**
- React 18
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (routing)
- Axios (HTTP client)
- JWT decode (token handling)

**Key Components:**
- `App.jsx` - Main application with routing
- `AuthContext.jsx` - Authentication state management
- `Navbar.jsx` - Navigation component
- `EventCard.jsx` - Event display card
- Pages: Home, EventDetail, CreateEvent, ManageEvents, MyBookings, Login, Register, BookingConfirm

### 2. Event Service (Flask)

**Port:** 5001

The Event Service manages events and user authentication.

**Responsibilities:**
- CRUD operations for events
- User registration and login
- JWT token generation and validation
- Ticket reservation/release (called by Ticketing Service)
- File uploads for event images

**Database Schema:**
- `users` table: id, username, email, password_hash, role, created_at
- `events` table: id, title, description, location, event_date, total_tickets, available_tickets, price, organizer_id, image_url, category, created_at, updated_at

### 3. Ticketing Service (Flask)

**Port:** 5002

The Ticketing Service manages bookings.

**Responsibilities:**
- Creating bookings
- Cancelling bookings
- Coordinating ticket reservations with Event Service
- Publishing booking notifications to RabbitMQ

**Database Schema:**
- `bookings` table: id, event_id, user_id, user_email, user_name, ticket_count, total_price, status, confirmation_code, created_at, updated_at

### 4. RabbitMQ

**Ports:** 5672 (AMQP), 15672 (Management UI)

RabbitMQ provides asynchronous messaging between services for:
- Booking confirmations
- Cancellation notifications
- Ticket reservation events

### 5. PostgreSQL Databases

**Event Service Database:** `events_db` (port 5432)
**Ticketing Service Database:** `tickets_db` (port 5433)

## Data Flow

### User Registration Flow

```
1. User submits registration form (username, email, password, role)
2. Event Service validates input
3. Password is hashed with bcrypt
4. User record is created in database
5. Response with user data
```

### Booking Flow

```
1. User selects event and ticket count
2. Ticketing Service verifies event with Event Service
3. Ticketing Service checks ticket availability
4. Ticketing Service reserves tickets via Event Service API
5. Booking record created in database
6. Confirmation notification published to RabbitMQ
7. User receives booking confirmation with code
```

### Event Management Flow

```
1. Organizer logs in and receives JWT token
2. Organizer creates event via POST /api/events
3. Event Service validates token and role
4. Event record created in database
5. Response with event details
```

## Security

### Authentication

- JWT tokens with HS256 algorithm
- Token expiration: 24 hours
- Token contains: user_id, username, role, exp

### Authorization

- `@token_required` decorator - Validates JWT token
- `@organizer_required` decorator - Checks for organizer role
- Event ownership checks - Organizers can only modify their own events
- Booking ownership - Users can only view/cancel their own bookings

### Password Security

- Passwords hashed with bcrypt
- Salt generated per password

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| FLASK_APP | Flask application module | app |
| FLASK_ENV | Flask environment | development |
| DATABASE_URL | PostgreSQL connection string | (service-specific) |
| JWT_SECRET | Secret key for JWT signing | dev-secret-key |
| RABBITMQ_URL | RabbitMQ connection string | amqp://guest:guest@localhost:5672/ |
| EVENT_SERVICE_URL | Event Service URL | http://localhost:5001 |
| TICKETING_SERVICE_URL | Ticketing Service URL | http://localhost:5002 |

## Configuration

The system supports three environments:
- **development** - Debug enabled, local databases
- **production** - Debug disabled, Docker databases
- **testing** - In-memory SQLite database

## Testing Strategy

### Unit Tests
- Test individual functions and routes
- Use pytest fixtures for test setup
- SQLite in-memory database for isolation

### Test Coverage
- Event Service: Tests for all endpoints
- Ticketing Service: Tests for booking operations
- Minimum 80% code coverage target

## Scalability Considerations

1. **Database Connection Pooling** - SQLAlchemy configured with connection pooling
2. **Stateless Services** - Each service can be scaled horizontally
3. **Message Queue** - Async processing for notifications
4. **External Service Communication** - REST API for inter-service calls

## Deployment

The application is containerized using Docker and orchestrated with Docker Compose:

1. **Database containers** - PostgreSQL with persistent volumes
2. **Service containers** - Flask applications with gunicorn
3. **Frontend container** - Nginx serving React build
4. **Health checks** - All services have health check endpoints

## Development

### Running Services Individually

```bash
# Frontend
cd frontend && npm run dev

# Event Service
cd event-service && python main.py

# Ticketing Service
cd ticketing-service && python main.py
```

### Running Tests

```bash
# Event Service tests
cd event-service && pytest tests/ --cov=app

# Ticketing Service tests
cd ticketing-service && pytest tests/ --cov=app
```

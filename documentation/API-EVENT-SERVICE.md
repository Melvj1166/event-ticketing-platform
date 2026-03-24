# Event Service API Documentation

## Base URL

```
http://localhost:5001
```

## Authentication

The Event Service uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <token>
```

### Token Payload

The JWT token contains:
- `user_id`: User's ID
- `username`: Username
- `role`: User role (organizer or attendee)
- `exp`: Expiration timestamp

### Roles

| Role | Description |
|------|-------------|
| `organizer` | Can create, update, and delete events |
| `attendee` | Can view events and make bookings |

---

## Endpoints

### Events

#### GET /api/events

List all available events.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| category | string | Filter by category |
| date_from | string | Filter events from this date (ISO format) |
| date_to | string | Filter events until this date (ISO format) |
| organizer_id | integer | Filter by organizer |

**Response:**
```json
{
  "events": [
    {
      "id": 1,
      "title": "Concert",
      "description": "Live music event",
      "location": "Central Park",
      "event_date": "2026-12-01T19:00:00",
      "total_tickets": 500,
      "available_tickets": 450,
      "price": 75.00,
      "organizer_id": 1,
      "image_url": "/static/uploads/image.jpg",
      "category": "music",
      "created_at": "2026-01-01T00:00:00",
      "updated_at": "2026-01-01T00:00:00"
    }
  ],
  "total": 1
}
```

#### GET /api/events/{id}

Get event details by ID.

**Response:**
```json
{
  "id": 1,
  "title": "Concert",
  "description": "Live music event",
  "location": "Central Park",
  "event_date": "2026-12-01T19:00:00",
  "total_tickets": 500,
  "available_tickets": 450,
  "price": 75.00,
  "organizer_id": 1,
  "image_url": "/static/uploads/image.jpg",
  "category": "music",
  "created_at": "2026-01-01T00:00:00",
  "updated_at": "2026-01-01T00:00:00"
}
```

#### POST /api/events

Create a new event. Requires organizer role.

**Headers:** `Authorization: Bearer <token>`

**Request Body (JSON):**
```json
{
  "title": "Concert",
  "description": "Live music event",
  "location": "Central Park",
  "event_date": "2026-12-01T19:00:00",
  "total_tickets": 500,
  "price": 75.00,
  "category": "music",
  "image_url": "https://example.com/image.jpg"
}
```

**Request Body (Form Data):**
- title (required)
- location (required)
- event_date (required, ISO format)
- total_tickets (required)
- price (required)
- description (optional)
- category (optional)
- image (optional, file upload)

**Response:** `201 Created`
```json
{
  "id": 1,
  "title": "Concert",
  ...
}
```

#### PUT /api/events/{id}

Update an event. Requires organizer role and ownership.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Updated Concert",
  "price": 80.00,
  "total_tickets": 600
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "title": "Updated Concert",
  ...
}
```

#### DELETE /api/events/{id}

Delete an event. Requires organizer role and ownership.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Event deleted successfully"
}
```

#### PUT /api/events/{id}/reserve

Reserve tickets (called by Ticketing Service).

**Request Body:**
```json
{
  "ticket_count": 5
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "available_tickets": 445
}
```

#### PUT /api/events/{id}/release

Release reserved tickets (called by Ticketing Service on cancellation).

**Request Body:**
```json
{
  "ticket_count": 5
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "available_tickets": 450
}
```

---

### Authentication

#### POST /api/auth/register

Register a new user.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-01-01T00:00:00"
  }
}
```

#### POST /api/auth/login

Login and get JWT token.

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "role": "attendee"
  }
}
```

#### GET /api/auth/me

Get current user info.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "id": 1,
  "username": "johndoe",
  "email": "john@example.com",
  "role": "attendee",
  "created_at": "2026-01-01T00:00:00"
}
```

---

### Health Check

#### GET /health

Check service health.

**Response:**
```json
{
  "status": "healthy",
  "service": "event-service"
}
```

---

## Error Responses

All errors return a JSON object with an `error` field:

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error |

Example error response:
```json
{
  "error": "Event not found"
}
```

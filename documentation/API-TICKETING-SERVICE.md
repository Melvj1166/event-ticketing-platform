# Ticketing Service API Documentation

## Base URL

```
http://localhost:5002
```

## Authentication

The Ticketing Service uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Endpoints

### Bookings

#### GET /api/bookings

List all bookings for the current user.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by status (confirmed, cancelled) |

**Response:**
```json
{
  "bookings": [
    {
      "id": 1,
      "event_id": 5,
      "user_id": 2,
      "user_email": "user@example.com",
      "user_name": "John Doe",
      "ticket_count": 2,
      "total_price": 150.00,
      "status": "confirmed",
      "confirmation_code": "ABC1234567",
      "created_at": "2026-01-15T10:00:00",
      "updated_at": "2026-01-15T10:00:00"
    }
  ],
  "total": 1
}
```

#### GET /api/bookings/{id}

Get booking details by ID.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": 1,
  "event_id": 5,
  "user_id": 2,
  "user_email": "user@example.com",
  "user_name": "John Doe",
  "ticket_count": 2,
  "total_price": 150.00,
  "status": "confirmed",
  "confirmation_code": "ABC1234567",
  "created_at": "2026-01-15T10:00:00",
  "updated_at": "2026-01-15T10:00:00",
  "event": {
    "title": "Concert",
    "location": "Central Park",
    "event_date": "2026-12-01T19:00:00"
  }
}
```

#### POST /api/bookings

Create a new booking.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "event_id": 5,
  "ticket_count": 2
}
```

**Validation:**
- `event_id` is required
- `ticket_count` must be between 1 and 10
- Event must have available tickets
- Event date must be in the future

**Response:** `201 Created`
```json
{
  "id": 1,
  "event_id": 5,
  "user_id": 2,
  "user_email": "user@example.com",
  "user_name": "John Doe",
  "ticket_count": 2,
  "total_price": 150.00,
  "status": "confirmed",
  "confirmation_code": "ABC1234567",
  "created_at": "2026-01-15T10:00:00",
  "event": {
    "title": "Concert",
    "location": "Central Park",
    "event_date": "2026-12-01T19:00:00"
  }
}
```

#### POST /api/bookings/{id}/cancel

Cancel a booking.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "id": 1,
  "event_id": 5,
  "user_id": 2,
  "user_email": "user@example.com",
  "user_name": "John Doe",
  "ticket_count": 2,
  "total_price": 150.00,
  "status": "cancelled",
  "confirmation_code": "ABC1234567",
  "created_at": "2026-01-15T10:00:00",
  "updated_at": "2026-01-20T14:30:00"
}
```

#### GET /api/bookings/confirmation/{confirmation_code}

Get booking by confirmation code (public endpoint).

**Response:**
```json
{
  "id": 1,
  "event_id": 5,
  "user_id": 2,
  "user_email": "user@example.com",
  "user_name": "John Doe",
  "ticket_count": 2,
  "total_price": 150.00,
  "status": "confirmed",
  "confirmation_code": "ABC1234567",
  "created_at": "2026-01-15T10:00:00",
  "updated_at": "2026-01-15T10:00:00"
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
  "service": "ticketing-service"
}
```

---

## Error Responses

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Not authorized to access resource |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

Example error responses:

```json
{
  "error": "event_id is required"
}
```

```json
{
  "error": "Not enough tickets available",
  "available": 3,
  "requested": 5
}
```

```json
{
  "error": "Not authorized to view this booking"
}
```

```json
{
  "error": "Booking is already cancelled"
}
```

---

## Integration with Event Service

The Ticketing Service integrates with the Event Service to:

1. **Verify event availability** - Fetches event details to check available tickets
2. **Reserve tickets** - Calls the reserve endpoint when a booking is created
3. **Release tickets** - Calls the release endpoint when a booking is cancelled

The Event Service URL is configured via the `EVENT_SERVICE_URL` environment variable.

---

## Booking Flow

```
1. User selects event and ticket count
2. Ticketing Service calls Event Service to verify availability
3. Ticketing Service reserves tickets via Event Service API
4. Booking is created in Ticketing Service database
5. Confirmation notification is published to RabbitMQ
6. User receives confirmation code
```

### Cancellation Flow

```
1. User requests cancellation with booking ID
2. Ticketing Service verifies ownership
3. Ticketing Service releases tickets via Event Service API
4. Booking status is updated to "cancelled"
5. Cancellation notification is published to RabbitMQ
```

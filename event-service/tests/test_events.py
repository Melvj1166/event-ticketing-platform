"""
Unit tests for Event Service endpoints.

This module contains comprehensive tests for:
- Event CRUD operations
- Authentication endpoints
- Authorization checks
- Error handling
"""

import pytest
import json
from datetime import datetime, timedelta


class TestHealthEndpoint:
    """Tests for health check endpoint."""

    def test_health_check(self, client):
        """Test that health check returns healthy status."""
        response = client.get('/health')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert data['service'] == 'event-service'


class TestEventList:
    """Tests for GET /api/events endpoint."""

    def test_list_events_empty(self, client):
        """Test listing events when database is empty."""
        response = client.get('/api/events')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'events' in data
        assert data['events'] == []
        assert data['total'] == 0

    def test_list_events_with_data(self, client, sample_event):
        """Test listing events with sample data."""
        response = client.get('/api/events')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data['events']) == 1
        assert data['events'][0]['title'] == 'Test Concert'

    def test_list_events_filter_by_category(self, client, sample_event):
        """Test filtering events by category."""
        response = client.get('/api/events?category=music')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data['events']) == 1
        
        response = client.get('/api/events?category=sports')
        data = json.loads(response.data)
        assert len(data['events']) == 0


class TestGetEvent:
    """Tests for GET /api/events/<id> endpoint."""

    def test_get_event_success(self, client, sample_event):
        """Test getting a single event by ID."""
        response = client.get(f'/api/events/{sample_event.id}')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Test Concert'
        assert data['location'] == 'Test Venue'

    def test_get_event_not_found(self, client):
        """Test getting non-existent event returns 404."""
        response = client.get('/api/events/99999')
        
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data


class TestCreateEvent:
    """Tests for POST /api/events endpoint."""

    def test_create_event_unauthorized(self, client):
        """Test creating event without authentication returns 401."""
        response = client.post(
            '/api/events',
            data=json.dumps({
                'title': 'New Event',
                'location': 'Venue',
                'event_date': '2026-12-01T19:00:00',
                'total_tickets': 100,
                'price': 50.00
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 401

    def test_create_event_as_attendee(self, client, attendee_token):
        """Test attendee cannot create events."""
        response = client.post(
            '/api/events',
            data=json.dumps({
                'title': 'New Event',
                'location': 'Venue',
                'event_date': '2026-12-01T19:00:00',
                'total_tickets': 100,
                'price': 50.00
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {attendee_token}'}
        )
        
        assert response.status_code == 403

    def test_create_event_success(self, client, organizer_token):
        """Test organizer can create events."""
        response = client.post(
            '/api/events',
            data=json.dumps({
                'title': 'New Concert',
                'description': 'An amazing concert',
                'location': 'Central Park',
                'event_date': '2026-12-01T19:00:00',
                'total_tickets': 500,
                'price': 75.00,
                'category': 'music'
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Concert'
        assert data['available_tickets'] == 500

    def test_create_event_missing_fields(self, client, organizer_token):
        """Test creating event with missing required fields."""
        response = client.post(
            '/api/events',
            data=json.dumps({
                'title': 'New Event'
                # Missing required fields
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data

    def test_create_event_invalid_date(self, client, organizer_token):
        """Test creating event with invalid date format."""
        response = client.post(
            '/api/events',
            data=json.dumps({
                'title': 'New Event',
                'location': 'Venue',
                'event_date': 'invalid-date',
                'total_tickets': 100,
                'price': 50.00
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 400


class TestUpdateEvent:
    """Tests for PUT /api/events/<id> endpoint."""

    def test_update_event_not_owner(self, client, sample_event, attendee_token):
        """Test attendee cannot update events they don't own."""
        response = client.put(
            f'/api/events/{sample_event.id}',
            data=json.dumps({
                'title': 'Updated Title'
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {attendee_token}'}
        )
        
        assert response.status_code == 403

    def test_update_event_success(self, client, sample_event, organizer_token):
        """Test organizer can update their own events."""
        response = client.put(
            f'/api/events/{sample_event.id}',
            data=json.dumps({
                'title': 'Updated Concert',
                'price': 60.00
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Concert'
        assert float(data['price']) == 60.00

    def test_update_event_not_found(self, client, organizer_token):
        """Test updating non-existent event returns 404."""
        response = client.put(
            '/api/events/99999',
            data=json.dumps({'title': 'Test'}),
            content_type='application/json',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 404


class TestDeleteEvent:
    """Tests for DELETE /api/events/<id> endpoint."""

    def test_delete_event_success(self, client, app, sample_event, organizer_token, db_session):
        """Test organizer can delete their own events."""
        response = client.delete(
            f'/api/events/{sample_event.id}',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 200
        
        # Verify event is deleted
        from app.models import Event
        event = Event.query.get(sample_event.id)
        assert event is None

    def test_delete_event_not_owner(self, client, sample_event, attendee_token):
        """Test attendee cannot delete events."""
        response = client.delete(
            f'/api/events/{sample_event.id}',
            headers={'Authorization': f'Bearer {attendee_token}'}
        )
        
        assert response.status_code == 403


class TestReserveTickets:
    """Tests for PUT /api/events/<id>/reserve endpoint."""

    def test_reserve_tickets_success(self, client, sample_event):
        """Test reserving tickets decreases available count."""
        response = client.put(
            f'/api/events/{sample_event.id}/reserve',
            data=json.dumps({'ticket_count': 5}),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['available_tickets'] == 95

    def test_reserve_tickets_not_enough(self, client, app, sample_event, db_session):
        """Test reserving more tickets than available fails."""
        sample_event.available_tickets = 3
        db_session.commit()

        response = client.put(
            f'/api/events/{sample_event.id}/reserve',
            data=json.dumps({'ticket_count': 10}),
            content_type='application/json'
        )

        assert response.status_code == 400

    def test_reserve_tickets_invalid_count(self, client, sample_event):
        """Test reserving with invalid count fails."""
        response = client.put(
            f'/api/events/{sample_event.id}/reserve',
            data=json.dumps({'ticket_count': -1}),
            content_type='application/json'
        )
        
        assert response.status_code == 400


class TestReleaseTickets:
    """Tests for PUT /api/events/<id>/release endpoint."""

    def test_release_tickets_success(self, client, app, sample_event, db_session):
        """Test releasing tickets increases available count."""
        sample_event.available_tickets = 50
        db_session.commit()

        response = client.put(
            f'/api/events/{sample_event.id}/release',
            data=json.dumps({'ticket_count': 10}),
            content_type='application/json'
        )

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['available_tickets'] == 60


class TestAuthentication:
    """Tests for authentication endpoints."""

    def test_register_success(self, client):
        """Test user registration succeeds."""
        response = client.post(
            '/api/auth/register',
            data=json.dumps({
                'username': 'newuser',
                'email': 'newuser@test.com',
                'password': 'password123',
                'role': 'attendee'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['user']['username'] == 'newuser'

    def test_register_duplicate_username(self, client, sample_organizer):
        """Test registration with duplicate username fails."""
        response = client.post(
            '/api/auth/register',
            data=json.dumps({
                'username': 'organizer',  # Already exists
                'email': 'another@test.com',
                'password': 'password123'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 409

    def test_login_success(self, client, sample_organizer):
        """Test login with correct credentials succeeds."""
        response = client.post(
            '/api/auth/login',
            data=json.dumps({
                'username': 'organizer',
                'password': 'password123'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'token' in data
        assert data['user']['username'] == 'organizer'

    def test_login_invalid_password(self, client, sample_organizer):
        """Test login with wrong password fails."""
        response = client.post(
            '/api/auth/login',
            data=json.dumps({
                'username': 'organizer',
                'password': 'wrongpassword'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 401

    def test_login_invalid_username(self, client):
        """Test login with non-existent username fails."""
        response = client.post(
            '/api/auth/login',
            data=json.dumps({
                'username': 'nonexistent',
                'password': 'password123'
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 401

    def test_get_current_user(self, client, organizer_token):
        """Test getting current user info."""
        response = client.get(
            '/api/auth/me',
            headers={'Authorization': f'Bearer {organizer_token}'}
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['username'] == 'organizer'

    def test_get_current_user_no_token(self, client):
        """Test getting user info without token fails."""
        response = client.get('/api/auth/me')
        
        assert response.status_code == 401

    def test_get_current_user_expired_token(self, client, expired_token):
        """Test getting user info with expired token fails."""
        response = client.get(
            '/api/auth/me',
            headers={'Authorization': f'Bearer {expired_token}'}
        )
        
        assert response.status_code == 401

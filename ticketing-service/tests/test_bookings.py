"""
Unit tests for Ticketing Service endpoints.

This module contains comprehensive tests for:
- Booking CRUD operations
- Authorization checks
- Error handling
"""

import pytest
import json
from unittest.mock import patch, MagicMock

from app.models import Booking


class TestHealthEndpoint:
    """Tests for health check endpoint."""

    def test_health_check(self, client):
        """Test that health check returns healthy status."""
        response = client.get('/health')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert data['service'] == 'ticketing-service'


class TestListBookings:
    """Tests for GET /api/bookings endpoint."""

    def test_list_bookings_unauthorized(self, client):
        """Test listing bookings without authentication returns 401."""
        response = client.get('/api/bookings')
        
        assert response.status_code == 401

    def test_list_bookings_empty(self, client, user_token):
        """Test listing bookings when database is empty."""
        response = client.get(
            '/api/bookings',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'bookings' in data
        assert data['bookings'] == []
        assert data['total'] == 0

    def test_list_bookings_with_data(self, client, user_token, sample_booking):
        """Test listing bookings with sample data."""
        response = client.get(
            '/api/bookings',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data['bookings']) == 1
        assert data['bookings'][0]['ticket_count'] == 2


class TestGetBooking:
    """Tests for GET /api/bookings/<id> endpoint."""

    def test_get_booking_unauthorized(self, client, sample_booking):
        """Test getting booking without authentication returns 401."""
        response = client.get(f'/api/bookings/{sample_booking.id}')
        
        assert response.status_code == 401

    def test_get_booking_success(self, client, user_token, sample_booking):
        """Test getting a single booking by ID."""
        response = client.get(
            f'/api/bookings/{sample_booking.id}',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['ticket_count'] == 2
        assert data['status'] == 'confirmed'

    def test_get_booking_not_found(self, client, user_token):
        """Test getting non-existent booking returns 404."""
        response = client.get(
            '/api/bookings/99999',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data


class TestCreateBooking:
    """Tests for POST /api/bookings endpoint."""

    def test_create_booking_unauthorized(self, client):
        """Test creating booking without authentication returns 401."""
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 1,
                'ticket_count': 2
            }),
            content_type='application/json'
        )
        
        assert response.status_code == 401

    @patch('app.routes.bookings.requests.get')
    @patch('app.routes.bookings.requests.put')
    def test_create_booking_success(self, mock_reserve, mock_get, client, user_token, db_session):
        """Test creating a booking successfully."""
        # Mock Event Service responses
        mock_get.return_value = MagicMock(
            status_code=200,
            json=lambda: {
                'id': 1,
                'title': 'Test Concert',
                'location': 'Test Venue',
                'event_date': '2026-12-01T19:00:00',
                'available_tickets': 100,
                'price': 50.00
            }
        )
        mock_reserve.return_value = MagicMock(status_code=200)
        
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 1,
                'ticket_count': 2
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['ticket_count'] == 2
        assert float(data['total_price']) == 100.00
        assert data['status'] == 'confirmed'

    def test_create_booking_missing_event_id(self, client, user_token):
        """Test creating booking without event_id returns 400."""
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'ticket_count': 2
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 400

    def test_create_booking_missing_ticket_count(self, client, user_token):
        """Test creating booking without ticket_count returns 400."""
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 1
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 400

    def test_create_booking_invalid_ticket_count(self, client, user_token):
        """Test creating booking with invalid ticket count returns 400."""
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 1,
                'ticket_count': -1
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 400

    def test_create_booking_too_many_tickets(self, client, user_token):
        """Test creating booking with more than 10 tickets returns 400."""
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 1,
                'ticket_count': 15
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 400

    @patch('app.routes.bookings.requests.get')
    def test_create_booking_event_not_found(self, mock_get, client, user_token):
        """Test creating booking for non-existent event returns 404."""
        mock_get.return_value = MagicMock(
            status_code=404
        )
        
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 999,
                'ticket_count': 2
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 404

    @patch('app.routes.bookings.requests.get')
    def test_create_booking_not_enough_tickets(self, mock_get, client, user_token):
        """Test creating booking when not enough tickets available."""
        mock_get.return_value = MagicMock(
            status_code=200,
            json=lambda: {
                'id': 1,
                'available_tickets': 1,
                'price': 50.00,
                'event_date': '2026-12-01T19:00:00'
            }
        )
        
        response = client.post(
            '/api/bookings',
            data=json.dumps({
                'event_id': 1,
                'ticket_count': 5
            }),
            content_type='application/json',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data


class TestCancelBooking:
    """Tests for POST /api/bookings/<id>/cancel endpoint."""

    def test_cancel_booking_unauthorized(self, client, sample_booking):
        """Test cancelling booking without authentication returns 401."""
        response = client.post(f'/api/bookings/{sample_booking.id}/cancel')
        
        assert response.status_code == 401

    @patch('app.routes.bookings.requests.put')
    def test_cancel_booking_success(self, mock_release, client, user_token, sample_booking):
        """Test cancelling a booking successfully."""
        mock_release.return_value = MagicMock(status_code=200)
        
        response = client.post(
            f'/api/bookings/{sample_booking.id}/cancel',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'cancelled'

    def test_cancel_booking_not_found(self, client, user_token):
        """Test cancelling non-existent booking returns 404."""
        response = client.post(
            '/api/bookings/99999/cancel',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 404

    @patch('app.routes.bookings.requests.put')
    def test_cancel_already_cancelled(self, mock_release, client, user_token, app, db_session):
        """Test cancelling already cancelled booking returns 400."""
        # First cancel the booking
        with app.app_context():
            booking = Booking.query.get(1)
            booking.status = 'cancelled'
            db_session.commit()
        
        response = client.post(
            '/api/bookings/1/cancel',
            headers={'Authorization': f'Bearer {user_token}'}
        )
        
        assert response.status_code == 400


class TestGetBookingByConfirmation:
    """Tests for GET /api/bookings/confirmation/<code> endpoint."""

    def test_get_booking_by_confirmation_success(self, client, sample_booking):
        """Test getting booking by confirmation code."""
        response = client.get(
            f'/api/bookings/confirmation/{sample_booking.confirmation_code}'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['confirmation_code'] == sample_booking.confirmation_code

    def test_get_booking_by_confirmation_not_found(self, client):
        """Test getting booking with invalid confirmation code."""
        response = client.get('/api/bookings/confirmation/INVALID')
        
        assert response.status_code == 404

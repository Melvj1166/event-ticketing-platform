"""
Booking routes for the Ticketing Service.

This module contains all API endpoints for booking management:
- GET /api/bookings - List user's bookings
- POST /api/bookings - Create new booking
- GET /api/bookings/<id> - Get booking details
- POST /api/bookings/<id>/cancel - Cancel a booking
"""

import jwt
import requests
from datetime import datetime
from functools import wraps
from flask import Blueprint, request, jsonify, current_app, g

from ..models import db, Booking
from ..services.notification import get_mq_service

# Create Blueprint for booking routes
bookings_bp = Blueprint('bookings', __name__, url_prefix='/api/bookings')


def token_required(f):
    """
    Decorator to require valid JWT token for protected routes.
    
    Extracts token from Authorization header and verifies it.
    Sets current user in g object for use in route handlers.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Check for Bearer token in Authorization header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]

        if not token:
            return jsonify({'error': 'Token is missing'}), 401

        try:
            # Decode JWT token
            data = jwt.decode(
                token,
                current_app.config['JWT_SECRET_KEY'],
                algorithms=['HS256']
            )
            
            # Store user info in g
            g.current_user_id = data['user_id']
            g.current_user_email = data.get('email', '')
            g.current_user_name = data.get('username', '')

        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401

        return f(*args, **kwargs)

    return decorated


@bookings_bp.route('', methods=['GET'])
@token_required
def list_bookings():
    """
    List all bookings for the current user.
    
    Query Parameters:
        status (str): Filter by booking status
    
    Returns:
        JSON: List of bookings with status 200
    """
    # Start with query for current user's bookings
    query = Booking.query.filter_by(user_id=g.current_user_id)

    # Apply optional status filter
    status = request.args.get('status')
    if status:
        query = query.filter(Booking.status == status)

    # Order by creation date (newest first)
    bookings = query.order_by(Booking.created_at.desc()).all()

    return jsonify({
        'bookings': [booking.to_dict() for booking in bookings],
        'total': len(bookings)
    }), 200


@bookings_bp.route('/<int:booking_id>', methods=['GET'])
@token_required
def get_booking(booking_id):
    """
    Get a single booking by ID.
    
    Args:
        booking_id (int): ID of the booking to retrieve
    
    Returns:
        JSON: Booking details with status 200, or error with status 404/403
    """
    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    # Check if user owns this booking
    if booking.user_id != g.current_user_id:
        return jsonify({'error': 'Not authorized to view this booking'}), 403

    return jsonify(booking.to_dict()), 200


@bookings_bp.route('', methods=['POST'])
@token_required
def create_booking():
    """
    Create a new booking.
    
    Request Body:
        event_id (int): ID of the event to book (required)
        ticket_count (int): Number of tickets (required)
    
    Returns:
        JSON: Created booking with status 201, or error with status 400/404
    """
    data = request.get_json()

    # Validate required fields
    if 'event_id' not in data:
        return jsonify({'error': 'event_id is required'}), 400
    
    if 'ticket_count' not in data:
        return jsonify({'error': 'ticket_count is required'}), 400

    event_id = data['event_id']
    ticket_count = data['ticket_count']

    # Validate ticket count
    if ticket_count <= 0:
        return jsonify({'error': 'ticket_count must be greater than 0'}), 400
    
    if ticket_count > 10:
        return jsonify({'error': 'Maximum 10 tickets per booking'}), 400

    # Get event details from Event Service
    event_service_url = current_app.config['EVENT_SERVICE_URL']
    try:
        response = requests.get(
            f'{event_service_url}/api/events/{event_id}',
            timeout=5
        )
        
        if response.status_code == 404:
            return jsonify({'error': 'Event not found'}), 404
        
        event_data = response.json()
        
    except requests.RequestException as e:
        current_app.logger.error(f"Error fetching event: {e}")
        return jsonify({'error': 'Unable to verify event availability'}), 500

    # Check available tickets
    available_tickets = event_data.get('available_tickets', 0)
    if available_tickets < ticket_count:
        return jsonify({
            'error': 'Not enough tickets available',
            'available': available_tickets,
            'requested': ticket_count
        }), 400

    # Check if event date has passed
    event_date = datetime.fromisoformat(event_data['event_date'].replace('Z', '+00:00'))
    if event_date < datetime.utcnow():
        return jsonify({'error': 'Cannot book tickets for past events'}), 400

    # Calculate total price
    price = float(event_data['price'])
    total_price = price * ticket_count

    # Reserve tickets in Event Service
    try:
        reserve_response = requests.put(
            f'{event_service_url}/api/events/{event_id}/reserve',
            json={'ticket_count': ticket_count},
            timeout=5
        )
        
        if reserve_response.status_code != 200:
            return jsonify({'error': 'Failed to reserve tickets'}), 500
            
    except requests.RequestException as e:
        current_app.logger.error(f"Error reserving tickets: {e}")
        return jsonify({'error': 'Unable to reserve tickets'}), 500

    # Create booking
    booking = Booking(
        event_id=event_id,
        user_id=g.current_user_id,
        user_email=g.current_user_email,
        user_name=g.current_user_name,
        ticket_count=ticket_count,
        total_price=total_price,
        status='confirmed'
    )

    # Save to database
    db.session.add(booking)
    db.session.commit()

    # Publish notification to RabbitMQ
    try:
        mq_service = get_mq_service()
        mq_service.publish_booking_notification({
            'booking_id': booking.id,
            'event_id': event_id,
            'event_title': event_data['title'],
            'user_email': g.current_user_email,
            'user_name': g.current_user_name,
            'ticket_count': ticket_count,
            'total_price': total_price,
            'confirmation_code': booking.confirmation_code
        })
    except Exception as e:
        current_app.logger.warning(f"Failed to publish notification: {e}")

    # Include event details in response
    booking_dict = booking.to_dict()
    booking_dict['event'] = {
        'title': event_data['title'],
        'location': event_data['location'],
        'event_date': event_data['event_date']
    }

    return jsonify(booking_dict), 201


@bookings_bp.route('/<int:booking_id>/cancel', methods=['POST'])
@token_required
def cancel_booking(booking_id):
    """
    Cancel a booking.
    
    Args:
        booking_id (int): ID of the booking to cancel
    
    Returns:
        JSON: Cancelled booking with status 200, or error with status 404/403
    """
    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    # Check if user owns this booking
    if booking.user_id != g.current_user_id:
        return jsonify({'error': 'Not authorized to cancel this booking'}), 403

    # Check if booking can be cancelled
    if booking.status == 'cancelled':
        return jsonify({'error': 'Booking is already cancelled'}), 400

    # Release tickets in Event Service
    event_service_url = current_app.config['EVENT_SERVICE_URL']
    try:
        response = requests.put(
            f'{event_service_url}/api/events/{booking.event_id}/release',
            json={'ticket_count': booking.ticket_count},
            timeout=5
        )
        
        if response.status_code != 200:
            return jsonify({'error': 'Failed to release tickets'}), 500
            
    except requests.RequestException as e:
        current_app.logger.error(f"Error releasing tickets: {e}")
        return jsonify({'error': 'Unable to release tickets'}), 500

    # Update booking status
    booking.status = 'cancelled'
    booking.updated_at = datetime.utcnow()

    # Save to database
    db.session.commit()

    # Publish cancellation notification
    try:
        mq_service = get_mq_service()
        mq_service.publish_booking_notification({
            'booking_id': booking.id,
            'event_id': booking.event_id,
            'user_email': booking.user_email,
            'user_name': booking.user_name,
            'ticket_count': booking.ticket_count,
            'action': 'cancelled',
            'confirmation_code': booking.confirmation_code
        })
    except Exception as e:
        current_app.logger.warning(f"Failed to publish notification: {e}")

    return jsonify(booking.to_dict()), 200


@bookings_bp.route('/confirmation/<confirmation_code>', methods=['GET'])
def get_booking_by_confirmation(confirmation_code):
    """
    Get a booking by confirmation code.
    
    Args:
        confirmation_code (str): The confirmation code
    
    Returns:
        JSON: Booking details with status 200, or error with status 404
    """
    booking = Booking.query.filter_by(confirmation_code=confirmation_code).first()

    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    return jsonify(booking.to_dict()), 200

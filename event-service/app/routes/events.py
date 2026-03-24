"""
Event routes for the Event Service.

This module contains all API endpoints for event management:
- GET /api/events - List all events
- GET /api/events/<id> - Get single event
- POST /api/events - Create new event
- PUT /api/events/<id> - Update event
- DELETE /api/events/<id> - Delete event
"""

import os
import jwt
import uuid
from datetime import datetime
from functools import wraps
from flask import Blueprint, request, jsonify, current_app, g
from werkzeug.utils import secure_filename

from ..models import db, Event, User

# Create Blueprint for event routes
events_bp = Blueprint('events', __name__, url_prefix='/api/events')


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
            
            # Get current user from database
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'error': 'User not found'}), 401
            
            g.current_user = current_user

        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401

        return f(*args, **kwargs)

    return decorated


def organizer_required(f):
    """
    Decorator to require organizer role for protected routes.
    
    Must be used after @token_required decorator.
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        if g.current_user.role != 'organizer':
            return jsonify({'error': 'Organizer role required'}), 403
        return f(*args, **kwargs)
    return decorated


@events_bp.route('', methods=['GET'])
def list_events():
    """
    List all available events.
    
    Query Parameters:
        category (str): Filter by event category
        date_from (str): Filter events from this date
        date_to (str): Filter events until this date
    
    Returns:
        JSON: List of events with status 200
    """
    # Start with query for upcoming events with available tickets
    query = Event.query.filter(
        Event.available_tickets > 0,
        Event.event_date > datetime.utcnow()
    )

    # Apply optional filters
    category = request.args.get('category')
    if category:
        query = query.filter(Event.category == category)

    date_from = request.args.get('date_from')
    if date_from:
        try:
            from_date = datetime.fromisoformat(date_from)
            query = query.filter(Event.event_date >= from_date)
        except ValueError:
            pass
            
    # Add organizer_id filter
    organizer_id = request.args.get('organizer_id')
    if organizer_id:
        try:
            query = query.filter(Event.organizer_id == int(organizer_id))
        except ValueError:
            pass

    date_to = request.args.get('date_to')
    if date_to:
        try:
            to_date = datetime.fromisoformat(date_to)
            query = query.filter(Event.event_date <= to_date)
        except ValueError:
            pass

    # Order by event date
    events = query.order_by(Event.event_date.asc()).all()

    return jsonify({
        'events': [event.to_dict() for event in events],
        'total': len(events)
    }), 200


@events_bp.route('/<int:event_id>', methods=['GET'])
def get_event(event_id):
    """
    Get a single event by ID.
    
    Args:
        event_id (int): ID of the event to retrieve
    
    Returns:
        JSON: Event details with status 200, or error with status 404
    """
    event = Event.query.get(event_id)

    if not event:
        return jsonify({'error': 'Event not found'}), 404

    return jsonify(event.to_dict()), 200


@events_bp.route('', methods=['POST'])
@token_required
@organizer_required
def create_event():
    """
    Create a new event (organizer only).
    Accepts JSON or multipart/form-data for file uploads.
    """
    is_json = request.is_json
    
    if is_json:
        data = request.get_json()
        image_file = None
    else:
        # Form Data
        data = request.form.to_dict()
        image_file = request.files.get('image')

    # Convert numeric fields safely (applies to both JSON string payloads and Form Data)
    try:
        if 'total_tickets' in data:
            data['total_tickets'] = int(data['total_tickets'])
        if 'price' in data:
            data['price'] = float(data['price'])
    except ValueError:
         return jsonify({'error': 'total_tickets and price must be valid numbers'}), 400

    # Validate required fields
    required_fields = ['title', 'location', 'event_date', 'total_tickets', 'price']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Missing required field: {field}'}), 400

    # Parse event date
    try:
        event_date = datetime.fromisoformat(data['event_date'].replace('Z', '+00:00'))
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use ISO format.'}), 400

    # Validate ticket count
    if data['total_tickets'] <= 0:
        return jsonify({'error': 'total_tickets must be greater than 0'}), 400

    # Validate price
    if data['price'] < 0:
        return jsonify({'error': 'price must be positive'}), 400

    image_url = data.get('image_url')

    # Process File Upload
    if image_file and getattr(image_file, 'filename', None):
        # Check extensions
        allowed_extensions = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
        ext = image_file.filename.rsplit('.', 1)[1].lower() if '.' in image_file.filename else ''
        if ext not in allowed_extensions:
             return jsonify({'error': 'Invalid image extension'}), 400
        
        filename = secure_filename(f"{uuid.uuid4().hex}_{image_file.filename}")
        # Default fallback to app/static/uploads if not in config
        default_upload_dir = os.path.join(current_app.root_path, 'static', 'uploads')
        upload_folder = current_app.config.get('UPLOAD_FOLDER', default_upload_dir)
        
        # Ensure directory exists
        os.makedirs(upload_folder, exist_ok=True)
        
        # Save file
        image_file.save(os.path.join(upload_folder, filename))
        
        # Set URL for database access
        image_url = f"/static/uploads/{filename}"

    # Create new event
    event = Event(
        title=data['title'],
        description=data.get('description', ''),
        location=data['location'],
        event_date=event_date,
        total_tickets=data['total_tickets'],
        available_tickets=data['total_tickets'],
        price=data['price'],
        organizer_id=g.current_user.id,
        image_url=image_url,
        category=data.get('category')
    )

    # Save to database
    db.session.add(event)
    db.session.commit()

    return jsonify(event.to_dict()), 201


@events_bp.route('/<int:event_id>', methods=['PUT'])
@token_required
@organizer_required
def update_event(event_id):
    """
    Update an existing event (organizer only).
    
    Args:
        event_id (int): ID of the event to update
    
    Request Body:
        title (str): Event title
        description (str): Event description
        location (str): Event location
        event_date (str): ISO format datetime
        total_tickets (int): Total tickets (only increases allowed)
        price (float): Price per ticket
        category (str): Event category
        image_url (str): URL to event image
    
    Returns:
        JSON: Updated event with status 200, or error with status 404/403
    """
    event = Event.query.get(event_id)

    if not event:
        return jsonify({'error': 'Event not found'}), 404

    # Check if organizer owns this event
    if event.organizer_id != g.current_user.id:
        return jsonify({'error': 'Not authorized to update this event'}), 403

    data = request.get_json()

    # Update fields if provided
    if 'title' in data:
        event.title = data['title']
    if 'description' in data:
        event.description = data['description']
    if 'location' in data:
        event.location = data['location']
    if 'event_date' in data:
        try:
            event.event_date = datetime.fromisoformat(data['event_date'].replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400
    if 'price' in data:
        if data['price'] < 0:
            return jsonify({'error': 'price must be positive'}), 400
        event.price = data['price']
    if 'category' in data:
        event.category = data['category']
    if 'image_url' in data:
        event.image_url = data['image_url']

    # Handle ticket count updates (only allow increases)
    if 'total_tickets' in data:
        new_total = data['total_tickets']
        if new_total < event.total_tickets:
            return jsonify({'error': 'Cannot reduce total tickets'}), 400
        if new_total > event.total_tickets:
            # Increase available tickets by the difference
            difference = new_total - event.total_tickets
            event.total_tickets = new_total
            event.available_tickets = event.available_tickets + difference

    # Update timestamp
    event.updated_at = datetime.utcnow()

    # Save to database
    db.session.commit()

    return jsonify(event.to_dict()), 200


@events_bp.route('/<int:event_id>', methods=['DELETE'])
@token_required
@organizer_required
def delete_event(event_id):
    """
    Delete an event (organizer only).
    
    Args:
        event_id (int): ID of the event to delete
    
    Returns:
        JSON: Success message with status 200, or error with status 404/403
    """
    event = Event.query.get(event_id)

    if not event:
        return jsonify({'error': 'Event not found'}), 404

    # Check if organizer owns this event
    if event.organizer_id != g.current_user.id:
        return jsonify({'error': 'Not authorized to delete this event'}), 403

    # Delete from database
    db.session.delete(event)
    db.session.commit()

    return jsonify({'message': 'Event deleted successfully'}), 200


@events_bp.route('/<int:event_id>/reserve', methods=['PUT'])
def reserve_tickets(event_id):
    """
    Reserve tickets for an event (called by Ticketing Service).
    
    Args:
        event_id (int): ID of the event
    
    Request Body:
        ticket_count (int): Number of tickets to reserve
    
    Returns:
        JSON: Updated event with status 200, or error with status 400/404
    """
    event = Event.query.get(event_id)

    if not event:
        return jsonify({'error': 'Event not found'}), 404

    data = request.get_json()
    ticket_count = data.get('ticket_count', 0)

    if ticket_count <= 0:
        return jsonify({'error': 'Invalid ticket count'}), 400

    if event.available_tickets < ticket_count:
        return jsonify({
            'error': 'Not enough tickets available',
            'available': event.available_tickets,
            'requested': ticket_count
        }), 400

    # Reserve tickets
    event.available_tickets = event.available_tickets - ticket_count
    event.updated_at = datetime.utcnow()

    db.session.commit()

    return jsonify(event.to_dict()), 200


@events_bp.route('/<int:event_id>/release', methods=['PUT'])
def release_tickets(event_id):
    """
    Release reserved tickets (called by Ticketing Service on cancellation).
    
    Args:
        event_id (int): ID of the event
    
    Request Body:
        ticket_count (int): Number of tickets to release
    
    Returns:
        JSON: Updated event with status 200, or error with status 400/404
    """
    event = Event.query.get(event_id)

    if not event:
        return jsonify({'error': 'Event not found'}), 404

    data = request.get_json()
    ticket_count = data.get('ticket_count', 0)

    if ticket_count <= 0:
        return jsonify({'error': 'Invalid ticket count'}), 400

    # Release tickets (cap at total_tickets)
    new_available = min(
        event.available_tickets + ticket_count,
        event.total_tickets
    )
    event.available_tickets = new_available
    event.updated_at = datetime.utcnow()

    db.session.commit()

    return jsonify(event.to_dict()), 200

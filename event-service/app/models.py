"""
Database models for the Event Service.

This module defines the SQLAlchemy models for events and users.
"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

# Initialize SQLAlchemy - will be configured in app factory
db = SQLAlchemy()


class User(db.Model):
    """
    User model for authentication.
    
    Attributes:
        id: Primary key
        username: Unique username for login
        email: User's email address
        password_hash: Hashed password
        role: User role (organizer or attendee)
        created_at: Account creation timestamp
    """
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='attendee')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship to events (for organizers)
    events = db.relationship('Event', backref='organizer', lazy=True)

    def to_dict(self):
        """Convert user to dictionary representation."""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Event(db.Model):
    """
    Event model representing events available for ticketing.
    
    Attributes:
        id: Primary key
        title: Event title
        description: Detailed event description
        location: Event location
        event_date: Date and time of the event
        total_tickets: Total available tickets
        available_tickets: Remaining available tickets
        price: Price per ticket
        organizer_id: Foreign key to User (organizer)
        image_url: URL to event image
        category: Event category (music, sports, tech, etc.)
        created_at: Creation timestamp
        updated_at: Last update timestamp
    """
    __tablename__ = 'events'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    location = db.Column(db.String(255), nullable=False)
    event_date = db.Column(db.DateTime, nullable=False)
    total_tickets = db.Column(db.Integer, nullable=False)
    available_tickets = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    image_url = db.Column(db.String(500))
    category = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """Convert event to dictionary representation."""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'location': self.location,
            'event_date': self.event_date.isoformat() if self.event_date else None,
            'total_tickets': self.total_tickets,
            'available_tickets': self.available_tickets,
            'price': float(self.price) if self.price else 0,
            'organizer_id': self.organizer_id,
            'image_url': self.image_url,
            'category': self.category,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

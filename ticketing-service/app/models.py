"""
Database models for the Ticketing Service.

This module defines the SQLAlchemy models for bookings.
"""

from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
import random
import string

# Initialize SQLAlchemy - will be configured in app factory
db = SQLAlchemy()


def generate_confirmation_code():
    """Generate a unique confirmation code for bookings."""
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))


class Booking(db.Model):
    """
    Booking model representing ticket bookings.
    
    Attributes:
        id: Primary key
        event_id: Foreign key to Event (stored as integer, not ORM relationship)
        user_id: User who made the booking
        user_email: User's email for notifications
        ticket_count: Number of tickets booked
        total_price: Total price for the booking
        status: Booking status (confirmed, cancelled, etc.)
        confirmation_code: Unique confirmation code
        created_at: Creation timestamp
        updated_at: Last update timestamp
    """
    __tablename__ = 'bookings'

    id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.Integer, nullable=False)
    user_id = db.Column(db.Integer, nullable=False)
    user_email = db.Column(db.String(255), nullable=False)
    user_name = db.Column(db.String(255), nullable=False)
    ticket_count = db.Column(db.Integer, nullable=False, default=1)
    total_price = db.Column(db.Numeric(10, 2), nullable=False)
    status = db.Column(db.String(50), nullable=False, default='confirmed')
    confirmation_code = db.Column(db.String(50), unique=True, nullable=False, 
                                  default=generate_confirmation_code)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        """Convert booking to dictionary representation."""
        return {
            'id': self.id,
            'event_id': self.event_id,
            'user_id': self.user_id,
            'user_email': self.user_email,
            'user_name': self.user_name,
            'ticket_count': self.ticket_count,
            'total_price': float(self.total_price) if self.total_price else 0,
            'status': self.status,
            'confirmation_code': self.confirmation_code,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

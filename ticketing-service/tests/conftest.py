"""
Pytest configuration and fixtures for Ticketing Service tests.

This module provides reusable test fixtures including:
- Flask test client
- Database session
- Sample data
- Authentication tokens
"""

import pytest
import jwt
from datetime import datetime, timedelta

from app import create_app
from app.models import db, Booking


@pytest.fixture(scope='session')
def app():
    """
    Create Flask application for testing.
    
    Uses in-memory SQLite database for fast tests.
    """
    app = create_app('testing')
    
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()


@pytest.fixture
def client(app):
    """Flask test client for making HTTP requests."""
    return app.test_client()


@pytest.fixture
def db_session(app):
    """Database session for direct database operations."""
    with app.app_context():
        yield db.session


@pytest.fixture
def sample_user(app, db_session):
    """Create a sample user for testing."""
    with app.app_context():
        # Since we don't have auth in ticketing service, we simulate user data
        # This user_id would normally come from the JWT token
        yield {
            'id': 1,
            'email': 'testuser@test.com',
            'username': 'testuser'
        }


@pytest.fixture
def user_token(app):
    """Generate JWT token for testing."""
    token = jwt.encode(
        {
            'user_id': 1,
            'username': 'testuser',
            'email': 'testuser@test.com',
            'exp': datetime.utcnow() + timedelta(hours=1)
        },
        app.config['JWT_SECRET_KEY'],
        algorithm='HS256'
    )
    return token


@pytest.fixture
def sample_booking(app, db_session):
    """Create a sample booking."""
    with app.app_context():
        booking = Booking(
            event_id=1,
            user_id=1,
            user_email='testuser@test.com',
            user_name='Test User',
            ticket_count=2,
            total_price=100.00,
            status='confirmed'
        )
        db_session.add(booking)
        db_session.commit()
        db_session.refresh(booking)
        
        yield booking
        
        # Cleanup
        db_session.delete(booking)
        db_session.commit()


@pytest.fixture
def expired_token(app):
    """Generate expired JWT token."""
    token = jwt.encode(
        {
            'user_id': 1,
            'username': 'testuser',
            'email': 'testuser@test.com',
            'exp': datetime.utcnow() - timedelta(hours=1)  # Expired
        },
        app.config['JWT_SECRET_KEY'],
        algorithm='HS256'
    )
    return token

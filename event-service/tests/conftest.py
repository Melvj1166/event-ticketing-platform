"""
Pytest configuration and fixtures for Event Service tests.

This module provides reusable test fixtures including:
- Flask test client
- Database session
- Sample data
- Authentication tokens
"""

import pytest
import jwt
import bcrypt
from datetime import datetime, timedelta

from app import create_app
from app.models import db, User, Event


@pytest.fixture(scope='session')
def app():
    """
    Create Flask application for testing.

    Uses in-memory SQLite database for fast tests.
    The app context is pushed for the entire session so all
    fixtures and the test client share one context/session.
    """
    app = create_app('testing')

    ctx = app.app_context()
    ctx.push()

    db.create_all()

    yield app

    db.drop_all()
    ctx.pop()


@pytest.fixture
def client(app):
    """Flask test client for making HTTP requests."""
    return app.test_client()


@pytest.fixture(scope='session')
def db_session(app):
    """Database session for direct database operations."""
    return db.session


@pytest.fixture(scope='session')
def sample_organizer(db_session):
    """Create a sample organizer user."""
    password_hash = bcrypt.hashpw(
        b'password123',
        bcrypt.gensalt()
    ).decode('utf-8')

    user = User(
        username='organizer',
        email='organizer@test.com',
        password_hash=password_hash,
        role='organizer'
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    yield user

    # Cleanup: delete any events owned by this user first to avoid FK issues
    db_session.query(Event).filter_by(organizer_id=user.id).delete()
    db_session.commit()

    user_to_delete = db_session.get(User, user.id)
    if user_to_delete:
        db_session.delete(user_to_delete)
        db_session.commit()


@pytest.fixture(scope='session')
def sample_attendee(db_session):
    """Create a sample attendee user."""
    password_hash = bcrypt.hashpw(
        b'password123',
        bcrypt.gensalt()
    ).decode('utf-8')

    user = User(
        username='attendee',
        email='attendee@test.com',
        password_hash=password_hash,
        role='attendee'
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    yield user

    user_to_delete = db_session.get(User, user.id)
    if user_to_delete:
        db_session.delete(user_to_delete)
        db_session.commit()


@pytest.fixture(scope='session')
def organizer_token(app, sample_organizer):
    """Generate JWT token for organizer user."""
    token = jwt.encode(
        {
            'user_id': sample_organizer.id,
            'username': sample_organizer.username,
            'role': sample_organizer.role,
            'exp': datetime.utcnow() + timedelta(hours=1)
        },
        app.config['JWT_SECRET_KEY'],
        algorithm='HS256'
    )
    return token


@pytest.fixture(scope='session')
def attendee_token(app, sample_attendee):
    """Generate JWT token for attendee user."""
    token = jwt.encode(
        {
            'user_id': sample_attendee.id,
            'username': sample_attendee.username,
            'role': sample_attendee.role,
            'exp': datetime.utcnow() + timedelta(hours=1)
        },
        app.config['JWT_SECRET_KEY'],
        algorithm='HS256'
    )
    return token


@pytest.fixture
def sample_event(db_session, sample_organizer):
    """Create a sample event with a fresh state for each test."""
    event = Event(
        title='Test Concert',
        description='A test concert event',
        location='Test Venue',
        event_date=datetime(2026, 6, 15, 19, 0),
        total_tickets=100,
        available_tickets=100,
        price=50.00,
        organizer_id=sample_organizer.id,
        category='music'
    )
    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)

    yield event

    # Cleanup: re-fetch by ID so we don't use a stale/detached object
    event_to_delete = db_session.get(Event, event.id)
    if event_to_delete:
        db_session.delete(event_to_delete)
        db_session.commit()


@pytest.fixture(scope='session')
def expired_token(app, sample_organizer):
    """Generate expired JWT token."""
    token = jwt.encode(
        {
            'user_id': sample_organizer.id,
            'username': sample_organizer.username,
            'role': sample_organizer.role,
            'exp': datetime.utcnow() - timedelta(hours=1)  # Expired
        },
        app.config['JWT_SECRET_KEY'],
        algorithm='HS256'
    )
    return token

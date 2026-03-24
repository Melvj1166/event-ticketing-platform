"""
Main entry point for the Ticketing Service.

This module starts the Flask application using gunicorn WSGI server.
"""

import os
from app import create_app

# Create application instance based on environment
app = create_app(os.getenv('FLASK_ENV', 'development'))

if __name__ == '__main__':
    # Run with gunicorn in production
    # Usage: gunicorn --bind 0.0.0.0:5002 "main:app"
    pass

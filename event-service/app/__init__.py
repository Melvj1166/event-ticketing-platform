"""
Flask application factory for the Event Service.

This module creates and configures the Flask application instance,
including database initialization and blueprint registration.
"""

import os
import logging
from flask import Flask, jsonify

from .models import db
from .config import config_by_name


def create_app(config_name: str = None) -> Flask:
    """
    Create and configure the Flask application.
    
    Args:
        config_name: Name of the configuration to use (development, production, testing)
    
    Returns:
        Flask: Configured Flask application instance
    """
    # Get configuration name from environment or use default
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')
    
    # Create Flask app. Serve static files from the configured directory.
    app = Flask(__name__, static_url_path='/static', static_folder='static')
    
    # Load configuration
    app.config.from_object(config_by_name.get(config_name, config_by_name['default']))
    
    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Initialize extensions
    db.init_app(app)
    
    # Register blueprints
    from .routes.events import events_bp
    from .routes.auth import auth_bp
    
    app.register_blueprint(events_bp)
    app.register_blueprint(auth_bp)
    
    # Health check endpoint
    @app.route('/health', methods=['GET'])
    def health_check():
        """Health check endpoint for container orchestration."""
        return jsonify({
            'status': 'healthy',
            'service': 'event-service'
        }), 200
    
    # API docs endpoint (simple JSON)
    @app.route('/apidocs', methods=['GET'])
    def api_docs():
        """Simple API documentation endpoint."""
        return jsonify({
            'title': 'Event Service API',
            'version': '1.0.0',
            'description': 'API for managing events and ticketing',
            'endpoints': {
                'events': '/api/events',
                'auth': '/api/auth'
            }
        }), 200
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Resource not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    # Create database tables
    try:
        with app.app_context():
            db.create_all()
    except Exception as e:
        logging.getLogger(__name__).warning(f"Failed to create tables (might be a race condition): {e}")
    
    return app


# Application instance for gunicorn
app = create_app()


if __name__ == '__main__':
    # Run development server
    application = create_app('development')
    application.run(host='0.0.0.0', port=5001, debug=True)

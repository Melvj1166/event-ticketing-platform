# Routes package initialization
from .events import events_bp
from .auth import auth_bp

__all__ = ['events_bp', 'auth_bp']

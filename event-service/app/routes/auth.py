"""
Authentication routes for the Event Service.

This module contains API endpoints for user authentication:
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login and get JWT token
- GET /api/auth/me - Get current user info
"""

import jwt
import bcrypt
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app

from ..models import db, User

# Create Blueprint for auth routes
auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register a new user.
    
    Request Body:
        username (str): Unique username (required)
        email (str): User's email (required)
        password (str): User's password (required)
        role (str): User role - 'organizer' or 'attendee' (optional, default: attendee)
    
    Returns:
        JSON: Created user with status 201, or error with status 400/409
    """
    data = request.get_json()

    # Validate required fields
    required_fields = ['username', 'email', 'password']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Missing required field: {field}'}), 400

    # Check if username already exists
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 409

    # Check if email already exists
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 409

    # Validate role
    role = data.get('role', 'attendee')
    if role not in ['organizer', 'attendee']:
        return jsonify({'error': 'Invalid role. Must be organizer or attendee'}), 400

    # Hash password
    password_hash = bcrypt.hashpw(
        data['password'].encode('utf-8'),
        bcrypt.gensalt()
    ).decode('utf-8')

    # Create new user
    user = User(
        username=data['username'],
        email=data['email'],
        password_hash=password_hash,
        role=role
    )

    # Save to database
    db.session.add(user)
    db.session.commit()

    return jsonify({
        'message': 'User registered successfully',
        'user': user.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login and get JWT token.
    
    Request Body:
        username (str): User's username (required)
        password (str): User's password (required)
    
    Returns:
        JSON: JWT token with status 200, or error with status 401
    """
    data = request.get_json()

    # Validate required fields
    if not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Username and password are required'}), 400

    # Find user by username
    user = User.query.filter_by(username=data['username']).first()

    if not user:
        return jsonify({'error': 'Invalid username or password'}), 401

    # Verify password
    if not bcrypt.checkpw(
        data['password'].encode('utf-8'),
        user.password_hash.encode('utf-8')
    ):
        return jsonify({'error': 'Invalid username or password'}), 401

    # Generate JWT token
    token = jwt.encode(
        {
            'user_id': user.id,
            'username': user.username,
            'role': user.role,
            'exp': datetime.utcnow() + current_app.config['JWT_ACCESS_TOKEN_EXPIRES']
        },
        current_app.config['JWT_SECRET_KEY'],
        algorithm='HS256'
    )

    return jsonify({
        'token': token,
        'user': user.to_dict()
    }), 200


@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    """
    Get current authenticated user info.
    
    Headers:
        Authorization: Bearer token (required)
    
    Returns:
        JSON: Current user with status 200, or error with status 401
    """
    # Get token from Authorization header
    token = None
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
        user = User.query.get(data['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 401

        return jsonify(user.to_dict()), 200

    except jwt.ExpiredSignatureError:
        return jsonify({'error': 'Token has expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Invalid token'}), 401

#!/usr/bin/env python3
"""
Database seeding script for the Event Service.

This script populates the database with sample data:
- Sample users (organizers and attendees)
- Sample events (5 predefined events)

Usage:
    python seed.py [--recreate-tables]
"""

import os
import sys
import argparse
import bcrypt
from datetime import datetime, timedelta

# Add event-service directory to path so 'app' can be imported
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
event_service_dir = os.path.join(root_dir, 'event-service')
if event_service_dir not in sys.path:
    sys.path.insert(0, event_service_dir)

# Import from the app module inside event-service
from app import create_app
from app.models import db, User, Event


# Sample users data
USERS = [
    {
        'username': 'organizer1',
        'email': 'organizer1@ticketing.com',
        'password': 'password123',
        'role': 'organizer'
    },
    {
        'username': 'organizer2',
        'email': 'organizer2@ticketing.com',
        'password': 'password123',
        'role': 'organizer'
    },
    {
        'username': 'attendee1',
        'email': 'attendee1@ticketing.com',
        'password': 'password123',
        'role': 'attendee'
    },
    {
        'username': 'attendee2',
        'email': 'attendee2@ticketing.com',
        'password': 'password123',
        'role': 'attendee'
    }
]

# Sample events data (5 events as per requirements)
EVENTS = [
    {
        'title': 'Summer Music Festival 2026',
        'description': 'The biggest outdoor music festival of the year featuring top artists from around the world. Three days of non-stop music, food, and entertainment.',
        'location': 'Central Park, New York',
        'event_date': datetime(2026, 7, 15, 14, 0),
        'total_tickets': 5000,
        'price': 150.00,
        'category': 'music',
        'image_url': 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800'
    },
    {
        'title': 'Tech Conference 2026',
        'description': 'Annual technology conference featuring keynotes, workshops, and networking opportunities. Learn about the latest innovations in AI, cloud computing, and cybersecurity.',
        'location': 'Convention Center, San Francisco',
        'event_date': datetime(2026, 9, 20, 9, 0),
        'total_tickets': 1000,
        'price': 299.00,
        'category': 'tech',
        'image_url': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'
    },
    {
        'title': 'Championship Football Match',
        'description': 'Watch the top two teams compete for the championship title. An exciting match not to be missed by any football fan!',
        'location': 'Wembley Stadium, London',
        'event_date': datetime(2026, 5, 22, 15, 0),
        'total_tickets': 9000,
        'price': 85.00,
        'category': 'sports',
        'image_url': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800'
    },
    {
        'title': 'Comedy Night Live',
        'description': 'A hilarious evening featuring the best stand-up comedians in the country. Laugh until your sides hurt!',
        'location': 'Comedy Club, Chicago',
        'event_date': datetime(2026, 4, 10, 20, 0),
        'total_tickets': 200,
        'price': 45.00,
        'category': 'entertainment',
        'image_url': 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800'
    },
    {
        'title': 'Modern Art Exhibition',
        'description': 'Explore contemporary art from emerging artists worldwide. A unique opportunity to experience cutting-edge visual art.',
        'location': 'Modern Art Museum, Los Angeles',
        'event_date': datetime(2026, 6, 5, 10, 0),
        'total_tickets': 500,
        'price': 25.00,
        'category': 'art',
        'image_url': 'https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=800'
    }
]


def seed_database(recreate: bool = False):
    """
    Seed the database with sample data.
    
    Args:
        recreate: If True, drop and recreate all tables before seeding
    """
    app = create_app()
    
    with app.app_context():
        # Recreate tables if requested
        if recreate:
            print("Dropping all tables...")
            db.drop_all()
            print("Creating all tables...")
            db.create_all()
        
        # Check if data already exists
        if User.query.first():
            print("Database already contains data. Skipping seed.")
            print("Use --recreate-tables to drop and recreate tables.")
            return
        
        # Seed users
        print("Seeding users...")
        users = {}
        for user_data in USERS:
            password_hash = bcrypt.hashpw(
                user_data['password'].encode('utf-8'),
                bcrypt.gensalt()
            ).decode('utf-8')
            
            user = User(
                username=user_data['username'],
                email=user_data['email'],
                password_hash=password_hash,
                role=user_data['role']
            )
            db.session.add(user)
            db.session.flush()  # Get the user ID
            users[user_data['username']] = user
            print(f"  - Created user: {user.username} ({user.role})")
        
        # Seed events
        print("Seeding events...")
        for i, event_data in enumerate(EVENTS):
            # Alternate between organizers
            organizer = users['organizer1'] if i % 2 == 0 else users['organizer2']
            
            event = Event(
                title=event_data['title'],
                description=event_data['description'],
                location=event_data['location'],
                event_date=event_data['event_date'],
                total_tickets=event_data['total_tickets'],
                available_tickets=event_data['total_tickets'],
                price=event_data['price'],
                organizer_id=organizer.id,
                category=event_data['category'],
                image_url=event_data['image_url']
            )
            db.session.add(event)
            print(f"  - Created event: {event.title}")
        
        # Commit all changes
        db.session.commit()
        
        print("\nDatabase seeding completed successfully!")
        print("\nSample login credentials:")
        print("  Organizer: organizer1 / password123")
        print("  Attendee:  attendee1 / password123")


def main():
    """Main entry point for the seeding script."""
    parser = argparse.ArgumentParser(description='Seed the database with sample data')
    parser.add_argument(
        '--recreate-tables',
        action='store_true',
        help='Drop and recreate all tables before seeding'
    )
    
    args = parser.parse_args()
    
    try:
        seed_database(recreate=args.recreate_tables)
    except Exception as e:
        print(f"Error seeding database: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()

"""
Message queue service for RabbitMQ integration.

This module handles publishing messages to RabbitMQ for async processing,
such as notifying other services about ticket reservations.
"""

import json
import pika
import os
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)


class MessageQueueService:
    """
    Service class for publishing messages to RabbitMQ.
    
    Provides methods to publish ticket reservation and release events
    to the message queue for consumption by other services.
    """
    
    def __init__(self, rabbitmq_url: str = None):
        """
        Initialize the message queue service.
        
        Args:
            rabbitmq_url: RabbitMQ connection URL
        """
        self.rabbitmq_url = rabbitmq_url or os.getenv(
            'RABBITMQ_URL',
            'amqp://guest:guest@localhost:5672/'
        )
        self.connection = None
        self.channel = None
    
    def connect(self) -> bool:
        """
        Establish connection to RabbitMQ.
        
        Returns:
            bool: True if connection successful, False otherwise
        """
        try:
            self.connection = pika.BlockingConnection(
                pika.URLParameters(self.rabbitmq_url)
            )
            self.channel = self.connection.channel()
            logger.info("Connected to RabbitMQ successfully")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to RabbitMQ: {e}")
            return False
    
    def close(self):
        """Close the RabbitMQ connection."""
        if self.connection and not self.connection.is_closed:
            self.connection.close()
            logger.info("RabbitMQ connection closed")
    
    def publish_ticket_reserved(self, event_id: int, ticket_count: int, 
                                  booking_id: int = None) -> bool:
        """
        Publish a ticket reservation event.
        
        Args:
            event_id: ID of the event
            ticket_count: Number of tickets reserved
            booking_id: Optional booking ID
        
        Returns:
            bool: True if publish successful, False otherwise
        """
        message = {
            'event': 'ticket_reserved',
            'event_id': event_id,
            'ticket_count': ticket_count,
            'booking_id': booking_id,
            'timestamp': str(pika.compat.datetime.utcnow())
        }
        
        return self._publish('ticket_reserved', message)
    
    def publish_ticket_released(self, event_id: int, ticket_count: int,
                                 booking_id: int = None) -> bool:
        """
        Publish a ticket release event (for cancellations).
        
        Args:
            event_id: ID of the event
            ticket_count: Number of tickets released
            booking_id: Optional booking ID
        
        Returns:
            bool: True if publish successful, False otherwise
        """
        message = {
            'event': 'ticket_released',
            'event_id': event_id,
            'ticket_count': ticket_count,
            'booking_id': booking_id,
            'timestamp': str(pika.compat.datetime.utcnow())
        }
        
        return self._publish('ticket_released', message)
    
    def publish_booking_notification(self, booking_data: Dict[str, Any]) -> bool:
        """
        Publish a booking notification event.
        
        Args:
            booking_data: Dictionary containing booking information
        
        Returns:
            bool: True if publish successful, False otherwise
        """
        message = {
            'event': 'booking_notification',
            **booking_data,
            'timestamp': str(pika.compat.datetime.utcnow())
        }
        
        return self._publish('booking_notification', message)
    
    def _publish(self, queue_name: str, message: Dict[str, Any]) -> bool:
        """
        Internal method to publish a message to a queue.
        
        Args:
            queue_name: Name of the queue
            message: Message dictionary to publish
        
        Returns:
            bool: True if publish successful, False otherwise
        """
        try:
            # Ensure connection is active
            if not self.channel or self.connection.is_closed:
                if not self.connect():
                    logger.error("Could not establish connection to RabbitMQ")
                    return False
            
            # Declare queue (creates if doesn't exist)
            self.channel.queue_declare(queue=queue_name, durable=True)
            
            # Publish message
            self.channel.basic_publish(
                exchange='',
                routing_key=queue_name,
                body=json.dumps(message),
                properties=pika.BasicProperties(
                    delivery_mode=2,  # Make message persistent
                    content_type='application/json'
                )
            )
            
            logger.info(f"Published message to {queue_name}: {message}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to publish to {queue_name}: {e}")
            return False


# Singleton instance for use across the application
mq_service = None


def get_mq_service() -> MessageQueueService:
    """
    Get or create the message queue service singleton.
    
    Returns:
        MessageQueueService: The message queue service instance
    """
    global mq_service
    if mq_service is None:
        mq_service = MessageQueueService()
    return mq_service

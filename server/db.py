"""
Database operations - wrapper around models.py for cleaner separation
This provides a cleaner API for database operations
"""

from models import (
    init_database,
    create_conversation,
    add_message,
    add_feedback,
    get_conversation_history,
    get_all_conversations
)

# Re-export all functions
__all__ = [
    'init_database',
    'create_conversation',
    'add_message',
    'add_feedback',
    'get_conversation_history',
    'get_all_conversations'
]

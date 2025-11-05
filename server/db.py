"""
Database operations using SQLite
Tables: messages, feedback, safety
"""

import sqlite3
import os
from datetime import datetime
from typing import List, Dict, Optional
import json


DB_PATH = os.path.join(os.path.dirname(__file__), "conversations.db")


def get_connection():
    """Get database connection"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # Enable column access by name
    return conn


def init_database():
    """Initialize database schema"""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Messages table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            persona_id TEXT NOT NULL,
            grade_level INTEGER NOT NULL,
            conversation_id TEXT,
            sources TEXT,
            ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Feedback table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message_id INTEGER NOT NULL,
            rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
            note TEXT,
            ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (message_id) REFERENCES messages(id)
        )
    """)
    
    # Safety table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS safety (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_text TEXT NOT NULL,
            flag BOOLEAN NOT NULL,
            details TEXT,
            ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.commit()
    conn.close()


def insert_message(
    role: str,
    content: str,
    persona_id: str,
    grade_level: int,
    conversation_id: Optional[str] = None,
    sources: Optional[List[Dict]] = None
) -> int:
    """
    Insert a message into the database
    
    Returns:
        Message ID
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    sources_json = json.dumps(sources) if sources else None
    
    cursor.execute("""
        INSERT INTO messages (role, content, persona_id, grade_level, conversation_id, sources)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (role, content, persona_id, grade_level, conversation_id, sources_json))
    
    message_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return message_id


def insert_feedback(message_id: int, rating: int, note: Optional[str] = None):
    """Insert teacher feedback"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO feedback (message_id, rating, note)
        VALUES (?, ?, ?)
    """, (message_id, rating, note))
    
    conn.commit()
    conn.close()


def log_safety_event(user_text: str, flag: bool, details: Optional[str] = None):
    """Log a safety/moderation event"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO safety (user_text, flag, details)
        VALUES (?, ?, ?)
    """, (user_text, flag, details))
    
    conn.commit()
    conn.close()


def get_conversation_messages(conversation_id: str, limit: int = 50) -> List[Dict]:
    """Get messages for a conversation"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, role, content, sources, ts
        FROM messages
        WHERE conversation_id = ?
        ORDER BY ts ASC
        LIMIT ?
    """, (conversation_id, limit))
    
    rows = cursor.fetchall()
    conn.close()
    
    messages = []
    for row in rows:
        messages.append({
            'id': row['id'],
            'role': row['role'],
            'content': row['content'],
            'sources': json.loads(row['sources']) if row['sources'] else None,
            'ts': row['ts']
        })
    
    return messages


def get_recent_conversations(limit: int = 20) -> List[Dict]:
    """Get recent conversations"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT DISTINCT conversation_id, persona_id, grade_level, MIN(ts) as started_at, COUNT(*) as message_count
        FROM messages
        WHERE conversation_id IS NOT NULL
        GROUP BY conversation_id
        ORDER BY started_at DESC
        LIMIT ?
    """, (limit,))
    
    rows = cursor.fetchall()
    conn.close()
    
    conversations = []
    for row in rows:
        conversations.append({
            'id': row['conversation_id'],
            'persona_id': row['persona_id'],
            'grade_level': row['grade_level'],
            'started_at': row['started_at'],
            'message_count': row['message_count']
        })
    
    return conversations


# Legacy compatibility functions (for existing code)
def create_conversation(conversation_id: str, persona_id: str):
    """Legacy: Create conversation (now handled by first message insert)"""
    pass  # No-op, handled by message insertion


def add_message(conversation_id: str, role: str, content: str, sources: Optional[List] = None):
    """Legacy: Add message (simplified)"""
    insert_message(
        role=role,
        content=content,
        persona_id="unknown",  # Default
        grade_level=7,  # Default
        conversation_id=conversation_id,
        sources=sources
    )


def add_feedback(conversation_id: str, message_id: int, rating: int, comment: Optional[str] = None):
    """Legacy: Add feedback"""
    insert_feedback(message_id, rating, comment)


def get_conversation_history(conversation_id: str) -> List[Dict]:
    """Legacy: Get conversation history"""
    return get_conversation_messages(conversation_id)


def get_all_conversations() -> List[Dict]:
    """Legacy: Get all conversations"""
    return get_recent_conversations()

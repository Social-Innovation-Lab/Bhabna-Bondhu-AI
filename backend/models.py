"""
Database models for conversation logging and feedback
Using SQLite for simplicity
"""

import sqlite3
import json
from datetime import datetime
from typing import List, Optional, Dict
import os

DB_PATH = "bhabna_bondhu.db"


def init_database():
    """Initialize the SQLite database with required tables"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            persona_id TEXT NOT NULL,
            started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            metadata TEXT
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_id TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            sources TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id)
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_id TEXT NOT NULL,
            message_id INTEGER NOT NULL,
            rating INTEGER NOT NULL,
            comment TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id),
            FOREIGN KEY (message_id) REFERENCES messages(id)
        )
    """)
    
    conn.commit()
    conn.close()


def create_conversation(conversation_id: str, persona_id: str, metadata: Optional[Dict] = None):
    """Create a new conversation"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "INSERT INTO conversations (id, persona_id, metadata) VALUES (?, ?, ?)",
        (conversation_id, persona_id, json.dumps(metadata or {}))
    )
    
    conn.commit()
    conn.close()


def add_message(conversation_id: str, role: str, content: str, sources: Optional[List[str]] = None):
    """Add a message to a conversation"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "INSERT INTO messages (conversation_id, role, content, sources) VALUES (?, ?, ?, ?)",
        (conversation_id, role, content, json.dumps(sources or []))
    )
    
    message_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return message_id


def add_feedback(conversation_id: str, message_id: int, rating: int, comment: Optional[str] = None):
    """Add teacher feedback for a message"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "INSERT INTO feedback (conversation_id, message_id, rating, comment) VALUES (?, ?, ?, ?)",
        (conversation_id, message_id, rating, comment)
    )
    
    conn.commit()
    conn.close()


def get_conversation_history(conversation_id: str):
    """Get all messages in a conversation"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT id, role, content, sources, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at",
        (conversation_id,)
    )
    
    messages = []
    for row in cursor.fetchall():
        messages.append({
            "id": row[0],
            "role": row[1],
            "content": row[2],
            "sources": json.loads(row[3]) if row[3] else [],
            "created_at": row[4]
        })
    
    conn.close()
    return messages


def get_all_conversations():
    """Get all conversations"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT id, persona_id, started_at, metadata FROM conversations ORDER BY started_at DESC"
    )
    
    conversations = []
    for row in cursor.fetchall():
        conversations.append({
            "id": row[0],
            "persona_id": row[1],
            "started_at": row[2],
            "metadata": json.loads(row[3]) if row[3] else {}
        })
    
    conn.close()
    return conversations


if __name__ == "__main__":
    init_database()
    print("Database initialized successfully!")

"""
Pydantic models for request/response validation
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime


class ChatMessage(BaseModel):
    """Single chat message"""
    role: Literal["user", "assistant", "system"]
    content: str


class ChatRequest(BaseModel):
    """Request for chat endpoint"""
    message: str = Field(..., min_length=1, max_length=2000)
    persona_id: str
    grade_level: Optional[int] = Field(default=7, ge=6, le=10)
    history: List[ChatMessage] = Field(default_factory=list)
    mode: Optional[Literal["chat", "debate", "explain", "explore"]] = "explain"
    conversation_id: Optional[str] = None


class ChatChunk(BaseModel):
    """Streaming chunk for Server-Sent Events"""
    type: Literal["token", "done", "error"]
    content: str
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    """Complete chat response (non-streaming)"""
    response: str
    conversation_id: str
    message_id: int
    sources: Optional[List[dict]] = None
    moderation_flagged: bool = False


class FeedbackRequest(BaseModel):
    """Teacher feedback submission"""
    message_id: str
    rating: int = Field(..., ge=1, le=5)
    note: Optional[str] = None


class FeedbackResponse(BaseModel):
    """Feedback submission confirmation"""
    status: str
    message: str


class PersonaInfo(BaseModel):
    """Persona information"""
    id: str
    display_name: str
    era: str
    voice: str
    strengths: List[str]
    safe_topics: List[str]
    sample_questions: List[str]
    avatar: Optional[str] = "🎭"


class ConversationInfo(BaseModel):
    """Conversation metadata"""
    id: str
    persona_id: str
    grade_level: int
    started_at: datetime
    message_count: int


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    index_ready: bool
    persona_count: int

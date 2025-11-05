"""
Pydantic schemas for request/response validation
"""

from pydantic import BaseModel, Field
from typing import List, Optional


class ChatRequest(BaseModel):
    persona_id: str = Field(..., description="ID of the persona to chat with")
    message: str = Field(..., description="User's message")
    conversation_id: Optional[str] = Field(None, description="Existing conversation ID")


class ChatResponse(BaseModel):
    response: str = Field(..., description="AI persona's response")
    conversation_id: str = Field(..., description="Conversation ID")
    sources: Optional[List[str]] = Field(default=None, description="RAG sources used")
    moderation_flagged: bool = Field(default=False, description="Whether content was flagged")


class FeedbackRequest(BaseModel):
    conversation_id: str
    message_id: str
    rating: int = Field(..., ge=1, le=5, description="Rating from 1-5")
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    status: str
    message: str


class PersonaInfo(BaseModel):
    id: str
    name: str
    era: str
    field: str
    description: str
    avatar: str


class ConversationInfo(BaseModel):
    id: str
    persona_id: str
    started_at: str
    metadata: dict

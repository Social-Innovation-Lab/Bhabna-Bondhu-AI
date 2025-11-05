from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager

# Import from new modular structure
from schemas import (
    ChatRequest, ChatResponse, FeedbackRequest, FeedbackResponse,
    PersonaInfo, ConversationInfo
)
from db import init_database, create_conversation, add_message, add_feedback, get_conversation_history
from llm import generate_persona_response
from moderation import moderator
from personas import PERSONAS, get_persona_by_id, get_persona_prompt
from rag import rag_system
from utils import generate_conversation_id

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup"""
    init_database()
    print("✓ Database initialized")
    print(f"✓ Loaded {len(PERSONAS)} personas")
    yield


app = FastAPI(title="Bhabna Bondhu API", version="1.0.0", lifespan=lifespan)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to Bhabna Bondhu API",
        "version": "1.0.0",
        "endpoints": {
            "personas": "/api/personas",
            "chat": "/api/chat",
            "feedback": "/api/feedback",
            "conversations": "/api/conversations"
        }
    }


@app.get("/api/personas", response_model=List[PersonaInfo])
async def get_personas():
    """Get all available AI personas"""
    return PERSONAS


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat with an AI persona"""
    # Check if persona exists
    persona = get_persona_by_id(request.persona_id)
    if not persona:
        raise HTTPException(status_code=404, detail=f"Persona '{request.persona_id}' not found")
    
    # Moderate incoming message
    moderation_result = moderator.check_message(request.message)
    if not moderation_result["safe"]:
        raise HTTPException(
            status_code=400,
            detail=f"Message not appropriate for student chat: {moderation_result['reason']}"
        )
    
    # Generate or use existing conversation ID
    conversation_id = request.conversation_id or generate_conversation_id()
    
    # If new conversation, create it
    if not request.conversation_id:
        create_conversation(conversation_id, request.persona_id)
    
    # Get RAG context
    rag_context = rag_system.get_context(request.message, k=2)
    
    # Get conversation history
    history = get_conversation_history(conversation_id)
    conversation_history = [
        {"role": msg["role"], "content": msg["content"]}
        for msg in history[-10:]  # Last 10 messages for context
    ]
    
    # Generate response
    try:
        persona_prompt = get_persona_prompt(request.persona_id, request.message)
        ai_response = generate_persona_response(
            persona_prompt=persona_prompt,
            user_message=request.message,
            conversation_history=conversation_history,
            rag_context=rag_context
        )
        
        # Save messages to database
        add_message(conversation_id, "user", request.message)
        add_message(conversation_id, "assistant", ai_response, sources=[rag_context] if rag_context else None)
        
        # Extract sources if available
        sources = []
        if rag_context:
            sources = [rag_context[:200] + "..."]  # Truncate for display
        
        return ChatResponse(
            response=ai_response,
            conversation_id=conversation_id,
            sources=sources,
            moderation_flagged=False
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating response: {str(e)}")


@app.post("/api/feedback", response_model=FeedbackResponse)
async def submit_feedback(feedback: FeedbackRequest):
    """Submit teacher feedback on AI responses"""
    try:
        add_feedback(
            feedback.conversation_id,
            int(feedback.message_id),
            feedback.rating,
            feedback.comment
        )
        return FeedbackResponse(
            status="success",
            message="Feedback recorded successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error recording feedback: {str(e)}")


@app.get("/api/conversations")
async def get_conversations():
    """Get conversation history"""
    try:
        from db import get_all_conversations
        conversations = get_all_conversations()
        return {"conversations": conversations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching conversations: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("BACKEND_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

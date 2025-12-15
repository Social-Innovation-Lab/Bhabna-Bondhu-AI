from fastapi import FastAPI, HTTPException, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from typing import List, Optional
from pathlib import Path
import os
import json
from dotenv import load_dotenv
from contextlib import asynccontextmanager

# Import from modular structure
from schemas import (
    ChatRequest, ChatResponse, ChatChunk, FeedbackRequest, FeedbackResponse,
    PersonaInfo, HealthResponse
)
from db import init_database, insert_message, insert_feedback, log_safety_event, get_recent_conversations
from llm import generate_persona_response
from moderation import moderator
from personas import load_personas, get_persona_by_id, build_system_prompt
from rag import rag_system
from utils import generate_conversation_id

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database and RAG system on startup"""
    init_database()
    print("✓ Database initialized")
    
    # Ensure RAG index is ready
    rag_system.ensure_index()
    
    personas = load_personas()
    print(f"✓ Loaded {len(personas)} personas")
    yield


app = FastAPI(title="Bhabna Bondhu API", version="2.0.0", lifespan=lifespan)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


STATIC_DIR = Path(__file__).parent.parent / "web" / "out"

@app.get("/")
async def root():
    index_path = STATIC_DIR / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    return {
        "message": "Welcome to Bhabna Bondhu API",
        "version": "2.0.0",
        "endpoints": {
            "health": "/health",
            "personas": "/api/personas",
            "chat": "/api/chat",
            "feedback": "/api/feedback",
            "conversations": "/api/conversations",
            "reindex": "/api/reindex (admin only)"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint - MVP format"""
    personas = load_personas()
    return {
        "status": "ok",
        "personas": len(personas),
        "index_ready": rag_system.index is not None or len(rag_system.chunks) > 0
    }


@app.get("/api/personas", response_model=List[PersonaInfo])
async def get_personas():
    """Get all available AI personas"""
    return load_personas()


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat with an AI persona (non-streaming)"""
    # Validate persona
    persona = get_persona_by_id(request.persona_id)
    if not persona:
        raise HTTPException(status_code=404, detail=f"Persona '{request.persona_id}' not found")
    
    # Moderate incoming message
    moderation_result = moderator.check_message(request.message)
    
    # Log safety event and return friendly message if blocked
    if not moderation_result["allowed"]:
        log_safety_event(request.message, True, moderation_result["reason"])
        friendly_msg = moderation_result.get("friendly_message", 
            "I'm here to help you learn about appropriate topics. Please rephrase your question.")
        raise HTTPException(
            status_code=400,
            detail=friendly_msg
        )
    
    # Don't log every safe message (only log flagged ones for analytics)
    # This prevents database bloat and makes safety analytics clearer
    
    # Generate or use existing conversation ID
    conversation_id = request.conversation_id or generate_conversation_id()
    
    # Get RAG context snippets based on mode
    context_snippets = None
    if request.mode in ["debate", "explain", "explore"]:
        snippets = rag_system.retrieve(request.message, k=4)
        context_snippets = snippets if snippets else None
    
    # Build system prompt
    system_prompt = build_system_prompt(request.persona_id, request.grade_level)
    
    # Convert history to format expected by LLM
    conversation_history = [
        {"role": msg.role, "content": msg.content}
        for msg in request.history
    ]
    
    # Get grade-appropriate max tokens
    max_tokens = moderator.get_max_response_tokens(request.grade_level)
    
    # Generate response
    try:
        ai_response = generate_persona_response(
            system_prompt=system_prompt,
            user_message=request.message,
            conversation_history=conversation_history,
            context_snippets=context_snippets,
            stream=False,
            max_tokens=max_tokens
        )
        
        # Save messages to database
        insert_message(
            role="user",
            content=request.message,
            persona_id=request.persona_id,
            grade_level=request.grade_level,
            conversation_id=conversation_id
        )
        
        message_id = insert_message(
            role="assistant",
            content=ai_response,
            persona_id=request.persona_id,
            grade_level=request.grade_level,
            conversation_id=conversation_id,
            sources=context_snippets
        )
        
        # Format sources for response
        sources = None
        if context_snippets:
            sources = [
                {
                    "text": snippet['text'][:200] + "...",
                    "source": snippet['source']
                }
                for snippet in context_snippets
            ]
        
        return ChatResponse(
            response=ai_response,
            conversation_id=conversation_id,
            message_id=message_id,
            sources=sources,
            moderation_flagged=False
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating response: {str(e)}")


@app.post("/api/chat/stream")
async def chat_stream(request: ChatRequest):
    """Chat with an AI persona (streaming with Server-Sent Events)"""
    # Validate persona
    persona = get_persona_by_id(request.persona_id)
    if not persona:
        raise HTTPException(status_code=404, detail=f"Persona '{request.persona_id}' not found")
    
    # Moderate incoming message
    moderation_result = moderator.check_message(request.message)
    if not moderation_result["allowed"]:
        log_safety_event(request.message, True, moderation_result["reason"])
        friendly_msg = moderation_result.get("friendly_message",
            "I'm here to help you learn about appropriate topics. Please rephrase your question.")
        raise HTTPException(
            status_code=400,
            detail=friendly_msg
        )
    
    # Generate or use existing conversation ID
    conversation_id = request.conversation_id or generate_conversation_id()
    
    # Get RAG context snippets
    context_snippets = None
    if request.mode in ["debate", "explain"]:
        snippets = rag_system.retrieve(request.message, k=4)
        context_snippets = snippets if snippets else None
    
    # Build system prompt
    system_prompt = build_system_prompt(request.persona_id, request.grade_level)
    
    # Convert history
    conversation_history = [
        {"role": msg.role, "content": msg.content}
        for msg in request.history
    ]
    
    # Get grade-appropriate max tokens
    max_tokens = moderator.get_max_response_tokens(request.grade_level)
    
    async def generate_stream():
        """Generator function for streaming response"""
        try:
            # Get streaming response from LLM
            stream = generate_persona_response(
                system_prompt=system_prompt,
                user_message=request.message,
                conversation_history=conversation_history,
                context_snippets=context_snippets,
                stream=True,
                max_tokens=max_tokens
            )
            
            full_response = ""
            
            # Stream tokens
            for chunk in stream:
                if chunk.choices[0].delta.content:
                    content = chunk.choices[0].delta.content
                    full_response += content
                    
                    # Send SSE event
                    event_data = ChatChunk(
                        type="token",
                        content=content,
                        conversation_id=conversation_id
                    ).model_dump_json()
                    
                    yield f"data: {event_data}\n\n"
            
            # Save messages to database
            insert_message(
                role="user",
                content=request.message,
                persona_id=request.persona_id,
                grade_level=request.grade_level,
                conversation_id=conversation_id
            )
            
            insert_message(
                role="assistant",
                content=full_response,
                persona_id=request.persona_id,
                grade_level=request.grade_level,
                conversation_id=conversation_id,
                sources=context_snippets
            )
            
            # Send done event
            done_data = ChatChunk(
                type="done",
                content="",
                conversation_id=conversation_id
            ).model_dump_json()
            
            yield f"data: {done_data}\n\n"
            
        except Exception as e:
            # Send error event
            error_data = ChatChunk(
                type="error",
                content=str(e),
                conversation_id=conversation_id
            ).model_dump_json()
            
            yield f"data: {error_data}\n\n"
    
    return StreamingResponse(
        generate_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


@app.post("/api/feedback", response_model=FeedbackResponse)
async def submit_feedback(feedback: FeedbackRequest):
    """Submit teacher feedback on AI responses"""
    try:
        insert_feedback(
            message_id=int(feedback.message_id),
            rating=feedback.rating,
            note=feedback.note
        )
        return FeedbackResponse(
            status="success",
            message="Feedback recorded successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error recording feedback: {str(e)}")


@app.get("/api/conversations")
async def get_conversations():
    """Get recent conversation history"""
    try:
        conversations = get_recent_conversations(limit=20)
        return {"conversations": conversations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching conversations: {str(e)}")


@app.post("/api/reindex")
async def reindex(app_secret: Optional[str] = Header(None)):
    """Rebuild RAG index (admin only)"""
    # Simple authentication via APP_SECRET
    expected_secret = os.getenv("APP_SECRET")
    if not expected_secret or app_secret != expected_secret:
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    try:
        rag_system.build_index()
        return {
            "status": "success",
            "message": f"Index rebuilt with {len(rag_system.chunks)} chunks"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error rebuilding index: {str(e)}")


# Static file serving for production
if STATIC_DIR.exists():
    app.mount("/_next", StaticFiles(directory=STATIC_DIR / "_next"), name="next_static")
    
    @app.get("/{full_path:path}")
    async def serve_frontend(request: Request, full_path: str):
        """Serve static files for production"""
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        
        file_path = STATIC_DIR / full_path
        
        if full_path and file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        
        if full_path.endswith("/") or not full_path:
            index_path = STATIC_DIR / full_path / "index.html"
            if index_path.exists():
                return FileResponse(index_path)
        
        index_path = STATIC_DIR / "index.html"
        if index_path.exists():
            return FileResponse(index_path)
        
        raise HTTPException(status_code=404, detail="Not found")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 5000))
    uvicorn.run(app, host="0.0.0.0", port=port)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    from models import init_database
    init_database()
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


class ChatRequest(BaseModel):
    persona_id: str
    message: str
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    sources: Optional[List[str]] = None


class FeedbackRequest(BaseModel):
    conversation_id: str
    message_id: str
    rating: int
    comment: Optional[str] = None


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


@app.get("/api/personas")
async def get_personas():
    """Get all available AI personas"""
    from personas import PERSONAS
    return {"personas": PERSONAS}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat with an AI persona"""
    return {
        "response": "Backend is ready! Persona system will be implemented next.",
        "conversation_id": "temp-123",
        "sources": []
    }


@app.post("/api/feedback")
async def submit_feedback(feedback: FeedbackRequest):
    """Submit teacher feedback on AI responses"""
    return {"status": "success", "message": "Feedback recorded"}


@app.get("/api/conversations")
async def get_conversations():
    """Get conversation history"""
    return {"conversations": []}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("BACKEND_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

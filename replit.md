# Bhabna Bondhu - Education Chat Tool Project

## Overview
Bhabna Bondhu is an educational chat tool for Grades 6-10 students. It allows students to interact with AI-powered personas representing classic thinkers (Socrates, Newton, Marie Curie, Shakespeare, Darwin) and learn through conversation. The system supports RAG (Retrieval-Augmented Generation) over public-domain texts and includes teacher feedback logging.

## Current Status
**Step 0: Project Setup - COMPLETED**

The mono-repo structure has been successfully created with:
- FastAPI backend running on port 8000
- Next.js frontend running on port 5000 (webview)
- Dual-process workflow configuration
- SQLite database initialized for conversation and feedback logging
- OpenAI integration configured with user's own API key

## Recent Changes (Nov 5, 2025)
- Created complete mono-repo structure with backend and frontend directories
- Set up FastAPI backend with:
  - 5 classic thinker personas (Socrates, Newton, Curie, Shakespeare, Darwin)
  - SQLite database models for conversations, messages, and feedback
  - Simplified RAG system using keyword-based search (will upgrade to FAISS later)
  - CORS middleware configured for frontend communication
  - Database auto-initialization on startup via FastAPI lifespan hook
- Set up Next.js frontend with:
  - TypeScript and Tailwind CSS
  - Persona selection UI displaying all 5 thinkers
  - Responsive card layout with hover effects
  - API proxy configuration for backend communication
- Configured dual workflows for simultaneous backend and frontend execution
- Created comprehensive README.md with setup and run instructions
- Added .env.example for environment configuration
- Switched from Replit AI Integrations to user's own OpenAI API key

## Project Architecture

### Backend (FastAPI - Python)
**Location**: `/backend/`

**Files**:
- `main.py` - FastAPI application with API endpoints
- `personas.py` - AI persona definitions with prompt templates
- `models.py` - SQLite database models and operations
- `rag.py` - RAG system for context retrieval (currently keyword-based)
- `requirements.txt` - Python dependencies

**Key Dependencies**:
- FastAPI 0.104.1 - Web framework
- Uvicorn 0.24.0 - ASGI server
- OpenAI 1.3.0 - AI integration (using user's own API key)
- Pydantic 2.5.0 - Data validation
- python-dotenv 1.0.0 - Environment variables

**Database Schema**:
- `conversations` table - Stores conversation metadata
- `messages` table - Stores individual messages
- `feedback` table - Stores teacher feedback ratings and comments

**API Endpoints**:
- `GET /` - API info
- `GET /api/personas` - List all available personas
- `POST /api/chat` - Send message to persona (placeholder)
- `POST /api/feedback` - Submit teacher feedback
- `GET /api/conversations` - Get conversation history

### Frontend (Next.js - React + TypeScript)
**Location**: `/frontend/`

**Structure**:
- `app/` - Next.js app directory
  - `page.tsx` - Main page with persona selection
  - `layout.tsx` - Root layout
  - `globals.css` - Global styles with Tailwind
- `components/` - Reusable React components (to be added)
- `next.config.js` - Next.js configuration with API rewrites

**Key Features**:
- Persona selection UI with 5 classic thinkers
- Responsive grid layout (1 col mobile, 2 col tablet, 3 col desktop)
- Tailwind CSS for styling
- API proxy to backend at `/api/*`

### Infrastructure
**Workflows**:
- `backend` - Runs FastAPI server on port 8000 (console output)
- `frontend` - Runs Next.js dev server on port 5000 (webview)

**Environment Variables**:
- `OPENAI_API_KEY` - User's OpenAI API key (stored in Replit Secrets)
- `APP_SECRET` - Application secret for sessions
- `ALLOWED_ORIGINS` - CORS allowed origins
- `BACKEND_PORT` - Backend port (8000)
- `FRONTEND_PORT` - Frontend port (5000)

## Next Steps (Awaiting User Instructions)
The user mentioned they will provide step-by-step prompts. Completed Step 0, awaiting next step.

Potential future steps might include:
1. Implementing the chat interface and conversation functionality
2. Integrating OpenAI for AI-powered responses
3. Enhancing RAG with FAISS and semantic embeddings
4. Adding teacher feedback UI
5. Creating conversation history view

## User Preferences
- User prefers step-by-step implementation approach
- Pause after completing each step for user confirmation
- Keep implementation simple and production-ready
- Easy to extend for future features

## Tech Stack Summary
- **Backend**: FastAPI (Python 3.11)
- **Frontend**: Next.js 14 (React 18, TypeScript, Tailwind CSS)
- **Database**: SQLite
- **AI**: OpenAI (using user's own API key)
- **Vector Search**: Simplified keyword search (upgradeable to FAISS)
- **Deployment**: Dual-process Replit workflows

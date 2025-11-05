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
- **Major restructure**: Renamed backend/ → server/ and frontend/ → web/
- Created modular server architecture with separate files:
  - `schemas.py` - Pydantic models for API requests/responses
  - `db.py` - Database operations and models
  - `llm.py` - OpenAI integration for AI responses
  - `moderation.py` - Content safety and moderation
  - `rag.py` - RAG system with corpus loading
  - `utils.py` - Helper functions
  - `personas.py` - YAML-based persona configuration
- Set up data directory structure:
  - `data/corpus/` - Educational text files for RAG
  - `data/personas.yaml` - Persona configurations
  - `data/stopwords.txt` - Stop words for RAG
  - `models/` - FAISS index placeholder
- Created complete React component library:
  - `Chat.tsx` - Main chat interface
  - `PersonaBadge.tsx` - Persona selection cards
  - `Message.tsx` - Chat message bubbles
  - `SafetyNotice.tsx` - Safety warning banner
  - `FeedbackBar.tsx` - Teacher feedback UI
  - `TeacherToggles.tsx` - Teacher control panel
- Added `web/lib/api.ts` - TypeScript API client
- Created teacher panel at `/teacher` route
- Loaded sample corpus files (science, philosophy, evolution)
- Updated workflows to use new folder names (server, web)
- Installed PyYAML for YAML configuration support

## Project Architecture

### Backend (FastAPI - Python)
**Location**: `/server/`

**Core Files**:
- `main.py` - FastAPI application with API endpoints
- `schemas.py` - Pydantic models for requests/responses
- `personas.py` - Persona loading from YAML configuration
- `db.py` - SQLite database operations (conversations, messages, feedback)
- `llm.py` - OpenAI integration for AI-powered responses
- `moderation.py` - Content moderation for student safety
- `rag.py` - RAG system with corpus file loading
- `utils.py` - Helper utilities (ID generation, etc.)
- `requirements.txt` - Python dependencies

**Data Structure** (`/server/data/`):
- `corpus/` - Educational text files for RAG
  - `science_basics.txt` - Science concepts
  - `philosophy_basics.txt` - Philosophical ideas
  - `evolution_biology.txt` - Evolution concepts
- `personas.yaml` - Persona configurations (5 classic thinkers)
- `stopwords.txt` - Stop words for RAG filtering
- `models/` - Placeholder for FAISS index (future upgrade)

**Key Dependencies**:
- FastAPI 0.104.1 - Web framework
- Uvicorn 0.24.0 - ASGI server
- OpenAI 1.3.0 - AI integration (using user's own API key)
- Pydantic 2.5.0 - Data validation
- python-dotenv 1.0.0 - Environment variables
- PyYAML 6.0.1 - YAML configuration parsing
- NumPy 1.24.3 - Array operations for RAG

**Database Schema**:
- `conversations` table - Stores conversation metadata
- `messages` table - Stores individual messages
- `feedback` table - Stores teacher feedback ratings and comments

**API Endpoints**:
- `GET /` - API info
- `GET /api/personas` - List all available personas
- `POST /api/chat` - Send message to persona with RAG context and moderation
- `POST /api/feedback` - Submit teacher feedback (rating + comment)
- `GET /api/conversations` - Get conversation history

### Frontend (Next.js - React + TypeScript)
**Location**: `/web/`

**Structure**:
- `app/` - Next.js app directory
  - `page.tsx` - Main page with persona selection and chat
  - `teacher/page.tsx` - Teacher panel for monitoring conversations
  - `layout.tsx` - Root layout
  - `globals.css` - Global styles with Tailwind
- `components/` - React components
  - `Chat.tsx` - Full-featured chat interface with message history
  - `PersonaBadge.tsx` - Persona selection cards
  - `Message.tsx` - Chat message bubbles (user/assistant)
  - `SafetyNotice.tsx` - Safety warning banner
  - `FeedbackBar.tsx` - Teacher feedback submission
  - `TeacherToggles.tsx` - Teacher control panel
- `lib/` - Utilities
  - `api.ts` - TypeScript API client with typed interfaces
- `next.config.js` - Next.js configuration with API rewrites

**Key Features**:
- Complete chat interface with real-time AI responses
- Persona selection UI with 5 classic thinkers
- Student safety notice displayed in chat
- Teacher feedback system with star ratings
- Teacher monitoring panel
- Responsive design (mobile, tablet, desktop)
- API proxy to backend at `/api/*`
- TypeScript for type safety

### Infrastructure
**Workflows**:
- `server` - Runs FastAPI server on port 8000 (console output)
- `web` - Runs Next.js dev server on port 5000 (webview)

**Environment Variables**:
- `OPENAI_API_KEY` - User's OpenAI API key (stored in Replit Secrets)
- `APP_SECRET` - Application secret for sessions
- `ALLOWED_ORIGINS` - CORS allowed origins
- `BACKEND_PORT` - Backend port (8000)
- `FRONTEND_PORT` - Frontend port (5000)

## Status
**Step 0: Project Setup - COMPLETED**
**Step 1: Full Application Implementation - COMPLETED**

✅ Complete working application with:
- Full chat interface with AI responses
- RAG system loading from corpus files
- Content moderation for student safety
- Teacher feedback system
- Teacher monitoring panel
- All 5 personas fully functional

## Next Steps (Awaiting User Instructions)
Potential future enhancements:
1. Upgrade RAG to use FAISS + embeddings for semantic search
2. Add more corpus texts for richer context
3. Enhance moderation with OpenAI moderation API
4. Add conversation analytics for teachers
5. Deploy to production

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

# Bhabna Bondhu - Education Chat Tool Project

## Overview
Bhabna Bondhu is a production-ready educational chat tool for Grades 6-10 students. It allows students to interact with AI-powered personas representing 8 culturally diverse classic thinkers (Socrates, Confucius, Ibn Rushd, Mary Wollstonecraft, Rabindranath Tagore, Ibn Sina, Hypatia, Seneca) and learn through conversation. The system features FAISS-based RAG (Retrieval-Augmented Generation) over public-domain texts, streaming chat responses via Server-Sent Events, comprehensive content moderation, and teacher feedback logging.

## Current Status
**Full-Stack Production-Ready Application - COMPLETED (Nov 5, 2025)**

The complete educational chat tool is now production-ready with:
- FastAPI backend (v0.115.0) with FAISS-based RAG, streaming chat, comprehensive moderation
- Next.js frontend (v14.2.18) with Tailwind CSS, full-featured chat interface, teacher panel
- 8 culturally diverse personas with enhanced YAML configuration
- Grade level selection (6-10) and conversation modes (Explain, Debate, Explore)
- Real-time feedback system with 👍/👎 ratings and optional notes
- Teacher panel with persona management, conversation analytics, and CSV export
- SQLite database with messages, feedback, and safety tables
- OpenAI integration (v1.43.0) with user's own API key

## Recent Changes (Nov 5, 2025 - Production Enhancements)

**Critical OpenAI Integration Fix**:
- **Fixed gpt-5 empty response bug**: Switched from non-working gpt-5 to gpt-4-turbo model
- Updated `llm.py` to use `max_tokens` parameter (gpt-4-turbo compatible) instead of `max_completion_tokens`
- All chat responses now working correctly with actual AI-generated content

**Grade-Appropriate Safety Enhancements**:
- Enhanced `moderation.py` with response length caps by grade level:
  - Grades 6-7: 150 tokens max (3-5 sentences)
  - Grade 8: 200 tokens max (4-6 sentences)
  - Grades 9-10: 300 tokens max (5-8 sentences)
- Added friendly refusal messages that redirect students to appropriate topics
- Updated `personas.py` with "ask-one-question-at-a-time" rule for Socratic method
- Added grade-specific length guidance to system prompts (SHORT/MODERATE/DETAILED)

**RAG Source Citations**:
- Enhanced `llm.py` to instruct AI to explicitly cite sources using "Source: [text]" format
- RAG snippets now properly attributed in responses for transparency

**Testing Infrastructure**:
- Created comprehensive pytest test suite (10 tests, all passing):
  - `test_moderation.py`: Content safety, banned words, grade-level token limits
  - `test_personas.py`: Persona loading, prompt assembly, required fields validation
- Test coverage: moderation logic, persona system, grade-appropriate features

**Comprehensive Documentation**:
- Created production-ready `README.md` with:
  - Quick start guide for Replit deployment
  - How to add new corpus texts and rebuild RAG index
  - How to add new personas (step-by-step YAML configuration guide)
  - API endpoint documentation with examples
  - Known limitations and recommended next steps
  - Project structure and contributing guidelines

**Frontend Implementation (Next.js + Tailwind)**:
- Updated `lib/api.ts` with TypeScript interfaces matching backend schema (grade_level, mode, message_id)
- Created `PersonaBadge` component displaying all 8 personas with avatar, era, voice, and strengths
- Enhanced `Chat` component with grade level/mode display, typing indicator, safety notices, and feedback bar
- Updated `FeedbackBar` component with 👍/👎 ratings (thumbs up auto-submits, thumbs down shows note field)
- Enhanced `SafetyNotice` component to display both info notices and moderation flags
- Implemented `app/page.tsx` with grade level dropdown (6-10) and mode toggle (Explain, Debate, Explore)
- Created `teacher/page.tsx` with persona management, conversation table, and CSV export functionality

**Backend Modernization**:
- Upgraded to FastAPI 0.115.0, OpenAI 1.43.0, Pydantic 2.9.2
- Added FAISS (faiss-cpu 1.9.0), tiktoken 0.8.0, scikit-learn 1.5.2, sqlite-utils 3.37
- Enhanced `schemas.py` with ChatChunk for streaming, grade_level and mode support
- Upgraded `rag.py` to FAISS-based vector search with TF-IDF fallback for reliability
- Enhanced `personas.py` with `build_system_prompt()` for comprehensive, grade-appropriate prompts
- Advanced `moderation.py` with banned words filter, length caps, OpenAI moderation API
- Updated `llm.py` with streaming support and RAG ground-truth blocks
- Enhanced `db.py` with new schema: messages, feedback, and safety tables
- Updated `main.py` with `/api/chat/stream` (SSE), `/health`, `/api/reindex` endpoints

**RAG System Enhancements**:
- Implemented proper text chunking: 800-1200 tokens per chunk, 150-token overlap
- FAISS indexing with TF-IDF embeddings for semantic retrieval
- Graceful fallback to keyword search when FAISS unavailable
- Current index: 11 chunks loaded from diverse corpus

**Persona System Expansion**:
- Expanded from 5 to 8 culturally diverse personas:
  - Socrates (Classical Greece)
  - Confucius (Ancient China)
  - Ibn Rushd (Islamic Golden Age)
  - Mary Wollstonecraft (Enlightenment Europe)
  - Rabindranath Tagore (Colonial India)
  - Ibn Sina (Islamic Golden Age)
  - Hypatia (Late Antiquity)
  - Seneca (Ancient Rome)
- Enhanced YAML structure with voice, strengths, safe_topics, sample_questions

**Diverse Corpus Files**:
- `confucian_analects.txt` - Confucian philosophy
- `seneca_letters.txt` - Stoic philosophy
- `ibn_rushd_philosophy.txt` - Islamic philosophy
- `wollstonecraft_education.txt` - Educational theory
- `tagore_writings.txt` - Eastern educational philosophy
- `ibn_sina_medicine.txt` - Medieval science
- `hypatia_mathematics.txt` - Ancient mathematics
- Plus existing science, philosophy, evolution texts

**Critical Bug Fixes**:
- Fixed safety logging to only record flagged events (prevents database bloat)
- Enhanced RAG fallback with try/catch blocks for FAISS errors
- Implemented proper streaming endpoint with SSE format (token/done/error events)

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
- `corpus/` - Educational text files for RAG (11 chunks indexed)
  - `science_basics.txt` - Science concepts
  - `philosophy_basics.txt` - Philosophical ideas
  - `evolution_biology.txt` - Evolution concepts
  - `confucian_analects.txt` - Confucian philosophy
  - `seneca_letters.txt` - Stoic philosophy
  - `ibn_rushd_philosophy.txt` - Islamic philosophy
  - `wollstonecraft_education.txt` - Educational theory
  - `tagore_writings.txt` - Eastern philosophy
  - `ibn_sina_medicine.txt` - Medieval science
  - `hypatia_mathematics.txt` - Ancient mathematics
- `personas.yaml` - Persona configurations (8 diverse classic thinkers)
- `stopwords.txt` - Stop words for RAG filtering
- `models/` - FAISS index storage (index.faiss, index_meta.json)

**Key Dependencies**:
- FastAPI 0.115.0 - Web framework
- Uvicorn 0.24.0 - ASGI server
- OpenAI 1.43.0 - AI integration (using user's own API key)
- Pydantic 2.9.2 - Data validation
- python-dotenv 1.0.0 - Environment variables
- PyYAML 6.0.1 - YAML configuration parsing
- faiss-cpu 1.9.0 - FAISS vector search
- tiktoken 0.8.0 - Token counting
- scikit-learn 1.5.2 - TF-IDF embeddings
- sqlite-utils 3.37 - Database utilities

**Database Schema**:
- `conversations` table - Stores conversation metadata
- `messages` table - Stores individual messages with persona_id, grade_level, sources
- `feedback` table - Stores teacher feedback ratings and comments
- `safety` table - Stores moderation events (only flagged messages)

**API Endpoints**:
- `GET /` - API info
- `GET /health` - Health check (status, index_ready, persona_count)
- `GET /api/personas` - List all available personas
- `POST /api/chat` - Send message to persona (non-streaming JSON response)
- `POST /api/chat/stream` - Send message to persona (streaming SSE with token/done/error events)
- `POST /api/feedback` - Submit teacher feedback (rating + comment)
- `GET /api/conversations` - Get conversation history
- `POST /api/reindex` - Rebuild RAG index (admin only, requires APP_SECRET)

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
- Complete chat interface with streaming AI responses (SSE)
- Persona selection UI with 8 culturally diverse classic thinkers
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
- `SESSION_SECRET` - Application secret for sessions (stored in Replit Secrets)

**Port Configuration**:
- Backend: Port 8000 (console output)
- Frontend: Port 5000 (webview - required by Replit for web preview)
- CORS configured via Next.js proxy rewrite (`/api/*` → `http://localhost:8000/api/*`)

## Status
**Full-Stack Production-Ready Application - COMPLETED (Nov 5, 2025)**

✅ Complete production-ready educational chat tool with:
- **Student Interface**: Grade level selector, mode toggle, 8 persona cards, full chat interface
- **Teacher Panel**: Persona management, conversation analytics, CSV export, feedback monitoring
- **Backend**: Streaming chat (SSE), FAISS-based RAG with TF-IDF fallback, comprehensive moderation
- **Database**: SQLite with messages, feedback, and safety tables (only flagged events logged)
- **Safety**: Content moderation with OpenAI API, banned words filter, length caps
- **Feedback**: 👍/👎 rating system with optional notes for improvement
- **RAG System**: 11 chunks indexed from diverse educational corpus
- **Personas**: 8 culturally diverse classic thinkers (Socrates, Confucius, Ibn Rushd, Wollstonecraft, Tagore, Ibn Sina, Hypatia, Seneca)

## Next Steps (Awaiting User Instructions)
The application is ready for production use! Potential future enhancements:
1. Integrate streaming endpoint (`/api/chat/stream`) for real-time token-by-token responses
2. Add more corpus texts for richer educational context coverage
3. Enhance teacher analytics dashboard with charts and detailed metrics
4. Upgrade to OpenAI embeddings for even better semantic search
5. Add automated tests for moderation, RAG, and chat functionality
6. Deploy to production with Replit's one-click deployment

## User Preferences
- User prefers step-by-step implementation approach
- Pause after completing each step for user confirmation
- Keep implementation simple and production-ready
- Easy to extend for future features

## Tech Stack Summary
- **Backend**: FastAPI 0.115.0 (Python 3.11)
- **Frontend**: Next.js 14 (React 18, TypeScript, Tailwind CSS)
- **Database**: SQLite with sqlite-utils
- **AI**: OpenAI 1.43.0 (using user's own API key)
- **Vector Search**: FAISS 1.9.0 with TF-IDF embeddings + fallback
- **Streaming**: Server-Sent Events (SSE) for real-time chat
- **Moderation**: Comprehensive safety checks + OpenAI moderation API
- **Deployment**: Dual-process Replit workflows

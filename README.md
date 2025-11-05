# Bhabna Bondhu - Education Chat Tool

A production-ready educational chat platform where students (Grades 6-10) learn through conversations with 8 culturally diverse classic thinkers.

## 📚 Overview

Bhabna Bondhu provides an interactive learning environment where students can:
- Chat with AI-powered personas representing classic thinkers (Socrates, Confucius, Ibn Rushd, etc.)
- Select their grade level (6-10) for age-appropriate responses
- Choose conversation modes (Explain, Debate, Explore)
- Receive answers grounded in curated educational texts using RAG (Retrieval-Augmented Generation)
- Learn safely with comprehensive content moderation

Teachers can:
- Monitor conversations and submit feedback
- Enable/disable personas
- Export conversation data as CSV
- Track moderation events

## 🚀 Quick Start on Replit

### Running the Application

Both backend and frontend workflows are configured and run automatically:

1. **Backend** (Port 8000):
   - Runs FastAPI server with RAG, moderation, and chat endpoints
   - Auto-starts via `server` workflow
   - View logs in the Replit console

2. **Frontend** (Port 5000):
   - Runs Next.js development server
   - Auto-starts via `web` workflow
   - Access at the Replit webview URL

### Manual Start (if needed)

```bash
# Backend
cd server && python -m uvicorn main:app --host 0.0.0.0 --port 8000

# Frontend
cd web && npm run dev
```

## 🔑 Environment Variables

Required secrets (set in Replit Secrets):
- `OPENAI_API_KEY` - Your OpenAI API key
- `SESSION_SECRET` - Application secret for admin endpoints

Optional:
- `USE_OPENAI_MODERATION` - Enable OpenAI moderation API (default: true)

## 📖 Architecture

### Backend (`/server/`)
- **FastAPI** - Modern Python web framework
- **FAISS** - Vector search for RAG over educational texts
- **OpenAI** - AI persona responses (gpt-4-turbo)
- **SQLite** - Conversation and feedback storage
- **Content Moderation** - Multi-layer safety (banned words + OpenAI API)

### Frontend (`/web/`)
- **Next.js 14** - React framework with App Router
- **Tailwind CSS** - Utility-first styling
- **TypeScript** - Type-safe development

### Key Features
1. **RAG System**: Retrieves relevant snippets from educational corpus
2. **Grade-Appropriate Responses**: Token limits by grade level (6-7: 150 tokens, 8: 200 tokens, 9-10: 300 tokens)
3. **Safety First**: Banned words filter, content moderation, friendly refusal messages
4. **8 Diverse Personas**: Socrates, Confucius, Ibn Rushd, Mary Wollstonecraft, Rabindranath Tagore, Ibn Sina, Hypatia, Seneca

## 📝 How to Add New Educational Texts

### 1. Add Text File to Corpus

Create a new `.txt` file in `/server/data/corpus/`:

```bash
# Example: Add Plato's Republic
nano server/data/corpus/plato_republic.txt
```

**Format Guidelines**:
- Plain text format
- Include title/source at top: "Plato - The Republic (Public Domain)"
- Break into logical sections with headings
- Keep paragraphs readable (not too long)
- 1000-3000 words per file recommended

### 2. Rebuild the RAG Index

Two methods:

**Method A: API Endpoint** (Requires APP_SECRET)
```bash
curl -X POST http://localhost:8000/api/reindex \
  -H "app-secret: your-session-secret-here"
```

**Method B: Manual Rebuild**
```bash
cd server
python -c "from rag import rag_system; rag_system.build_index()"
```

### 3. Verify

```bash
curl http://localhost:8000/health
# Check index_ready:true and note the chunk count
```

The system will automatically:
- Chunk texts into 800-1200 token segments with 150-token overlap
- Build TF-IDF embeddings
- Create FAISS index for fast retrieval
- Save index to `/server/data/models/`

## 👤 How to Add a New Persona

### 1. Edit Personas Configuration

Edit `/server/data/personas.yaml`:

```yaml
personas:
  # ... existing personas ...
  
  - id: aristotle
    display_name: Aristotle
    era: Ancient Greece (384-322 BCE)
    avatar: 🧠
    voice: analytical, systematic, emphasizing observation and logic
    strengths:
      - logic
      - biology
      - ethics
      - politics
    safe_topics:
      - virtue
      - logic
      - nature
      - government
      - science
    sample_questions:
      - What is the natural purpose of this?
      - How do we define the middle path?
      - What does observation tell us?
```

**Required Fields**:
- `id`: Unique identifier (lowercase, no spaces)
- `display_name`: Full name as displayed
- `era`: Historical period
- `avatar`: Single emoji
- `voice`: Description of speaking style
- `strengths`: List of expertise areas
- `safe_topics`: List of appropriate discussion topics
- `sample_questions`: Example questions the persona might ask

### 2. Restart Server

```bash
# Workflow will auto-restart, or manually:
cd server && pkill -f uvicorn && python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### 3. Verify

```bash
curl http://localhost:8000/api/personas | python -m json.tool
# Should see your new persona in the list
```

The frontend will automatically display the new persona card!

## 🧪 Running Tests

```bash
cd server
pip install pytest
pytest tests/ -v
```

**Test Coverage**:
- `test_moderation.py` - Content safety, grade-level limits
- `test_personas.py` - Persona loading, prompt assembly

## 📊 API Endpoints

### Public Endpoints
- `GET /health` - Health check with status and persona count
- `GET /api/personas` - List all available personas
- `POST /api/chat` - Send message (non-streaming JSON response)
- `POST /api/chat/stream` - Send message (streaming SSE)
- `POST /api/feedback` - Submit teacher feedback
- `GET /api/conversations` - Get recent conversation history

### Admin Endpoints
- `POST /api/reindex` - Rebuild RAG index (requires APP_SECRET header)

### Example Chat Request

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "persona_id": "socrates",
    "message": "Is it okay to lie?",
    "grade_level": 8,
    "mode": "explain",
    "history": []
  }'
```

**Response includes**:
- `response`: AI-generated reply
- `conversation_id`: Session identifier
- `message_id`: For feedback tracking
- `sources`: RAG snippets used (if any)
- `moderation_flagged`: Safety status

## 🔒 Content Moderation

Three-layer safety system:

1. **Banned Words Filter**: Blocks inappropriate language with friendly message
2. **Length Validation**: 1-2000 character limit
3. **OpenAI Moderation API**: Catches harmful content categories

**Friendly Refusals**: Students see age-appropriate redirection instead of technical errors:
> "I'm here to help you learn about history, philosophy, and ideas! Let's focus on educational topics that are appropriate for school."

## 📐 Grade-Appropriate Features

### Response Length by Grade
- **Grades 6-7**: 3-5 sentences (150 tokens max)
- **Grade 8**: 4-6 sentences (200 tokens max)
- **Grades 9-10**: 5-8 sentences (300 tokens max)

### Conversation Style Rules
- Ask ONE question per response (Socratic method)
- End most replies with a question
- Cite sources explicitly when RAG is used
- Avoid harmful advice
- Stay in historical character

## 🗃️ Database Schema

### Tables
- `conversations` - Conversation metadata
- `messages` - Individual chat messages with persona, grade level, sources
- `feedback` - Teacher ratings and notes
- `safety` - Moderation events (only flagged content logged)

### Location
`/server/data/bhabna_bondhu.db` (SQLite)

## 🚧 Known Limitations & Next Steps

### Current Limitations
1. **No User Authentication**: Single anonymous session per browser
2. **In-Memory Only**: No persistent user accounts or class rosters
3. **No Voice/Audio**: Text-only conversations
4. **No Quiz Export**: Can't generate quizzes from conversations
5. **English Only**: No internationalization (i18n) support yet
6. **Rate Limiting**: Not implemented (30 req/user/day recommended)

### Recommended Next Steps

#### Immediate (Production Readiness)
1. Add rate limiting (30 requests/user/day)
2. Implement user authentication (Firebase, Auth0, or Replit Auth)
3. Add i18n support for Bangla/English
4. Deploy to production using Replit Deployments

#### Short-term Enhancements
1. Voice input/output (Web Speech API + OpenAI TTS)
2. Quiz generation from conversation history
3. Enhanced teacher analytics dashboard with charts
4. More diverse corpus texts (100+ curated sources)
5. Upgrade to OpenAI embeddings for better semantic search

#### Long-term Vision
1. Class roster and assignment management
2. Personalized learning paths
3. Parent/guardian monitoring portal
4. Multi-language support (10+ languages)
5. Mobile app (React Native)
6. Gamification and achievement system

## 📁 Project Structure

```
/
├── server/                 # Backend (FastAPI)
│   ├── data/
│   │   ├── corpus/         # Educational text files
│   │   ├── models/         # FAISS index files
│   │   ├── personas.yaml   # Persona configurations
│   │   ├── stopwords.txt   # RAG stop words
│   │   └── bhabna_bondhu.db # SQLite database
│   ├── tests/              # Pytest test suite
│   ├── main.py             # FastAPI application
│   ├── schemas.py          # Pydantic models
│   ├── db.py               # Database operations
│   ├── llm.py              # OpenAI integration
│   ├── moderation.py       # Content safety
│   ├── personas.py         # Persona system
│   ├── rag.py              # RAG vector search
│   ├── utils.py            # Helpers
│   └── requirements.txt    # Python dependencies
├── web/                    # Frontend (Next.js)
│   ├── app/
│   │   ├── page.tsx        # Main chat page
│   │   ├── teacher/        # Teacher panel
│   │   ├── layout.tsx      # Root layout
│   │   └── globals.css     # Global styles
│   ├── components/         # React components
│   ├── lib/                # Utilities (API client)
│   ├── package.json        # Node dependencies
│   └── next.config.js      # Next.js config
├── README.md               # This file
└── replit.md              # Project memory/documentation
```

## 🤝 Contributing

### Code Style
- Python: Follow PEP 8
- TypeScript: Use Prettier formatting
- Comments: Clear docstrings for all functions
- Testing: Add tests for new moderation rules or persona features

### Adding Features
1. Update `replit.md` with changes
2. Add tests for new functionality
3. Update this README if user-facing
4. Test manually before committing

## 📄 License

Educational use. Corpus texts are public domain or adapted educational content.
OpenAI API usage subject to OpenAI terms of service.

## 🙏 Acknowledgments

Classic thinkers represented: Socrates, Confucius, Ibn Rushd (Averroes), Mary Wollstonecraft, Rabindranath Tagore, Ibn Sina (Avicenna), Hypatia of Alexandria, Seneca the Younger.

---

**Built with ❤️ for curious minds** 🌟

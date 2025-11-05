# Bhabna Bondhu - Education Chat Tool

An interactive education chat tool for Grades 6–10 that allows students to role-play conversations with classic thinkers (personas), supports RAG (Retrieval-Augmented Generation) over public-domain texts, and enables teachers to log feedback.

## Tech Stack

- **Backend**: FastAPI (Python) with keyword-based search and SQLite for logging
- **Frontend**: Next.js (React + Tailwind CSS)
- **AI**: OpenAI (using your own API key)

## Project Structure

```
.
├── backend/          # FastAPI backend
│   ├── main.py       # Main FastAPI application
│   ├── models.py     # Database models
│   ├── personas.py   # AI persona definitions
│   ├── rag.py        # RAG system with FAISS
│   └── requirements.txt
├── frontend/         # Next.js frontend
│   ├── src/
│   │   ├── app/      # Next.js app directory
│   │   └── components/
│   └── package.json
├── .env              # Environment variables (create from .env.example)
└── README.md
```

## Setup Instructions

### 1. Environment Variables

Your OpenAI API key is securely stored in Replit Secrets and automatically available to the application.

If you need to update it:
1. Go to the "Secrets" tab in Replit (Tools → Secrets)
2. Update the `OPENAI_API_KEY` value
3. Restart the workflows

### 2. Install Dependencies

Dependencies will be installed automatically when you start the project in Replit.

### 3. Run the Application

This project uses dual-process configuration to run both backend and frontend simultaneously.

Simply click the **Run** button in Replit, or use:

```bash
# The workflows will automatically start both services:
# - Backend: http://localhost:8000 (FastAPI)
# - Frontend: http://localhost:5000 (Next.js - proxied to port 5000)
```

### 4. Access the Application

- **Frontend**: Click the webview in Replit
- **API Docs**: Backend API documentation available at `/docs` endpoint

## Features

- **AI Personas**: Chat with classic thinkers like Socrates, Newton, Curie, etc.
- **RAG System**: Context-aware responses using public-domain educational texts
- **Teacher Feedback**: Log and track feedback on AI responses
- **Conversation History**: SQLite-based logging of all interactions

## Development

### Backend (FastAPI)

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend (Next.js)

```bash
cd frontend
npm run dev
```

## API Endpoints

- `GET /api/personas` - List all available personas
- `POST /api/chat` - Send a message to a persona
- `POST /api/feedback` - Submit teacher feedback
- `GET /api/conversations` - Retrieve conversation history

## License

MIT License - Educational purposes

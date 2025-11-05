const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Persona {
  id: string;
  display_name: string;
  era: string;
  voice: string;
  strengths: string[];
  safe_topics: string[];
  sample_questions: string[];
  avatar: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{ text: string; source: string }>;
}

export interface ChatRequest {
  persona_id: string;
  message: string;
  conversation_id?: string;
  history: ChatMessage[];
  grade_level: number;
  mode: 'explain' | 'debate' | 'explore';
}

export interface ChatResponse {
  response: string;
  conversation_id: string;
  message_id: number;
  sources?: Array<{ text: string; source: string }>;
  moderation_flagged: boolean;
}

export interface FeedbackRequest {
  message_id: string;
  rating: number;
  note?: string;
}

export interface Conversation {
  id: string;
  persona_id: string;
  grade_level: number;
  message_count: number;
  created_at: string;
}

export const api = {
  async getPersonas(): Promise<Persona[]> {
    const response = await fetch('/api/personas');
    if (!response.ok) throw new Error('Failed to fetch personas');
    return response.json();
  },

  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to send message');
    }
    
    return response.json();
  },

  async submitFeedback(request: FeedbackRequest): Promise<void> {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    
    if (!response.ok) {
      throw new Error('Failed to submit feedback');
    }
  },

  async getConversations(): Promise<{ conversations: Conversation[] }> {
    const response = await fetch('/api/conversations');
    if (!response.ok) throw new Error('Failed to fetch conversations');
    return response.json();
  },
};

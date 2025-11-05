/**
 * API client for Bhabna Bondhu backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Persona {
  id: string;
  name: string;
  era: string;
  field: string;
  description: string;
  avatar: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
}

export interface ChatRequest {
  persona_id: string;
  message: string;
  conversation_id?: string;
}

export interface ChatResponse {
  response: string;
  conversation_id: string;
  sources?: string[];
  moderation_flagged: boolean;
}

export interface FeedbackRequest {
  conversation_id: string;
  message_id: string;
  rating: number;
  comment?: string;
}

export const api = {
  // Get all available personas
  async getPersonas(): Promise<Persona[]> {
    const response = await fetch('/api/personas');
    if (!response.ok) throw new Error('Failed to fetch personas');
    return response.json();
  },

  // Send a chat message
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

  // Submit feedback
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

  // Get conversation history
  async getConversations() {
    const response = await fetch('/api/conversations');
    if (!response.ok) throw new Error('Failed to fetch conversations');
    return response.json();
  },
};

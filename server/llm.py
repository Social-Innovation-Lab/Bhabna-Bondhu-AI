"""
LLM integration using OpenAI
Handles chat completions with persona prompts
"""

import os
from typing import List, Dict, Optional
from openai import OpenAI

# the newest OpenAI model is "gpt-5" which was released August 7, 2025.
# do not change this unless explicitly requested by the user
DEFAULT_MODEL = "gpt-5"

# Initialize OpenAI client
# This is using OpenAI's API, which points to OpenAI's API servers and requires your own API key.
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))


def generate_persona_response(
    persona_prompt: str,
    user_message: str,
    conversation_history: Optional[List[Dict[str, str]]] = None,
    rag_context: Optional[str] = None,
    model: str = DEFAULT_MODEL,
) -> str:
    """
    Generate a response from the AI persona
    
    Args:
        persona_prompt: System prompt defining the persona
        user_message: User's current message
        conversation_history: Optional list of previous messages
        rag_context: Optional context from RAG system
        model: OpenAI model to use
        
    Returns:
        AI-generated response
    """
    messages = []
    
    # Build system prompt with RAG context if available
    system_content = persona_prompt
    if rag_context:
        system_content += f"\n\nRelevant educational context:\n{rag_context}"
    
    messages.append({
        "role": "system",
        "content": system_content
    })
    
    # Add conversation history if available
    if conversation_history:
        messages.extend(conversation_history)
    
    # Add current user message
    messages.append({
        "role": "user",
        "content": user_message
    })
    
    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            max_completion_tokens=2048,
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        raise Exception(f"Failed to generate response: {str(e)}")


def moderate_content(text: str) -> Dict:
    """
    Check content using OpenAI's moderation API
    
    Args:
        text: Content to moderate
        
    Returns:
        Moderation result with flagged status and categories
    """
    try:
        response = client.moderations.create(input=text)
        result = response.results[0]
        
        return {
            "flagged": result.flagged,
            "categories": result.categories.model_dump() if hasattr(result.categories, 'model_dump') else {},
        }
    except Exception as e:
        print(f"Moderation check failed: {e}")
        return {"flagged": False, "categories": {}}

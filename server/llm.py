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
    system_prompt: str,
    user_message: str,
    conversation_history: Optional[List[Dict[str, str]]] = None,
    context_snippets: Optional[List[Dict]] = None,
    model: str = DEFAULT_MODEL,
    stream: bool = False,
):
    """
    Generate a response from the AI persona
    
    Args:
        system_prompt: System prompt defining the persona
        user_message: User's current message
        conversation_history: Optional list of previous messages
        context_snippets: Optional RAG context snippets [{'text':..., 'source':...}]
        model: OpenAI model to use
        stream: Whether to stream the response
        
    Returns:
        AI-generated response (string if not streaming, generator if streaming)
    """
    messages = []
    
    # Build system prompt with RAG ground-truth block if snippets provided
    system_content = system_prompt
    if context_snippets:
        rag_block = "\n\n=== FACTUAL CONTEXT (Use only these snippets for factual claims) ===\n\n"
        for i, snippet in enumerate(context_snippets, 1):
            rag_block += f"[Source {i} - {snippet.get('source', 'Unknown')}]:\n{snippet['text']}\n\n"
        rag_block += "=== END CONTEXT ===\n"
        system_content = system_prompt + rag_block
    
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
            stream=stream,
        )
        
        if stream:
            return response  # Return generator for streaming
        else:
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

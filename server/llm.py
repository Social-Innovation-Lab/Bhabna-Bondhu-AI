"""
LLM integration using OpenAI
Handles chat completions with persona prompts
"""

import os
from typing import List, Dict, Optional
from openai import OpenAI

# Using gpt-4-turbo as the default model (gpt-5 has issues with empty responses)
DEFAULT_MODEL = "gpt-4-turbo"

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
    max_tokens: int = 200,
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
        max_tokens: Maximum tokens for response (grade-appropriate)
        
    Returns:
        AI-generated response (string if not streaming, generator if streaming)
        If context_snippets provided, also returns sources list
    """
    messages = []
    
    # Build system prompt with RAG ground-truth block if snippets provided
    system_content = system_prompt
    sources_used = []
    
    if context_snippets:
        rag_block = "\n\n=== FACTUAL CONTEXT (Cite these sources in your response) ===\n\n"
        for i, snippet in enumerate(context_snippets, 1):
            source_label = snippet.get('source', 'Unknown')
            rag_block += f"[Source {i} - {source_label}]:\n{snippet['text']}\n\n"
            sources_used.append(source_label)
        rag_block += "=== END CONTEXT ===\n"
        rag_block += "\nIMPORTANT: When using information from these sources, cite them at the END of your response as 'Source: [title]'\n"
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
            max_tokens=max_tokens,
            stream=stream,
        )
        
        if stream:
            return response  # Return generator for streaming
        else:
            # Extract text from response
            message = response.choices[0].message
            if hasattr(message, 'content') and isinstance(message.content, str):
                return message.content
            elif hasattr(message, 'content') and isinstance(message.content, list):
                # For structured responses, join text parts
                return ''.join(part.text for part in message.content if hasattr(part, 'text'))
            else:
                return message.content or ""
        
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

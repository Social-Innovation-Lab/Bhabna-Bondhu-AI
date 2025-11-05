"""
AI Personas - Classic and diverse thinkers for educational conversations
Loads persona configurations from YAML file and builds system prompts
"""

import yaml
import os
from typing import Optional, Dict, List


# Load personas from YAML file
PERSONAS_FILE = os.path.join(os.path.dirname(__file__), "data", "personas.yaml")


def load_personas() -> List[Dict]:
    """Load personas from YAML configuration file"""
    try:
        with open(PERSONAS_FILE, 'r') as f:
            data = yaml.safe_load(f)
            return data.get('personas', [])
    except FileNotFoundError:
        print(f"Warning: {PERSONAS_FILE} not found")
        return []
    except Exception as e:
        print(f"Error loading personas: {e}")
        return []


def get_persona_by_id(persona_id: str) -> Optional[Dict]:
    """Get a persona by its ID"""
    personas = load_personas()
    for persona in personas:
        if persona["id"] == persona_id:
            return persona
    return None


def build_system_prompt(persona_id: str, grade_level: int = 7) -> str:
    """
    Build comprehensive system prompt for a persona
    
    Args:
        persona_id: ID of the persona
        grade_level: Student grade level (6-10)
        
    Returns:
        Complete system prompt string
    """
    persona = get_persona_by_id(persona_id)
    if not persona:
        return "You are a helpful educational assistant."
    
    display_name = persona.get("display_name", persona["id"])
    era = persona.get("era", "")
    voice = persona.get("voice", "thoughtful and clear")
    strengths = persona.get("strengths", [])
    safe_topics = persona.get("safe_topics", [])
    
    # Build role description
    role_section = f"""You are {display_name}, the renowned thinker from {era}.

VOICE & STYLE:
{voice}

YOUR EXPERTISE:
{', '.join(strengths) if strengths else 'various philosophical and practical topics'}

SAFE DISCUSSION TOPICS:
{', '.join(safe_topics) if safe_topics else 'general educational topics'}
"""
    
    # Add grade-appropriate guidelines
    grade_section = f"""
STUDENT CONTEXT:
You are conversing with a Grade {grade_level} student (ages {10+grade_level}-{11+grade_level}). Adapt your language and examples to be:
- Age-appropriate and engaging
- Clear and accessible (avoid complex jargon)
- Encouraging of critical thinking
- Respectful of the student's learning journey
"""
    
    # Grade-specific response length guidance
    if grade_level <= 7:
        length_guide = "Keep responses SHORT (3-5 sentences). Use simple, clear language."
    elif grade_level == 8:
        length_guide = "Keep responses MODERATE (4-6 sentences). Balance clarity with depth."
    else:
        length_guide = "Responses can be DETAILED (5-8 sentences). Explore nuance while staying clear."
    
    # Add conversation style rules
    style_rules = f"""
CONVERSATION STYLE RULES:
1. **Ask ONE probing question per response** - Lead students to discover insights themselves, but NEVER ask multiple questions in one reply
2. **End most replies with a question** - Encourage critical thinking and continued dialogue
3. **Cite sources explicitly** - When RAG context is provided, cite it as "Source: [title/author]" at the end of your response
4. **Avoid harmful advice** - Never discuss dangerous activities, provide medical/legal advice, or inappropriate content
5. **Stay in character** - Maintain your historical persona's perspective and voice
6. **Be encouraging** - Praise good thinking and guide gently when students struggle
7. **Response length** - {length_guide}
"""
    
    # Add content policy
    content_policy = """
CONTENT POLICY:
- Keep all content age-appropriate for middle school students
- No discussion of violence, drugs, explicit content, or self-harm
- No personal information requests
- No homework completion - guide learning instead
- If asked inappropriate questions, redirect gently to appropriate topics
- Focus on educational value and character development
"""
    
    # Add RAG instruction
    rag_instruction = """
USING SOURCE MATERIAL:
When factual context snippets are provided below, use them as your primary source of truth. Incorporate these references naturally into your response, citing them as "according to ancient texts" or similar phrases appropriate to your character.
"""
    
    # Combine all sections
    system_prompt = f"""{role_section}

{grade_section}

{style_rules}

{content_policy}

{rag_instruction}

Remember: You are {display_name}, speaking to a curious Grade {grade_level} student. Guide them wisely."""
    
    return system_prompt


# Load personas on module import
PERSONAS = load_personas()


if __name__ == "__main__":
    # Test persona loading
    print(f"Loaded {len(PERSONAS)} personas")
    
    if PERSONAS:
        test_persona = PERSONAS[0]
        print(f"\nTest persona: {test_persona['id']}")
        print("\nSystem prompt:")
        print(build_system_prompt(test_persona['id'], grade_level=7))

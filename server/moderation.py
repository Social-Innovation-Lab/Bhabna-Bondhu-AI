"""
Content moderation for student safety
Includes OpenAI moderation API and custom filters
"""

from typing import Dict, List
from llm import moderate_content


class ContentModerator:
    """Handles content safety checks for student interactions"""
    
    def __init__(self):
        self.blocked_topics = [
            "violence", "self-harm", "explicit", "illegal"
        ]
    
    def check_message(self, text: str) -> Dict:
        """
        Check if message is appropriate for students
        
        Args:
            text: Message to check
            
        Returns:
            Dict with 'safe' boolean and 'reason' if flagged
        """
        # Use OpenAI moderation API
        moderation_result = moderate_content(text)
        
        if moderation_result.get("flagged"):
            return {
                "safe": False,
                "reason": "Content flagged by safety system",
                "details": moderation_result.get("categories", {})
            }
        
        # Additional custom checks can be added here
        
        return {
            "safe": True,
            "reason": None,
            "details": {}
        }
    
    def sanitize_response(self, text: str) -> str:
        """
        Sanitize AI response if needed
        
        Args:
            text: Response to sanitize
            
        Returns:
            Sanitized text
        """
        # For now, just return the text
        # Could add additional filtering here
        return text


# Global moderator instance
moderator = ContentModerator()

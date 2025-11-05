"""
Content moderation for student safety
Includes banned words filter, length caps, and optional OpenAI moderation API
"""

import os
import re
from typing import Dict, List
from openai import OpenAI


class ContentModerator:
    def __init__(self):
        """Initialize content moderator"""
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.use_openai_moderation = os.getenv("USE_OPENAI_MODERATION", "true").lower() == "true"
        
        # Banned words/phrases (simplified list - expand as needed)
        self.banned_patterns = [
            r'\b(drugs?|cocaine|heroin|meth)\b',
            r'\b(kill|murder|suicide|self-?harm)\b',
            r'\b(porn|xxx|sex|naked)\b',
            r'\b(hack|cheat|steal)\b',
            r'\b(damn|hell|shit|fuck|ass)\b',  # Profanity
        ]
        
        # Compile regex patterns
        self.compiled_patterns = [re.compile(pattern, re.IGNORECASE) for pattern in self.banned_patterns]
        
        # Content limits
        self.max_message_length = 2000
        self.min_message_length = 1
    
    def check_length(self, text: str) -> Dict:
        """Check if message length is within acceptable range"""
        length = len(text.strip())
        
        if length < self.min_message_length:
            return {
                "allowed": False,
                "reason": "Message is too short"
            }
        
        if length > self.max_message_length:
            return {
                "allowed": False,
                "reason": f"Message exceeds {self.max_message_length} characters"
            }
        
        return {"allowed": True, "reason": ""}
    
    def check_banned_words(self, text: str) -> Dict:
        """Check for banned words and phrases"""
        for pattern in self.compiled_patterns:
            if pattern.search(text):
                return {
                    "allowed": False,
                    "reason": "inappropriate_language",
                    "friendly_message": ("Let's keep our conversation respectful and focused on learning! "
                                       "Please rephrase your question in a study-appropriate way.")
                }
        
        return {"allowed": True, "reason": ""}
    
    def check_with_openai(self, text: str) -> Dict:
        """Use OpenAI moderation API (optional, requires API call)"""
        try:
            response = self.client.moderations.create(input=text)
            result = response.results[0]
            
            if result.flagged:
                # Get flagged categories
                flagged_categories = [cat for cat, flagged in result.categories.model_dump().items() if flagged]
                
                # Return friendly, age-appropriate refusal message
                return {
                    "allowed": False,
                    "reason": "inappropriate_content",
                    "friendly_message": self._get_friendly_refusal(flagged_categories)
                }
            
            return {"allowed": True, "reason": ""}
        except Exception as e:
            print(f"OpenAI moderation error: {e}")
            # Don't block on moderation API failures
            return {"allowed": True, "reason": ""}
    
    def _get_friendly_refusal(self, categories: List[str]) -> str:
        """Generate friendly, educational refusal message"""
        return ("I'm here to help you learn about history, philosophy, and ideas! "
                "Let's focus on educational topics that are appropriate for school. "
                "Try asking about ethics, science, logic, or other fascinating subjects instead!")
    
    def get_max_response_tokens(self, grade_level: int) -> int:
        """
        Get maximum response tokens based on grade level
        
        Args:
            grade_level: Student grade (6-10)
            
        Returns:
            Maximum tokens for response
        """
        # Grade 6-7: Shorter, simpler responses (3-5 sentences)
        if grade_level <= 7:
            return 150
        # Grade 8: Medium responses (4-6 sentences)
        elif grade_level == 8:
            return 200
        # Grade 9-10: Longer, more detailed responses (5-8 sentences)
        else:
            return 300
    
    def check_message(self, text: str) -> Dict:
        """
        Run all moderation checks
        
        Returns:
            Dict with 'allowed' (bool), 'reason' (str), and optional 'friendly_message' (str)
        """
        # Check length
        length_check = self.check_length(text)
        if not length_check["allowed"]:
            return length_check
        
        # Check banned words
        banned_check = self.check_banned_words(text)
        if not banned_check["allowed"]:
            return banned_check
        
        # Optionally check with OpenAI
        if self.use_openai_moderation:
            openai_check = self.check_with_openai(text)
            if not openai_check["allowed"]:
                return openai_check
        
        return {"allowed": True, "reason": ""}


# Global instance
moderator = ContentModerator()

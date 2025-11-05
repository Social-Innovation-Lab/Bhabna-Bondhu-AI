"""
Test suite for content moderation
"""

import pytest
from moderation import moderator


def test_check_banned_words():
    """Test that banned words are properly detected"""
    result = moderator.check_banned_words("this is a fuck test")
    assert result["allowed"] == False
    assert "friendly_message" in result
    assert "respectful" in result["friendly_message"].lower()


def test_check_clean_message():
    """Test that clean messages pass moderation"""
    result = moderator.check_banned_words("What is virtue?")
    assert result["allowed"] == True


def test_length_limits():
    """Test message length validation"""
    # Too short
    result = moderator.check_length("")
    assert result["allowed"] == False
    
    # Just right
    result = moderator.check_length("Hello there")
    assert result["allowed"] == True
    
    # Too long
    long_message = "x" * 3000
    result = moderator.check_length(long_message)
    assert result["allowed"] == False


def test_grade_level_token_limits():
    """Test grade-appropriate response token limits"""
    # Grade 6-7: Shorter responses
    tokens_6 = moderator.get_max_response_tokens(6)
    tokens_7 = moderator.get_max_response_tokens(7)
    assert tokens_6 == 150
    assert tokens_7 == 150
    
    # Grade 8: Medium responses
    tokens_8 = moderator.get_max_response_tokens(8)
    assert tokens_8 == 200
    
    # Grade 9-10: Longer responses
    tokens_9 = moderator.get_max_response_tokens(9)
    tokens_10 = moderator.get_max_response_tokens(10)
    assert tokens_9 == 300
    assert tokens_10 == 300


def test_full_moderation_check():
    """Test complete moderation pipeline"""
    # Clean message should pass
    result = moderator.check_message("What is the meaning of life?")
    assert result["allowed"] == True
    assert result["reason"] == ""
    
    # Inappropriate message should be blocked with friendly message
    result = moderator.check_message("shit this is hard")
    assert result["allowed"] == False
    assert "friendly_message" in result


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

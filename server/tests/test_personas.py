"""
Test suite for persona system
"""

import pytest
from personas import load_personas, get_persona_by_id, build_system_prompt


def test_load_personas():
    """Test that personas load correctly from YAML"""
    personas = load_personas()
    assert len(personas) == 8
    assert all("id" in p for p in personas)
    assert all("display_name" in p for p in personas)


def test_get_persona_by_id():
    """Test retrieving specific persona"""
    socrates = get_persona_by_id("socrates")
    assert socrates is not None
    assert socrates["display_name"] == "Socrates"
    assert socrates["id"] == "socrates"
    
    # Test non-existent persona
    fake = get_persona_by_id("fake_persona")
    assert fake is None


def test_system_prompt_structure():
    """Test that system prompts are properly formatted"""
    prompt = build_system_prompt("socrates", grade_level=8)
    
    # Check key components are present
    assert "Socrates" in prompt
    assert "Grade 8" in prompt
    assert "CONVERSATION STYLE RULES" in prompt
    assert "ONE probing question" in prompt  # ask-one-question rule
    assert "CONTENT POLICY" in prompt
    
    # Check prompt is reasonably long (comprehensive)
    assert len(prompt) > 1000


def test_grade_specific_length_guidance():
    """Test that prompts include grade-appropriate length guidance"""
    # Grade 6-7: Short responses
    prompt_grade_6 = build_system_prompt("socrates", grade_level=6)
    assert "SHORT" in prompt_grade_6
    assert "3-5 sentences" in prompt_grade_6
    
    # Grade 8: Medium responses
    prompt_grade_8 = build_system_prompt("socrates", grade_level=8)
    assert "MODERATE" in prompt_grade_8
    assert "4-6 sentences" in prompt_grade_8
    
    # Grade 9-10: Detailed responses
    prompt_grade_10 = build_system_prompt("socrates", grade_level=10)
    assert "DETAILED" in prompt_grade_10
    assert "5-8 sentences" in prompt_grade_10


def test_all_personas_have_required_fields():
    """Test that all personas have required configuration"""
    personas = load_personas()
    
    required_fields = ["id", "display_name", "era", "voice", "strengths"]
    
    for persona in personas:
        for field in required_fields:
            assert field in persona, f"Persona {persona.get('id')} missing {field}"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

"""Language detection service."""

import re
from app.models.commands import Language

# Swahili indicators
SWAHILI_PATTERNS = [
    r'\bhabari\b', r'\bsaidia\b', r'\bhali\s+ya\s+hewa\b', r'\bbei\b',
    r'\bkozi\b', r'\bjiandikishe\b', r'\blugha\b', r'\bmawasiliano\b',
    r'\basante\b', r'\bndiyo\b', r'\bhapana\b', r'\btafadhali\b',
    r'\bshamba\b', r'\bmkulima\b', r'\bkilimo\b'
]

# Kikuyu indicators
KIKUYU_PATTERNS = [
    r'\bwĩ\s+mwega\b', r'\bũteithia\b', r'\brĩra\b', r'\bĩĩ\b',
    r'\baca\b', r'\bngai\b', r'\bmũgũnda\b', r'\bmũrĩmi\b'
]


def detect_language(text: str, user_preference: str = "en") -> Language:
    """
    Detect the language of incoming message.

    Priority:
    1. Explicit language indicators in message
    2. Pattern matching for Swahili/Kikuyu
    3. User's stored preference
    4. Default to English

    Args:
        text: Message text to analyze
        user_preference: User's stored language preference

    Returns:
        Detected Language enum value
    """
    text_lower = text.lower()

    # Check for Kikuyu patterns first (more specific)
    for pattern in KIKUYU_PATTERNS:
        if re.search(pattern, text_lower):
            return Language.KIKUYU

    # Check for Swahili patterns
    for pattern in SWAHILI_PATTERNS:
        if re.search(pattern, text_lower):
            return Language.SWAHILI

    # Fall back to user preference or English
    try:
        return Language(user_preference)
    except ValueError:
        return Language.ENGLISH

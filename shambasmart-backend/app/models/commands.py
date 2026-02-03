"""Command system models."""

from enum import Enum
from typing import Optional
from pydantic import BaseModel


class CommandType(str, Enum):
    """Types of commands the system can handle."""
    START = "start"
    HELP = "help"
    WEATHER = "weather"
    MARKET = "market"
    ENROLL = "enroll"
    MY_COURSES = "mycourses"
    LANGUAGE = "language"
    CONTACTS = "contacts"
    UNKNOWN = "unknown"  # Falls through to RAG


class Language(str, Enum):
    """Supported languages."""
    ENGLISH = "en"
    SWAHILI = "sw"
    KIKUYU = "ki"


class ParsedCommand(BaseModel):
    """Result of parsing a user message."""
    command_type: CommandType
    args: list[str] = []
    detected_language: Language = Language.ENGLISH
    original_message: str


class CommandResponse(BaseModel):
    """Response from command execution."""
    text: str
    language: Language
    success: bool = True
    data: Optional[dict] = None

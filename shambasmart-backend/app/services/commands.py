"""Command routing and execution service."""

import logging
import re
from typing import Optional

from app.models.commands import (
    CommandType, Language, ParsedCommand, CommandResponse
)
from app.services.language import detect_language

logger = logging.getLogger(__name__)

# Command patterns (order matters - more specific first)
COMMAND_PATTERNS = [
    # Enrollment commands
    (r'^(enroll|jiandikishe|join)\s+(.+)$', CommandType.ENROLL),
    # My courses
    (r'^(mycourses|my\s+courses|kozi\s+zangu)$', CommandType.MY_COURSES),
    # Weather
    (r'^(weather|hali\s+ya\s+hewa|hewa)$', CommandType.WEATHER),
    # Market prices
    (r'^(market|bei|prices|bei\s+za\s+soko)$', CommandType.MARKET),
    # Language change
    (r'^(language|lugha)\s+(en|sw|ki|english|swahili|kikuyu)$', CommandType.LANGUAGE),
    # Help
    (r'^(help|saidia|msaada|\?)$', CommandType.HELP),
    # Start/greeting
    (r'^(start|hi|hello|habari|jambo|wĩ\s+mwega)$', CommandType.START),
    # Contacts
    (r'^(contacts|mawasiliano|contact)$', CommandType.CONTACTS),
]

# Static responses by language
STATIC_RESPONSES = {
    CommandType.START: {
        Language.ENGLISH: """*Welcome to ShambaSmart!*

I'm your AI farming assistant. I can help you with:
- *weather* - Get local weather forecast
- *market* - Check crop prices
- *enroll [course]* - Join a farming course
- *mycourses* - View your enrolled courses
- *language sw/en/ki* - Change language
- *help* - Show this menu

Or just ask me any farming question!""",
        Language.SWAHILI: """*Karibu ShambaSmart!*

Mimi ni msaidizi wako wa kilimo. Naweza kukusaidia na:
- *hali ya hewa* - Pata utabiri wa hali ya hewa
- *bei* - Angalia bei za mazao
- *jiandikishe [kozi]* - Jisajili kwa kozi
- *kozi zangu* - Angalia kozi zako
- *lugha sw/en/ki* - Badilisha lugha
- *saidia* - Onyesha menyu hii

Au niulize swali lolote la kilimo!""",
        Language.KIKUYU: """*Utakario ShambaSmart!*

Ni muteithania waku wa urimi. Ndingiikuteithia na:
- *rira* - Kumeneya uhoro wa rira
- *bei* - Kurora bei cia irio
- *iandiikithia* - Gutema course
- *ruthiomi* - Gucenjia ruthiomi

Kana njurie uhoro wa urimi!"""
    },
    CommandType.HELP: {
        Language.ENGLISH: """*ShambaSmart Commands*

- *weather* - Local weather forecast
- *market* - Current crop prices in Nakuru
- *enroll [course-name]* - Join a course
   Available: seed-saving, soil-health, pest-control
- *mycourses* - Your enrolled courses
- *language [en/sw/ki]* - Change language
- *contacts* - Get support contacts

*Tip:* Just type your farming question and I'll help!""",
        Language.SWAHILI: """*Amri za ShambaSmart*

- *hali ya hewa* - Utabiri wa hali ya hewa
- *bei* - Bei za sasa za mazao Nakuru
- *jiandikishe [jina-la-kozi]* - Jiunge na kozi
   Zinazopatikana: seed-saving, soil-health, pest-control
- *kozi zangu* - Kozi ulizojisajili
- *lugha [en/sw/ki]* - Badilisha lugha
- *mawasiliano* - Pata nambari za msaada

*Kidokezo:* Andika tu swali lako la kilimo na nitakusaidia!""",
        Language.KIKUYU: """*Matu ma ShambaSmart*

- *rira* - Uhoro wa rira
- *bei* - Bei cia irio Nakuru
- *iandiikithia* - Gutema course
- *ruthiomi* - Gucenjia ruthiomi

Andiika kiuria giaku!"""
    },
    CommandType.CONTACTS: {
        Language.ENGLISH: """*ShambaSmart Support*

Website: shambasmart.co.ke
Email: support@shambasmart.co.ke
WhatsApp: +254 700 000 000

*Office Hours:*
Monday - Friday: 8am - 5pm
Saturday: 9am - 1pm

*Nakuru County Agriculture Office:*
Tel: +254 51 2212 345""",
        Language.SWAHILI: """*Msaada wa ShambaSmart*

Tovuti: shambasmart.co.ke
Barua pepe: support@shambasmart.co.ke
WhatsApp: +254 700 000 000

*Saa za Ofisi:*
Jumatatu - Ijumaa: 8am - 5pm
Jumamosi: 9am - 1pm

*Ofisi ya Kilimo Nakuru:*
Simu: +254 51 2212 345""",
        Language.KIKUYU: """*Uteithio wa ShambaSmart*

Website: shambasmart.co.ke
Email: support@shambasmart.co.ke
WhatsApp: +254 700 000 000

*Thaa cia Ofisi:*
Monday - Friday: 8am - 5pm"""
    },
}


class CommandService:
    """Service for parsing and executing WhatsApp commands."""

    def parse_command(
        self,
        message: str,
        user_language: str = "en"
    ) -> ParsedCommand:
        """
        Parse incoming message to determine command type.

        Args:
            message: Raw message text from user
            user_language: User's stored language preference

        Returns:
            ParsedCommand with type, args, and detected language
        """
        text = message.strip()
        text_lower = text.lower()

        # Detect language
        detected = detect_language(text, user_language)

        # Try to match command patterns
        for pattern, cmd_type in COMMAND_PATTERNS:
            match = re.match(pattern, text_lower)
            if match:
                args = list(match.groups()[1:]) if match.lastindex and match.lastindex > 0 else []
                # Filter out the command word itself
                args = [a for a in args if a and a not in ['enroll', 'jiandikishe', 'join', 'language', 'lugha']]
                return ParsedCommand(
                    command_type=cmd_type,
                    args=args,
                    detected_language=detected,
                    original_message=text
                )

        # No command matched - will go to RAG
        return ParsedCommand(
            command_type=CommandType.UNKNOWN,
            args=[],
            detected_language=detected,
            original_message=text
        )

    async def execute(
        self,
        command: ParsedCommand,
        phone: str,
        user_language: str = "en"
    ) -> CommandResponse:
        """
        Execute a parsed command.

        Args:
            command: Parsed command from parse_command()
            phone: User's phone number (for service calls)
            user_language: User's stored language preference

        Returns:
            CommandResponse with text and metadata
        """
        # Use detected language or fall back to user preference
        lang = command.detected_language

        # Handle static commands
        if command.command_type in STATIC_RESPONSES:
            responses = STATIC_RESPONSES[command.command_type]
            text = responses.get(lang, responses[Language.ENGLISH])
            return CommandResponse(text=text, language=lang)

        # Handle dynamic commands (implemented in Plan 02)
        if command.command_type == CommandType.WEATHER:
            return CommandResponse(
                text="Weather service coming in next task...",
                language=lang,
                success=False
            )

        if command.command_type == CommandType.MARKET:
            return CommandResponse(
                text="Market prices service coming in next task...",
                language=lang,
                success=False
            )

        if command.command_type == CommandType.ENROLL:
            return CommandResponse(
                text="Enrollment service coming in next task...",
                language=lang,
                success=False
            )

        if command.command_type == CommandType.MY_COURSES:
            return CommandResponse(
                text="My courses service coming in next task...",
                language=lang,
                success=False
            )

        if command.command_type == CommandType.LANGUAGE:
            return CommandResponse(
                text="Language change service coming in next task...",
                language=lang,
                success=False
            )

        # Unknown command - placeholder for RAG (Phase 4)
        if lang == Language.SWAHILI:
            text = f"Swali lako: \"{command.original_message}\"\n\nJibu la AI litakuja katika Phase 4."
        elif lang == Language.KIKUYU:
            text = f"Kiuria giaku: \"{command.original_message}\"\n\nNi guka Phase 4."
        else:
            text = f"Your question: \"{command.original_message}\"\n\nAI response coming in Phase 4 (RAG Pipeline)."

        return CommandResponse(
            text=text,
            language=lang,
            success=True,
            data={"requires_rag": True}
        )


def get_command_service() -> CommandService:
    """Dependency injection for CommandService."""
    return CommandService()

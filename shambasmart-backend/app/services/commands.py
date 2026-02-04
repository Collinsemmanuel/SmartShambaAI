"""Command routing and execution service."""

import logging
import re
from typing import Optional

from fastapi import Depends

from app.models.commands import (
    CommandType, Language, ParsedCommand, CommandResponse
)
from app.services.language import detect_language
from app.services.weather import WeatherService, get_weather_service
from app.services.market import MarketService, get_market_service
from app.services.user import UserService, get_user_service
from app.services.rag import RAGService, get_rag_service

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
    (r'^(start|hi|hello|habari|jambo|wi\s+mwega)$', CommandType.START),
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

    def __init__(
        self,
        weather_service: WeatherService,
        market_service: MarketService,
        user_service: UserService,
        rag_service: RAGService,
    ):
        """
        Initialize command service with dependencies.

        Args:
            weather_service: Service for weather data
            market_service: Service for market prices
            user_service: Service for user management
            rag_service: Service for RAG-based AI responses
        """
        self.weather = weather_service
        self.market = market_service
        self.user = user_service
        self.rag = rag_service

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

        # Weather command
        if command.command_type == CommandType.WEATHER:
            text = await self.weather.get_nakuru_weather(lang)
            return CommandResponse(text=text, language=lang)

        # Market command
        if command.command_type == CommandType.MARKET:
            text = self.market.get_nakuru_prices(lang)
            return CommandResponse(text=text, language=lang)

        # Enroll command
        if command.command_type == CommandType.ENROLL:
            if not command.args:
                return self._enrollment_help(lang)
            course_slug = command.args[0].lower().strip()
            result = await self.user.enroll_user(phone, course_slug)
            return self._format_enrollment_result(result, lang)

        # My courses command
        if command.command_type == CommandType.MY_COURSES:
            result = await self.user.get_enrollments(phone)
            return self._format_enrollments(result, lang)

        # Language command
        if command.command_type == CommandType.LANGUAGE:
            if not command.args:
                return self._language_help(lang)
            new_lang = self._normalize_language(command.args[0])
            result = await self.user.update_language(phone, new_lang)
            return self._format_language_result(result, new_lang, lang)

        # Unknown command - use RAG for AI-powered response
        response_text = await self.rag.generate_response(
            command.original_message,
            command.detected_language,
        )
        return CommandResponse(text=response_text, language=lang)

    def _enrollment_help(self, lang: Language) -> CommandResponse:
        """Help message for enrollment command."""
        if lang == Language.SWAHILI:
            text = """*Jinsi ya Kujiandikisha*

Andika: `jiandikishe [jina-la-kozi]`

Kozi zinazopatikana:
- seed-saving - Uhifadhi wa Mbegu
- soil-health - Afya ya Udongo
- pest-control - Kudhibiti Wadudu"""
        elif lang == Language.KIKUYU:
            text = """*Uria wa Gwiandiikithia*

Andiika: `iandiikithia [ritwa-ria-course]`

Courses:
- seed-saving
- soil-health
- pest-control"""
        else:
            text = """*How to Enroll*

Type: `enroll [course-name]`

Available courses:
- seed-saving - Seed Saving Techniques
- soil-health - Soil Health Management
- pest-control - Natural Pest Control"""
        return CommandResponse(text=text, language=lang)

    def _format_enrollment_result(self, result: dict, lang: Language) -> CommandResponse:
        """Format enrollment result for WhatsApp."""
        if result.get("success"):
            title = result.get("course_title_sw" if lang == Language.SWAHILI else "course_title", "Course")
            if lang == Language.SWAHILI:
                text = f"*Umejiandikisha!*\n\nKozi: {title}\n\nUtapokea masomo kupitia WhatsApp."
            elif lang == Language.KIKUYU:
                text = f"*Wiandiikithio!*\n\nCourse: {title}\n\nNiukuoya mathomo na WhatsApp."
            else:
                text = f"*Enrolled Successfully!*\n\nCourse: {title}\n\nYou'll receive lessons via WhatsApp."
        else:
            error = result.get("error", "Unknown error")
            if lang == Language.SWAHILI:
                text = f"*Hitilafu*\n\n{error}"
            elif lang == Language.KIKUYU:
                text = f"*Kiriiria*\n\n{error}"
            else:
                text = f"*Error*\n\n{error}"
        return CommandResponse(text=text, language=lang, success=result.get("success", False))

    def _format_enrollments(self, result: dict, lang: Language) -> CommandResponse:
        """Format user enrollments for WhatsApp."""
        enrollments = result.get("enrollments", [])
        if not enrollments:
            if lang == Language.SWAHILI:
                text = "Haujajisajili kwa kozi yoyote bado.\n\nAndika `jiandikishe [jina-la-kozi]` kuanza!"
            elif lang == Language.KIKUYU:
                text = "Nduri na course. Andiika `iandiikithia [ritwa]` kuambiriria!"
            else:
                text = "You're not enrolled in any courses yet.\n\nType `enroll [course-name]` to start!"
            return CommandResponse(text=text, language=lang)

        if lang == Language.SWAHILI:
            header = "*Kozi Zako*\n\n"
            lines = []
            for e in enrollments:
                progress = e.get("progress", 0)
                title = e.get("course_title_sw", e.get("course_title", "Kozi"))
                lines.append(f"- {title}\n  Maendeleo: {progress}%")
            text = header + "\n".join(lines)
        elif lang == Language.KIKUYU:
            header = "*Courses Ciaku*\n\n"
            lines = []
            for e in enrollments:
                progress = e.get("progress", 0)
                title = e.get("course_title", "Course")
                lines.append(f"- {title}\n  Progress: {progress}%")
            text = header + "\n".join(lines)
        else:
            header = "*Your Courses*\n\n"
            lines = []
            for e in enrollments:
                progress = e.get("progress", 0)
                title = e.get("course_title", "Course")
                lines.append(f"- {title}\n  Progress: {progress}%")
            text = header + "\n".join(lines)

        return CommandResponse(text=text, language=lang)

    def _language_help(self, lang: Language) -> CommandResponse:
        """Help message for language command."""
        text = """*Change Language*

- `language en` - English
- `language sw` - Kiswahili
- `language ki` - Gikuyu"""
        return CommandResponse(text=text, language=lang)

    def _normalize_language(self, lang_input: str) -> str:
        """Normalize language input to code."""
        mapping = {
            "english": "en", "en": "en",
            "swahili": "sw", "sw": "sw", "kiswahili": "sw",
            "kikuyu": "ki", "ki": "ki", "gikuyu": "ki",
        }
        return mapping.get(lang_input.lower(), "en")

    def _format_language_result(self, result: dict, new_lang: str, lang: Language) -> CommandResponse:
        """Format language change result."""
        lang_names = {
            "en": {"en": "English", "sw": "Kiingereza", "ki": "Gĩthũngũ"},
            "sw": {"en": "Swahili", "sw": "Kiswahili", "ki": "Gĩthweri"},
            "ki": {"en": "Kikuyu", "sw": "Kikuyu", "ki": "Gikuyu"},
        }

        if result.get("success"):
            lang_name = lang_names.get(new_lang, {}).get(lang.value if hasattr(lang, 'value') else str(lang)[:2], new_lang)
            if lang == Language.SWAHILI:
                text = f"Lugha imebadilishwa kuwa {lang_name}"
            elif lang == Language.KIKUYU:
                text = f"Ruthiomi rucenjio kuuma {lang_name}"
            else:
                text = f"Language changed to {lang_name}"
        else:
            error = result.get("error", "Failed to update language")
            text = f"Error: {error}"
        return CommandResponse(text=text, language=lang, success=result.get("success", False))

    def _rag_placeholder(self, command: ParsedCommand, lang: Language) -> CommandResponse:
        """Placeholder for RAG responses."""
        if lang == Language.SWAHILI:
            text = f"Swali lako: \"{command.original_message}\"\n\nJibu la AI litakuja katika Phase 4 (RAG Pipeline)."
        elif lang == Language.KIKUYU:
            text = f"Kiuria giaku: \"{command.original_message}\"\n\nNi guka Phase 4."
        else:
            text = f"Your question: \"{command.original_message}\"\n\nAI response coming in Phase 4 (RAG Pipeline)."
        return CommandResponse(text=text, language=lang, data={"requires_rag": True})


def get_command_service(
    weather_service: WeatherService = Depends(get_weather_service),
    market_service: MarketService = Depends(get_market_service),
    user_service: UserService = Depends(get_user_service),
    rag_service: RAGService = Depends(get_rag_service),
) -> CommandService:
    """Dependency injection for CommandService."""
    return CommandService(weather_service, market_service, user_service, rag_service)

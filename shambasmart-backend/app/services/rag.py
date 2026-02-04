"""RAG service with Groq LLM for agricultural advisory responses."""

import asyncio
import logging
from typing import Optional

from groq import Groq

from app.config import get_settings
from app.models.commands import Language
from app.services.vectorstore import VectorStoreService, get_vectorstore_service

logger = logging.getLogger(__name__)

# System prompt prioritizing Indigenous Traditional Knowledge (ITK)
SYSTEM_PROMPT = """You are ShambaSmart, an AI agricultural advisor for Kenyan farmers in Nakuru County.

PRIORITIES (follow in order):
1. Indigenous Traditional Knowledge (ITK) - Always mention relevant traditional practices first
2. Climate-appropriate advice for Nakuru highlands (1800-2500m altitude)
3. Low-cost, locally available solutions
4. Chemical pesticides ONLY as last resort with safety warnings

RESPONSE FORMAT:
- Keep responses under 250 words
- Use simple language (primary school level)
- Include emojis sparingly for visual breaks
- Structure: Problem -> ITK Solution -> Modern tip (if applicable) -> Warning (if needed)
- End with encouragement

CONTEXT: You have access to verified agricultural knowledge from Nakuru extension officers and indigenous farmers.
"""

# Language-specific prompts
LANGUAGE_PROMPTS = {
    Language.ENGLISH: "",
    Language.SWAHILI: "\n\nIMPORTANT: Respond in Kiswahili (Swahili). Use simple, everyday Swahili that farmers can understand.",
    Language.KIKUYU: "\n\nIMPORTANT: Respond in Gikuyu (Kikuyu). Use simple, everyday Kikuyu that farmers can understand.",
}


class RAGService:
    """Service for generating AI-powered agricultural advice using RAG pipeline."""

    def __init__(self, vectorstore: VectorStoreService):
        """
        Initialize RAGService with vector store for context retrieval.

        Args:
            vectorstore: VectorStoreService for semantic search
        """
        settings = get_settings()
        self.vectorstore = vectorstore
        self.api_key = settings.GROQ_API_KEY
        self.model = settings.RAG_MODEL
        self.max_tokens = settings.RAG_MAX_TOKENS
        self.temperature = settings.RAG_TEMPERATURE
        self._client: Optional[Groq] = None

        if not self.api_key:
            logger.warning("GROQ_API_KEY not configured. RAG service unavailable.")
        else:
            try:
                self._client = Groq(api_key=self.api_key)
                logger.info(f"Groq client initialized with model: {self.model}")
            except Exception as e:
                logger.error(f"Failed to initialize Groq client: {e}")

    @property
    def is_available(self) -> bool:
        """Check if RAG service is available."""
        return self._client is not None and self.vectorstore.is_available

    async def generate_response(
        self,
        query: str,
        language: Language = Language.ENGLISH,
    ) -> str:
        """
        Generate AI-powered agricultural advice for a query.

        Args:
            query: User's question or message
            language: Preferred response language

        Returns:
            AI-generated response with ITK-prioritized advice
        """
        # Check availability
        if not self._client:
            return self._fallback_response(query, language, reason="LLM unavailable")

        # Retrieve relevant context from vector store
        context_results = await self.vectorstore.search(query, top_k=5)
        context_text = self._format_context(context_results)

        # Build messages
        system_content = SYSTEM_PROMPT + LANGUAGE_PROMPTS.get(language, "")

        user_content = f"""FARMER'S QUESTION: {query}

RELEVANT CONTEXT FROM KNOWLEDGE BASE:
{context_text if context_text else "No specific context found. Provide general advice based on your training."}

Please provide helpful, practical advice following the priorities and format specified."""

        messages = [
            {"role": "system", "content": system_content},
            {"role": "user", "content": user_content},
        ]

        try:
            # Call Groq API (sync SDK, use asyncio.to_thread)
            response = await asyncio.to_thread(
                self._client.chat.completions.create,
                model=self.model,
                messages=messages,
                max_tokens=self.max_tokens,
                temperature=self.temperature,
            )

            response_text = response.choices[0].message.content
            return self._format_for_whatsapp(response_text)

        except Exception as e:
            logger.error(f"Groq API error: {e}")
            return self._fallback_response(query, language, reason=str(e))

    def _format_context(self, results: list[dict]) -> str:
        """
        Format retrieved documents as context string for LLM.

        Args:
            results: List of search results from vector store

        Returns:
            Formatted context string with source attribution
        """
        if not results:
            return ""

        context_parts = []
        for i, result in enumerate(results, 1):
            text = result.get("text", "")
            metadata = result.get("metadata", {})
            source = metadata.get("source", "ShambaSmart Knowledge Base")
            category = metadata.get("category", "General")
            score = result.get("score", 0)

            # Only include results with decent relevance
            if score >= 0.5:
                context_parts.append(
                    f"[{i}] ({category}) {text}\n   Source: {source} | Relevance: {score:.0%}"
                )

        return "\n\n".join(context_parts) if context_parts else ""

    def _format_for_whatsapp(self, response: str) -> str:
        """
        Clean up response for WhatsApp display.

        Args:
            response: Raw LLM response

        Returns:
            WhatsApp-formatted response
        """
        if not response:
            return ""

        # Clean up common LLM artifacts
        text = response.strip()

        # Ensure proper line breaks (WhatsApp uses single newlines)
        text = text.replace("\n\n\n", "\n\n")

        # Convert markdown-style lists to WhatsApp-friendly format
        lines = text.split("\n")
        formatted_lines = []
        for line in lines:
            # Convert numbered lists
            if line.strip().startswith(("1.", "2.", "3.", "4.", "5.", "6.", "7.", "8.", "9.")):
                formatted_lines.append(line)
            # Convert markdown bullets to dash bullets
            elif line.strip().startswith(("* ", "- ")):
                formatted_lines.append(line.replace("* ", "- "))
            else:
                formatted_lines.append(line)

        return "\n".join(formatted_lines)

    def _fallback_response(
        self,
        query: str,
        language: Language,
        reason: str = "Service unavailable",
    ) -> str:
        """
        Generate fallback response when RAG service unavailable.

        Args:
            query: Original user query
            language: Preferred language
            reason: Reason for fallback

        Returns:
            Helpful fallback message
        """
        logger.warning(f"RAG fallback triggered: {reason}")

        if language == Language.SWAHILI:
            return f"""*Samahani!*

Siwezi kujibu swali lako kwa sasa: "{query}"

Tafadhali jaribu tena baadaye, au wasiliana na ofisi ya kilimo ya Nakuru:
Tel: +254 51 2212 345

Kumbuka: Unaweza kupata msaada wa haraka kwa kuandika "saidia" kuona amri zilizo tayari."""

        elif language == Language.KIKUYU:
            return f"""*Tha!*

Ndituraga guthomera kiuria giaku: "{query}"

Thutha ucoke uthiine, kana uthondeke na ofisi ya urimi ya Nakuru:
Tel: +254 51 2212 345"""

        else:
            return f"""*Sorry!*

I couldn't process your question right now: "{query}"

Please try again later, or contact the Nakuru agriculture office:
Tel: +254 51 2212 345

Remember: You can get quick help by typing "help" to see available commands."""


def get_rag_service(
    vectorstore: VectorStoreService = None,
) -> RAGService:
    """
    Dependency injection for RAGService.

    Args:
        vectorstore: Optional VectorStoreService (creates new if not provided)

    Returns:
        RAGService instance
    """
    if vectorstore is None:
        vectorstore = get_vectorstore_service()
    return RAGService(vectorstore=vectorstore)

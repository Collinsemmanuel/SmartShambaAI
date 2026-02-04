"""Cohere embedding service for generating text embeddings."""

import asyncio
import logging
from typing import Optional

import cohere

from app.config import get_settings

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Service for generating text embeddings using Cohere."""

    def __init__(self):
        settings = get_settings()
        self.api_key = settings.COHERE_API_KEY
        self._client: Optional[cohere.Client] = None

        if not self.api_key:
            logger.warning("COHERE_API_KEY not configured. Embedding service unavailable.")
        else:
            self._client = cohere.Client(api_key=self.api_key)

    @property
    def is_available(self) -> bool:
        """Check if embedding service is available."""
        return self._client is not None

    async def embed_query(self, text: str) -> list[float]:
        """
        Generate embedding for a search query.

        Args:
            text: Query text to embed

        Returns:
            1024-dimensional embedding vector, or empty list on failure
        """
        if not self._client:
            logger.warning("Embedding service not available - missing API key")
            return []

        try:
            # Use asyncio.to_thread for non-blocking call (Cohere SDK is sync)
            response = await asyncio.to_thread(
                self._client.embed,
                texts=[text],
                model="embed-english-v3.0",
                input_type="search_query",
            )
            return response.embeddings[0]

        except cohere.CohereError as e:
            logger.error(f"Cohere API error: {e}")
            return []
        except Exception as e:
            logger.error(f"Embedding error: {e}")
            return []

    async def embed_documents(self, texts: list[str]) -> list[list[float]]:
        """
        Generate embeddings for multiple documents (batch).

        Args:
            texts: List of document texts to embed

        Returns:
            List of 1024-dimensional embedding vectors
        """
        if not self._client:
            logger.warning("Embedding service not available - missing API key")
            return []

        if not texts:
            return []

        try:
            # Use asyncio.to_thread for non-blocking call
            response = await asyncio.to_thread(
                self._client.embed,
                texts=texts,
                model="embed-english-v3.0",
                input_type="search_document",
            )
            return response.embeddings

        except cohere.CohereError as e:
            logger.error(f"Cohere API error: {e}")
            return []
        except Exception as e:
            logger.error(f"Embedding error: {e}")
            return []


def get_embedding_service() -> EmbeddingService:
    """Dependency injection for EmbeddingService."""
    return EmbeddingService()

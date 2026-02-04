"""Pinecone vector store service for semantic search."""

import asyncio
import logging
from typing import Optional

from pinecone import Pinecone

from app.config import get_settings
from app.services.embeddings import EmbeddingService, get_embedding_service

logger = logging.getLogger(__name__)


class VectorStoreService:
    """Service for semantic search using Pinecone vector store."""

    def __init__(self, embedding_service: EmbeddingService):
        """
        Initialize VectorStoreService.

        Args:
            embedding_service: EmbeddingService for generating query embeddings
        """
        settings = get_settings()
        self.embedding_service = embedding_service
        self.api_key = settings.PINECONE_API_KEY
        self.index_name = settings.PINECONE_INDEX_NAME
        self._index = None

        if not self.api_key:
            logger.warning("PINECONE_API_KEY not configured. Vector store unavailable.")
        else:
            try:
                pc = Pinecone(api_key=self.api_key)
                self._index = pc.Index(self.index_name)
                logger.info(f"Connected to Pinecone index: {self.index_name}")
            except Exception as e:
                logger.error(f"Failed to connect to Pinecone: {e}")

    @property
    def is_available(self) -> bool:
        """Check if vector store is available."""
        return self._index is not None and self.embedding_service.is_available

    async def search(
        self,
        query: str,
        top_k: int = 5,
        filter: Optional[dict] = None,
    ) -> list[dict]:
        """
        Perform semantic search on the vector store.

        Args:
            query: Search query text
            top_k: Number of results to return
            filter: Optional metadata filter

        Returns:
            List of results with id, score, text, and metadata
        """
        if not self._index:
            logger.warning("Vector store not available - missing API key")
            return []

        # Generate query embedding
        embedding = await self.embedding_service.embed_query(query)
        if not embedding:
            logger.warning("Failed to generate query embedding")
            return []

        try:
            # Query Pinecone (sync SDK, use asyncio.to_thread)
            query_params = {
                "vector": embedding,
                "top_k": top_k,
                "include_metadata": True,
            }
            if filter:
                query_params["filter"] = filter

            response = await asyncio.to_thread(
                self._index.query,
                **query_params,
            )

            # Format results
            results = []
            for match in response.matches:
                metadata = match.metadata or {}
                results.append({
                    "id": match.id,
                    "score": round(match.score, 4),
                    "text": metadata.get("text", ""),
                    "metadata": {
                        k: v for k, v in metadata.items() if k != "text"
                    },
                })

            return results

        except Exception as e:
            logger.error(f"Pinecone search error: {e}")
            return []

    async def search_by_category(
        self,
        query: str,
        category: str,
        top_k: int = 3,
    ) -> list[dict]:
        """
        Search with category filter.

        Args:
            query: Search query text
            category: Category to filter by (e.g., 'pest_control', 'soil_health')
            top_k: Number of results to return

        Returns:
            List of results filtered by category
        """
        return await self.search(
            query=query,
            top_k=top_k,
            filter={"category": category},
        )

    async def get_index_stats(self) -> Optional[dict]:
        """Get statistics about the Pinecone index."""
        if not self._index:
            return None

        try:
            stats = await asyncio.to_thread(self._index.describe_index_stats)
            return {
                "total_vectors": stats.total_vector_count,
                "dimension": stats.dimension,
                "namespaces": dict(stats.namespaces) if stats.namespaces else {},
            }
        except Exception as e:
            logger.error(f"Failed to get index stats: {e}")
            return None


def get_vectorstore_service(
    embedding_service: EmbeddingService = None,
) -> VectorStoreService:
    """
    Dependency injection for VectorStoreService.

    Args:
        embedding_service: Optional EmbeddingService instance (creates new if not provided)
    """
    if embedding_service is None:
        embedding_service = get_embedding_service()
    return VectorStoreService(embedding_service=embedding_service)

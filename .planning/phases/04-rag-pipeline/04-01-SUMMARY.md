---
phase: 04-rag-pipeline
plan: 01
subsystem: services
tags: [pinecone, cohere, embeddings, vector-store, semantic-search, rag]

# Dependency graph
requires:
  - phase: 03-command-system
    provides: CommandService with RAG placeholder for unknown commands
provides:
  - EmbeddingService with Cohere embed-english-v3.0 (1024-dim)
  - VectorStoreService with Pinecone shamba-pay-1024 index
  - Semantic search capability for agricultural knowledge retrieval
affects: [04-02-rag-service, commands, whatsapp-responses]

# Tech tracking
tech-stack:
  added: [pinecone-client, cohere]
  patterns: [asyncio-to-thread, graceful-degradation, dependency-injection]

key-files:
  created:
    - app/services/embeddings.py
    - app/services/vectorstore.py
  modified:
    - pyproject.toml
    - poetry.lock
    - app/config.py
    - app/services/__init__.py

key-decisions:
  - "Use Cohere embed-english-v3.0 model for 1024-dim embeddings"
  - "Use asyncio.to_thread for non-blocking sync SDK calls"
  - "Include is_available property for graceful degradation checks"

patterns-established:
  - "EmbeddingService wraps Cohere SDK with async interface"
  - "VectorStoreService composes EmbeddingService for search"
  - "search_by_category convenience method for filtered queries"

# Metrics
duration: 4min
completed: 2026-02-04
---

# Phase 4 Plan 01: Pinecone + Cohere Embeddings Setup Summary

**Cohere EmbeddingService generating 1024-dim vectors and VectorStoreService connecting to existing shamba-pay-1024 Pinecone index with semantic search capability**

## Performance

- **Duration:** 4 min
- **Started:** 2026-02-04
- **Completed:** 2026-02-04
- **Tasks:** 4
- **Files modified:** 6

## Accomplishments

- Dependencies installed: pinecone-client ^3.0.0 and cohere ^5.0.0
- Config settings added for Pinecone and Cohere API keys with index name default
- EmbeddingService with embed_query and embed_documents methods
- VectorStoreService with search, search_by_category, and get_index_stats methods
- Services exported from app.services package

## Task Commits

Each task was committed atomically:

1. **Task 1: Add Pinecone and Cohere dependencies** - `1f6025a` (chore)
2. **Task 2: Create Cohere embedding service** - `e2b5cd3` (feat)
3. **Task 3: Create Pinecone vector store service** - `37dab30` (feat)
4. **Task 4: Export services in __init__.py** - `7e68e84` (feat)

## Files Created/Modified

- `pyproject.toml` - Added pinecone-client and cohere dependencies
- `poetry.lock` - Updated lock file with new dependencies
- `app/config.py` - Added PINECONE_INDEX_NAME setting (default: shamba-pay-1024)
- `app/services/embeddings.py` - New EmbeddingService (100 lines)
- `app/services/vectorstore.py` - New VectorStoreService (158 lines)
- `app/services/__init__.py` - Export embedding and vectorstore services

## Decisions Made

- **Cohere embed-english-v3.0:** Using the same model that generated existing vectors (1024-dim)
- **asyncio.to_thread:** Both Cohere and Pinecone SDKs are synchronous; wrap in to_thread for non-blocking
- **is_available property:** Services can report availability for graceful degradation

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all tasks completed without issues.

## User Setup Required

**Environment variables needed for RAG:**

```bash
# Add to .env for embedding and search to work
COHERE_API_KEY=your_cohere_api_key
PINECONE_API_KEY=your_pinecone_api_key
```

Services will initialize with graceful degradation if keys are missing (is_available=False).

## API Reference

### EmbeddingService

```python
from app.services import EmbeddingService, get_embedding_service

# Via dependency injection
service = get_embedding_service()

# Generate query embedding
vector = await service.embed_query("how to control tomato pests")  # 1024-dim

# Batch embed documents
vectors = await service.embed_documents(["doc1", "doc2"])
```

### VectorStoreService

```python
from app.services import VectorStoreService, get_vectorstore_service

# Via dependency injection
service = get_vectorstore_service()

# Semantic search
results = await service.search("pest control for tomatoes", top_k=5)
# Returns: [{"id": "itk_001", "score": 0.71, "text": "...", "metadata": {...}}]

# Category-filtered search
results = await service.search_by_category("soil improvement", "soil_health")

# Index stats
stats = await service.get_index_stats()
# Returns: {"total_vectors": 46, "dimension": 1024, "namespaces": {}}
```

## Next Phase Readiness

- Plan 04-01 complete: Embedding and vector store services ready
- Ready for Plan 04-02: RAGService to combine search + LLM generation
- Services follow existing patterns (graceful degradation, dependency injection)

---
*Phase: 04-rag-pipeline*
*Completed: 2026-02-04*

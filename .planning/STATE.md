# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-03)

**Core value:** Preserve indigenous farming knowledge while making climate-smart agriculture accessible to every farmer through their phone
**Current focus:** Phase 5 — Web API Endpoints

## Current Position

Phase: 5 of 6 (Web API) - COMPLETE
Plan: 2/2 executed
Status: Phase 5 Complete - All Web API endpoints implemented
Last activity: 2026-02-04 - Completed 05-02-PLAN.md (Facility API Endpoints)

Progress: █████████░ 90%

## Performance Metrics

**Velocity:**

- Total plans completed: 9
- Average duration: 4.6 min
- Total execution time: 41 min

**By Phase:**

| Phase               | Plans | Total | Avg/Plan |
| ------------------- | ----- | ----- | -------- |
| 01-project-setup    | 1/1   | 9 min | 9 min    |
| 02-whatsapp-webhook | 2/2   | 9 min | 4.5 min  |
| 03-command-system   | 2/2   | 6 min | 3 min    |
| 04-rag-pipeline     | 2/2   | 8 min | 4 min    |
| 05-web-api          | 2/2   | 9 min | 4.5 min  |

**Recent Trend:**

- Last 5 plans: 04-01 (4 min), 04-02 (4 min), 05-01 (5 min), 05-02 (4 min)
- Trend: Velocity stable at 4-5 min per plan

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- 2026-02-03: Replace n8n + Express.js with FastAPI + Supabase unified backend
- 2026-02-03: Use Poetry with package-mode=false for dependency management
- 2026-02-03: Use asynccontextmanager lifespan instead of deprecated event handlers
- 2026-02-03: Store Supabase client on app.state for dependency injection
- 2026-02-03: Use Form(...) parameters for Twilio webhook (avoids body read issues with signature validation)
- 2026-02-03: Allow requests without valid Twilio signatures in DEBUG mode for local testing
- 2026-02-03: Send messages via Twilio API instead of TwiML for better error handling
- 2026-02-03: Use background tasks for non-blocking webhook response
- 2026-02-03: Graceful degradation when Twilio credentials missing
- 2026-02-03: Use static market prices for MVP (external API integration for future)
- 2026-02-03: Include farming advice in weather responses based on conditions
- 2026-02-03: Use asyncio.to_thread for non-blocking Supabase RPC calls
- 2026-02-04: Use Cohere embed-english-v3.0 model for 1024-dim embeddings (matches existing index)
- 2026-02-04: Use asyncio.to_thread for non-blocking Cohere and Pinecone SDK calls
- 2026-02-04: Include is_available property for graceful degradation checks
- 2026-02-04: Use Groq with Llama 3.3 70B for fast, high-quality RAG responses
- 2026-02-04: System prompt prioritizes Indigenous Traditional Knowledge (ITK) over chemical solutions
- 2026-02-04: Response limit of 250 words for WhatsApp readability
- 2026-02-04: Use asyncio.gather for parallel module+lessons queries in course detail
- 2026-02-04: Filter courses by tags array using Supabase .contains() for category filtering
- 2026-02-04: Simplify dependency injection functions to avoid FastAPI type annotation issues
- 2026-02-04: Use haversine formula for facility distance calculation
- 2026-02-04: Generate booking reference format BK-YYYYMMDD-XXXXXX
- 2026-02-04: No authentication required for MVP booking endpoint

### Pending Todos

1 todo captured

- Build Expo mobile app wrapper for web platform (mobile)

### Blockers/Concerns

None.

## Session Continuity

Last session: 2026-02-04T08:47:05Z
Stopped at: Completed 05-02-PLAN.md (Phase 5 Complete)
Resume file: None

---

## Milestone Context

**Current Milestone:** v2.0 FastAPI Backend Migration
**Previous Work:**

- Phases 1-3 of original v1.0 roadmap complete (data foundation, Pinecone, n8n workflow)
- 46 vectors in Pinecone index
- Database schema and RPC functions created
- n8n workflow `whatsapp-shambasmart-v2-fixed.json` exists (being replaced)

**Migration Rationale:**

- Unified Python codebase instead of n8n visual workflows
- Better testability and version control
- Async performance for concurrent webhook handling
- Native LangChain integration for RAG

## Phase 02 Artifacts

Key files from Phase 02:

- `shambasmart-backend/app/api/v1/whatsapp.py` - WhatsApp webhook endpoint with services
- `shambasmart-backend/app/api/v1/router.py` - API v1 router
- `shambasmart-backend/app/core/security.py` - Twilio signature validation
- `shambasmart-backend/app/models/whatsapp.py` - TwilioWebhookPayload, WhatsAppMessage
- `shambasmart-backend/app/services/twilio.py` - TwilioService for sending messages
- `shambasmart-backend/app/services/user.py` - UserService for Supabase RPC

Webhook test:

```bash
curl -X POST http://localhost:8000/api/v1/whatsapp/webhook \
  -d "From=whatsapp:+254712345678" \
  -d "Body=Test message" \
  -d "ProfileName=John Doe" \
  -d "MessageSid=SM123" \
  -d "AccountSid=AC123" \
  -d "To=whatsapp:+14155238886" \
  -H "Content-Type: application/x-www-form-urlencoded"
```

Returns empty TwiML (message sent via API in background):
`<?xml version="1.0" encoding="UTF-8"?><Response />`

## Phase 03 Artifacts

Key files from Phase 03:

**Plan 01 - Command Router:**

- `shambasmart-backend/app/models/commands.py` - CommandType, Language, ParsedCommand, CommandResponse
- `shambasmart-backend/app/services/language.py` - Language detection with Swahili/Kikuyu patterns
- `shambasmart-backend/app/services/commands.py` - CommandService with routing and static responses

**Plan 02 - Weather, Market, Enrollment Services:**

- `shambasmart-backend/app/services/weather.py` - OpenWeatherMap integration for Nakuru weather with farming advice
- `shambasmart-backend/app/services/market.py` - Static market prices for 10 Nakuru crops with trends
- `shambasmart-backend/app/services/user.py` - Extended with enroll_user, get_enrollments, update_language methods
- `shambasmart-backend/app/services/commands.py` - Full command execution with weather, market, enrollment, language

**Working Commands:**

- `help/saidia` - Help menu
- `start/habari/jambo` - Welcome message
- `weather/hali ya hewa` - Nakuru weather + farming advice
- `market/bei` - Nakuru market prices with trends
- `enroll [course]/jiandikishe [kozi]` - Course enrollment via Supabase RPC
- `mycourses/kozi zangu` - View enrolled courses with progress
- `language [en/sw/ki]` - Update language preference
- `contacts/mawasiliano` - Support contacts

Command test:

```bash
# Weather command
curl -X POST http://localhost:8000/api/v1/whatsapp/webhook \
  -d "From=whatsapp:+254712345678" \
  -d "Body=weather" \
  -d "ProfileName=Test" \
  -d "MessageSid=SM123" \
  -d "AccountSid=AC123" \
  -d "To=whatsapp:+14155238886" \
  -H "Content-Type: application/x-www-form-urlencoded"

# Market prices in Swahili
curl -X POST http://localhost:8000/api/v1/whatsapp/webhook \
  -d "From=whatsapp:+254712345678" \
  -d "Body=bei" \
  -d "ProfileName=Test" \
  -d "MessageSid=SM124" \
  -d "AccountSid=AC123" \
  -d "To=whatsapp:+14155238886" \
  -H "Content-Type: application/x-www-form-urlencoded"
```

Unknown commands now get AI-powered RAG responses.

## Phase 04 Artifacts

Key files from Phase 04:

**Plan 01 - Pinecone + Cohere Setup:**

- `shambasmart-backend/app/services/embeddings.py` - EmbeddingService with Cohere embed-english-v3.0
- `shambasmart-backend/app/services/vectorstore.py` - VectorStoreService with Pinecone search

**Plan 02 - Groq LLM + RAG Integration:**

- `shambasmart-backend/app/services/rag.py` - RAGService with Groq Llama 3.3 70B
- `shambasmart-backend/app/services/commands.py` - Updated with RAG integration

**API Reference:**

```python
from app.services import RAGService, get_rag_service, VectorStoreService, get_vectorstore_service

# Semantic search
vs = get_vectorstore_service()
results = await vs.search("how to control tomato pests", top_k=5)
# Returns: [{"id": "itk_001", "score": 0.71, "text": "...", "metadata": {...}}]

# RAG-powered AI response
rag = get_rag_service()
response = await rag.generate_response("How to control aphids on tomatoes?", Language.ENGLISH)
# Returns: ITK-prioritized advice with WhatsApp formatting
```

**Required env vars:**

```bash
COHERE_API_KEY=your_cohere_api_key
PINECONE_API_KEY=your_pinecone_api_key
GROQ_API_KEY=your_groq_api_key
```

## Phase 05 Artifacts

Key files from Phase 05:

**Plan 01 - Course API Endpoints:**

- `shambasmart-backend/app/models/courses.py` - Course, Module, Lesson Pydantic models
- `shambasmart-backend/app/api/v1/courses.py` - REST endpoints for courses

**Endpoints:**

- `GET /api/v1/courses` - List published courses (filters: category, level, limit)
- `GET /api/v1/courses/featured` - Get featured courses (max 6)
- `GET /api/v1/courses/category/{category}` - Filter by category tag
- `GET /api/v1/courses/{slug}` - Get course with modules and lessons

**API Reference:**

```python
from app.models.courses import Course, Module, Lesson

# Endpoints return Pydantic models:
# - GET /courses -> list[Course]
# - GET /courses/featured -> FeaturedCoursesResponse (featured: list[Course], count: int)
# - GET /courses/category/{cat} -> CategoryCoursesResponse (category: str, courses: list[Course], count: int)
# - GET /courses/{slug} -> Course (with modules and lessons populated)
```

**Test endpoints:**

```bash
# List all courses
curl http://localhost:8000/api/v1/courses

# Get featured courses
curl http://localhost:8000/api/v1/courses/featured

# Get courses by category
curl http://localhost:8000/api/v1/courses/category/soil

# Get course by slug
curl http://localhost:8000/api/v1/courses/seed-saving
```

**Plan 02 - Facility API Endpoints:**

- `shambasmart-backend/app/models/facilities.py` - Facility, FacilityWithDistance, FacilityService, Booking models
- `shambasmart-backend/app/api/v1/facilities.py` - REST endpoints for facilities

**Endpoints:**

- `GET /api/v1/facilities` - List facilities (filters: type, status, ward, sub_county)
- `GET /api/v1/facilities/nearby` - Find nearby facilities (lat, lng, radius, type)
- `GET /api/v1/facilities/{id}` - Get facility with services
- `POST /api/v1/facilities/{id}/book` - Create facility booking

**Test endpoints:**

```bash
# List facilities
curl http://localhost:8000/api/v1/facilities?type=eco_cooler

# Find nearby facilities
curl "http://localhost:8000/api/v1/facilities/nearby?lat=-0.3031&lng=36.0800&radius=25"

# Get facility details
curl http://localhost:8000/api/v1/facilities/{facility_id}

# Create booking
curl -X POST http://localhost:8000/api/v1/facilities/{facility_id}/book \
  -H "Content-Type: application/json" \
  -d '{"facility_id": "uuid", "purpose": "Store maize", "start_date": "2026-02-10"}'
```

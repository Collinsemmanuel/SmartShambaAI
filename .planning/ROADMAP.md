# Roadmap: ShambaSmart FastAPI Backend

## Overview

Rebuild the WhatsApp/Telegram agricultural advisory backend using FastAPI + Supabase, replacing the n8n workflow approach with a unified Python codebase.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [x] **Phase 1: Project Setup** - FastAPI project with Supabase async client
- [x] **Phase 2: WhatsApp Webhook** - Twilio webhook handler with background tasks
- [x] **Phase 3: Command System** - Command routing and service integrations
- [x] **Phase 4: RAG Pipeline** - Pinecone + LangChain + Groq integration
- [x] **Phase 5: Web API** - Course and facility endpoints
- [ ] **Phase 6: Deploy & Test** - Docker, Railway deployment, tests

## Phase Details

### Phase 1: Project Setup
**Goal**: FastAPI project scaffolding with Supabase async client
**Depends on**: Nothing (first phase)
**Requirements**: SETUP-01, SETUP-02, SETUP-03, SETUP-04
**Success Criteria** (what must be TRUE):
  1. `uvicorn app.main:app` starts without errors
  2. `/health` endpoint returns 200 OK
  3. Supabase client connects and queries work
  4. Environment variables load from .env
**Research**: Unlikely (established patterns)
**Plans**: 1 plan

Plans:
- [x] 01-01: Project structure, dependencies, config

### Phase 2: WhatsApp Webhook
**Goal**: Receive and process WhatsApp messages from Twilio
**Depends on**: Phase 1
**Requirements**: WA-01, WA-02, WA-03, WA-04, WA-05, USER-01, USER-03, USER-04
**Success Criteria** (what must be TRUE):
  1. POST `/api/v1/whatsapp/webhook` accepts Twilio payloads
  2. Message From/Body/ProfileName extracted correctly
  3. User created or retrieved from Supabase
  4. Response sent back via Twilio API
  5. Conversation logged to Supabase
**Research**: Likely (Twilio signature validation)
**Research topics**: Twilio Python SDK webhook validation, FastAPI background tasks
**Plans**: 2 plans

Plans:
- [x] 02-01: Webhook endpoint and message parsing
- [x] 02-02: Twilio client and user management

### Phase 3: Command System
**Goal**: Route commands and integrate external services
**Depends on**: Phase 2
**Requirements**: CMD-01, CMD-02, CMD-03, CMD-04, CMD-05, CMD-06, CMD-07, CMD-08, USER-02
**Success Criteria** (what must be TRUE):
  1. `weather` command returns Nakuru weather from OpenWeatherMap
  2. `market` command returns crop prices
  3. `enroll [course]` enrolls user via Supabase RPC
  4. `mycourses` shows user's enrolled courses
  5. `language sw` changes user preference
  6. Language detection works for EN/SW/KI messages
  7. Static responses for start/help/contacts work
**Research**: Unlikely (API integrations are standard)
**Plans**: 2 plans

Plans:
- [x] 03-01: Command router and language detection
- [x] 03-02: Weather, market, enrollment services

### Phase 4: RAG Pipeline
**Goal**: AI-powered responses using Pinecone knowledge base
**Depends on**: Phase 3
**Requirements**: RAG-01, RAG-02, RAG-03, RAG-04, RAG-05, RAG-06
**Success Criteria** (what must be TRUE):
  1. Query "How to control aphids on tomatoes?" returns ITK advice
  2. Pinecone retrieves top-5 relevant documents
  3. Groq generates formatted WhatsApp response
  4. System prompt prioritizes ITK over chemicals
  5. Response under 300 words with WhatsApp formatting
**Research**: Likely (LangChain + Pinecone + Groq integration)
**Research topics**: langchain-pinecone async, Groq Python SDK, conversation memory patterns
**Plans**: 2 plans

Plans:
- [x] 04-01: Pinecone + Cohere embeddings setup
- [x] 04-02: Groq LLM with system prompt

### Phase 5: Web API
**Goal**: REST endpoints for courses and facilities
**Depends on**: Phase 1
**Requirements**: API-01, API-02, API-03, API-04, API-05
**Success Criteria** (what must be TRUE):
  1. GET `/api/v1/courses` returns course list
  2. GET `/api/v1/courses/{slug}` returns course with modules
  3. GET `/api/v1/facilities` returns facilities with filtering
  4. OpenAPI docs at `/docs` work
**Research**: Unlikely (standard FastAPI patterns)
**Plans**: 2 plans

Plans:
- [x] 05-01: Course API endpoints
- [x] 05-02: Facility API endpoints

### Phase 6: Deploy & Test
**Goal**: Production deployment with tests
**Depends on**: Phases 1-5
**Requirements**: DEPLOY-01, DEPLOY-02, DEPLOY-03, DEPLOY-04
**Success Criteria** (what must be TRUE):
  1. Docker image builds and runs
  2. Deployed to Railway/Render with health check passing
  3. Twilio webhook configured and receiving messages
  4. Unit tests pass for webhook handling
  5. Integration test for RAG query works
**Research**: Unlikely (standard deployment)
**Plans**: 1 plan

Plans:
- [ ] 06-01: Dockerfile, deployment, tests

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Project Setup | 1/1 | Complete | 2026-02-03 |
| 2. WhatsApp Webhook | 2/2 | Complete | 2026-02-03 |
| 3. Command System | 2/2 | Complete | 2026-02-03 |
| 4. RAG Pipeline | 2/2 | Complete | 2026-02-04 |
| 5. Web API | 2/2 | Complete | 2026-02-04 |
| 6. Deploy & Test | 0/1 | Not started | - |

## Dependencies Graph

```
Phase 1 (Setup)
    ↓
Phase 2 (Webhook) ────→ Phase 5 (Web API)
    ↓                       ↓
Phase 3 (Commands)          │
    ↓                       │
Phase 4 (RAG)               │
    ↓                       ↓
    └───────────────→ Phase 6 (Deploy)
```

---

*Last updated: 2026-02-04*
*Use `/gsd:plan-phase 1` to start Phase 1*

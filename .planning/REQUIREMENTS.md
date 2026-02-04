# Requirements: ShambaSmart FastAPI Backend

## Overview

Replace n8n workflow + Express.js API with a unified FastAPI backend for WhatsApp agricultural advisory.

## v1 Requirements (FastAPI Migration)

### SETUP: Project Foundation

| ID | Requirement | Priority |
|----|-------------|----------|
| SETUP-01 | FastAPI project with Poetry, Pydantic settings, and async support | Must |
| SETUP-02 | Supabase async client integration with dependency injection | Must |
| SETUP-03 | Environment configuration with .env validation | Must |
| SETUP-04 | Health check endpoint and CORS middleware | Must |

### WHATSAPP: Webhook & Message Handling

| ID | Requirement | Priority |
|----|-------------|----------|
| WA-01 | Twilio WhatsApp webhook endpoint receives messages | Must |
| WA-02 | Twilio request signature validation | Must |
| WA-03 | Message parsing (From, Body, ProfileName, media) | Must |
| WA-04 | Background task processing for non-blocking responses | Must |
| WA-05 | Twilio API client for sending responses | Must |

### CMD: Command System

| ID | Requirement | Priority |
|----|-------------|----------|
| CMD-01 | Command router (start, help, weather, market, courses, etc.) | Must |
| CMD-02 | Language detection (English, Swahili, Kikuyu) | Must |
| CMD-03 | Weather command via OpenWeatherMap API | Must |
| CMD-04 | Market prices command with Nakuru data | Must |
| CMD-05 | Course enrollment via Supabase RPC | Must |
| CMD-06 | My courses progress tracking | Must |
| CMD-07 | Language preference update | Must |
| CMD-08 | Static responses (start, help, contacts) | Must |

### RAG: AI Advisory System

| ID | Requirement | Priority |
|----|-------------|----------|
| RAG-01 | Pinecone vector store with LangChain integration | Must |
| RAG-02 | Cohere embeddings for query vectorization | Must |
| RAG-03 | Groq LLM (Llama 3.3 70B) for response generation | Must |
| RAG-04 | System prompt with ITK priorities and formatting | Must |
| RAG-05 | Context retrieval (top-k=5 documents) | Must |
| RAG-06 | WhatsApp-compatible response formatting | Must |

### USER: User Management

| ID | Requirement | Priority |
|----|-------------|----------|
| USER-01 | Get or create user by WhatsApp number | Must |
| USER-02 | Update user language preference | Must |
| USER-03 | Log conversation to Supabase | Must |
| USER-04 | Track last interaction timestamp | Must |

### API: Web API Endpoints

| ID | Requirement | Priority |
|----|-------------|----------|
| API-01 | Course list endpoint with filtering | Should |
| API-02 | Course detail endpoint with modules/lessons | Should |
| API-03 | Facility search endpoint with location | Should |
| API-04 | Facility booking endpoint | Should |
| API-05 | Auto-generated OpenAPI documentation | Should |

### DEPLOY: Deployment & Testing

| ID | Requirement | Priority |
|----|-------------|----------|
| DEPLOY-01 | Dockerfile for containerized deployment | Must |
| DEPLOY-02 | Railway/Render deployment configuration | Must |
| DEPLOY-03 | Unit tests for webhook handling | Should |
| DEPLOY-04 | Integration tests for RAG pipeline | Should |

## Out of Scope (v1)

- Mobile native app
- WhatsApp Business API (using Twilio sandbox)
- Voice message transcription
- Image/document processing
- Multi-tenant support

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SETUP-01 | Phase 1 | Complete |
| SETUP-02 | Phase 1 | Complete |
| SETUP-03 | Phase 1 | Complete |
| SETUP-04 | Phase 1 | Complete |
| WA-01 | Phase 2 | Complete |
| WA-02 | Phase 2 | Complete |
| WA-03 | Phase 2 | Complete |
| WA-04 | Phase 2 | Complete |
| WA-05 | Phase 2 | Complete |
| CMD-01 | Phase 3 | Complete |
| CMD-02 | Phase 3 | Complete |
| CMD-03 | Phase 3 | Complete |
| CMD-04 | Phase 3 | Complete |
| CMD-05 | Phase 3 | Complete |
| CMD-06 | Phase 3 | Complete |
| CMD-07 | Phase 3 | Complete |
| CMD-08 | Phase 3 | Complete |
| RAG-01 | Phase 4 | Complete |
| RAG-02 | Phase 4 | Complete |
| RAG-03 | Phase 4 | Complete |
| RAG-04 | Phase 4 | Complete |
| RAG-05 | Phase 4 | Complete |
| RAG-06 | Phase 4 | Complete |
| USER-01 | Phase 2 | Complete |
| USER-02 | Phase 3 | Complete |
| USER-03 | Phase 2 | Complete |
| USER-04 | Phase 2 | Complete |
| API-01 | Phase 5 | Complete |
| API-02 | Phase 5 | Complete |
| API-03 | Phase 5 | Complete |
| API-04 | Phase 5 | Complete |
| API-05 | Phase 5 | Complete |
| DEPLOY-01 | Phase 6 | Pending |
| DEPLOY-02 | Phase 6 | Pending |
| DEPLOY-03 | Phase 6 | Pending |
| DEPLOY-04 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 32 total
- Mapped to phases: 32
- Unmapped: 0 ✓

---
*Last updated: 2026-02-04*

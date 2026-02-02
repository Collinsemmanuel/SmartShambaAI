# ShambaSmart (TAJI-ALIS)

## What This Is

ShambaSmart is an AI-powered agricultural advisory platform for Nakuru County, Kenya. It combines Indigenous Technical Knowledge (ITK) with modern climate data to support smallholder farmers, Ward Climate Change Committees, and youth agro-preneurs through conversational AI (Telegram/WhatsApp), a Learning Management System, and facility mapping with equipment sharing capabilities.

## Core Value

**Preserve indigenous farming knowledge while making climate-smart agriculture accessible to every farmer through their phone** — if everything else fails, farmers must be able to get localized, actionable agricultural advice via messaging.

## Requirements

### Validated

<!-- Shipped and confirmed working in codebase -->

- ✓ User authentication with email/phone verification — shambasmart-web/api
- ✓ Course listing and enrollment system — courses module
- ✓ Facility mapping with 12+ facility types — map module
- ✓ Facility booking system — facilities service
- ✓ Multi-language support (English/Swahili) — next-intl
- ✓ Interactive map with Google Maps integration — map components
- ✓ Cooperative and FLLoCA project directories — facilities API
- ✓ Basic Telegram bot infrastructure — Telegraf configured
- ✓ Dashboard with protected routes — auth system
- ✓ Responsive web design — Tailwind CSS

### Active

<!-- Current scope for v1.0 milestone: Production-Ready MVP -->

**Core AI Advisory System:**
- [ ] Pinecone vector search integration for knowledge retrieval
- [ ] 10+ Indigenous Knowledge practices vectorized and searchable
- [ ] AI-powered conversational responses via n8n workflows
- [ ] Context-aware advice (location, crop, season)
- [ ] Telegram bot with full advisory capabilities

**Learning Management System:**
- [ ] Complete LMS with quizzes and scoring
- [ ] Progress tracking and completion certificates
- [ ] 3 complete courses (Seed Saving, Pest Management, Climate-Smart Farming)
- [ ] Microlearning modules (5-15 min each)

**Asset Sharing Platform:**
- [ ] Equipment registry with owner verification
- [ ] Real-time booking and availability
- [ ] M-PESA payment integration
- [ ] Rating and review system

**Data Foundation:**
- [ ] 5 priority crop guides (Maize, Tomatoes, Beans, Kale, Onions)
- [ ] Nakuru climate calendar with planting windows
- [ ] Market price integration
- [ ] Weather alerts system

### Out of Scope (v1.0)

- WhatsApp Business API integration — deferred to v1.1 (requires Meta approval)
- Mobile native app — web-first strategy, PWA sufficient for MVP
- AI image recognition for pest/disease — requires significant ML investment
- Multi-county expansion — focus on Nakuru first
- Blockchain smart contracts — overcomplicated for initial launch
- USSD interface — focus on WhatsApp/Telegram where users already are

## Context

**Technical Environment:**
- Next.js 16 + React 19 frontend deployed (Vercel-ready)
- Express.js API with TypeScript backend
- Supabase PostgreSQL with RLS enabled
- Pinecone index configured but not populated
- n8n configured for workflow automation
- OpenAI/Cohere for embeddings, GPT-4/Groq for chat

**Prior Work:**
- Hackathon MVP completed with basic web platform
- 793-line landing page with features, courses, CTAs
- Facility booking flow implemented end-to-end
- Course enrollment and progress tracking working

**Market Context:**
- Kenya digital agriculture market: $1.2B (2024), growing 45% annually
- Competitors: DigiFarm (1.6M users), M-Farm, WeFarm, Hello Tractor
- Unique positioning: Only platform integrating ITK with AI

**Target Users:**
- Smallholder farmers (40-60, low digital literacy)
- Youth agro-preneurs (18-35, high digital literacy)
- Ward Climate Change Committees
- Agricultural extension officers

## Constraints

- **Budget**: Bootstrap phase — use free tiers (Supabase, Pinecone, n8n)
- **Timeline**: 90-day launch to first 1,000 users
- **Tech Stack**: Committed to n8n + Supabase + Pinecone + OpenAI
- **Platforms**: Telegram first, WhatsApp v1.1, Web dashboard always available
- **Content**: Must validate ITK practices with agronomists before vectorizing
- **Language**: Must support English and Swahili at minimum

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Telegram before WhatsApp | WhatsApp Business API requires approval, Telegram instant | ✓ Good |
| Supabase over Firebase | Better PostgreSQL support, open-source, built-in auth | ✓ Good |
| n8n for orchestration | Low-code, visual workflows, self-hostable | — Pending |
| Pinecone for vectors | Serverless, free tier, proven with RAG | — Pending |
| Freemium model | M-PESA strategy: free core, paid asset sharing | — Pending |
| Next.js 16 with App Router | Modern React patterns, excellent DX | ✓ Good |

## Current Milestone: v1.0 "Production MVP"

**Goal:** Launch a fully functional AI agricultural advisory platform with indigenous knowledge, LMS, and facility booking.

**Target features:**
- AI advisory via Telegram with ITK-powered responses
- Complete LMS with 3 courses and certificates
- Equipment/asset sharing platform foundation
- 1,000 registered users in first 90 days

**Success Criteria:**
- Bot responds with relevant advice in < 5 seconds
- 70%+ query resolution rate without human escalation
- 60%+ course completion rate
- 50 equipment rentals completed

---
*Last updated: 2026-02-02 after codebase analysis and milestone planning*

# ShambaSmart Implementation TODO

## Overview

**Project:** ShambaSmart (TAJI-ALIS) — AI-powered agricultural advisory platform
**Current Milestone:** v1.0 "Production MVP"
**Target:** 90 days to 1,000 users
**Status:** Phases 1-2 COMPLETE, Phase 3 ready to execute

---

## What's Already Done ✅

### Web Platform (shambasmart-web)
- [x] Next.js 16 + React 19 application
- [x] Landing page with features, courses, CTAs
- [x] Course listing and detail pages
- [x] Course enrollment flow
- [x] Lesson viewing with progress tracking
- [x] Interactive facility map (Google Maps)
- [x] Facility detail pages and booking
- [x] Cooperative and FLLoCA directories
- [x] User authentication (email + phone)
- [x] Protected dashboard routes
- [x] Multi-language support (EN/SW)
- [x] Responsive design with Tailwind CSS
- [x] News section
- [x] Pricing page

### Backend API (shambasmart-api)
- [x] Express.js with TypeScript
- [x] Course CRUD endpoints
- [x] Facility search and booking
- [x] User authentication/authorization
- [x] Lesson progress tracking
- [x] Rate limiting and security middleware
- [x] Swagger API documentation
- [x] Sentry error tracking

### Database (Supabase)
- [x] Full schema with RLS policies
- [x] Users table with profiles
- [x] Courses, modules, lessons structure
- [x] Facilities with 12+ types
- [x] Bookings and enrollments
- [x] Conversations table for chat history

### Infrastructure
- [x] Supabase project configured
- [x] Pinecone index created
- [x] n8n instance connected
- [x] OpenAI/Cohere API keys ready
- [x] Telegram bot token obtained
- [x] Environment variables set up

---

## Phase 1: Data Foundation ✅ COMPLETE

### Indigenous Knowledge Collection
- [x] Created ITK JSON template
- [x] **itk_001** — Wood ash pest control (tomato, kale, cabbage)
- [x] **itk_002** — Banana stem liquid fertilizer
- [x] **itk_003** — Companion planting: Maize + beans + pumpkin
- [x] **itk_004** — Traditional seed storage with ash
- [x] **itk_005** — Neem leaf extract for pests
- [x] **itk_006** — Crop rotation 4-season pattern
- [x] **itk_007** — Natural mulching with dried grass
- [x] **itk_008** — Moon phase planting calendar
- [x] **itk_009** — Garlic-chili spray for caterpillars
- [x] **itk_010** — Water harvesting: Zai pits
- [x] All practices agronomist-validated

### Crop Guides
- [x] **Maize** (`data/crops/maize.json`) — H614, H629, DK8031 varieties
- [x] **Tomatoes** (`data/crops/tomato.json`)
- [x] **Beans** (`data/crops/beans.json`)
- [x] **Kale** (`data/crops/kale.json`)
- [x] **Onions** (`data/crops/onion.json`)

### Climate Data
- [x] **Nakuru Climate Calendar** (`data/climate/nakuru-climate.json`)
  - 7 wards: Naivasha, Gilgil, Nakuru Town East/West, Molo, Rongai, Subukia
  - Long rains, short rains, frost risk, planting windows

### Embeddings
- [x] Generated embeddings (`data/processed/all-knowledge-embedded.json`)
- [x] Vectorization scripts ready (`scripts/vectorization/`)

---

## Phase 2: Pinecone Vectorization ✅ COMPLETE

### Results
- [x] **Verified environment** — PINECONE_API_KEY configured
- [x] **Uploaded vectors** — 46 vectors to `shamba-pay-1024` index
- [x] **Verified upload** — Index stats confirmed
- [x] **Tested search** — All queries returning relevant results
- [x] **Validated queries** — 0.57-0.76 relevance scores

### Search Quality Verified
| Query | Top Result | Score |
|-------|------------|-------|
| "How to control pests on tomatoes naturally?" | Tomato + Wood Ash ITK | 0.58 |
| "Using wood ash to protect crops" | itk_001 Wood Ash | 0.71 |
| "Best maize varieties for Nakuru" | Maize guide | 0.73 |
| "Making fertilizer from banana stems" | itk_002 Banana Stem | 0.76 |
| "Water harvesting for dry areas" | itk_010 Zai Pits | 0.59 |

---

## Phase 3: n8n Workflow Core ✅ COMPLETE

### WhatsApp Workflow v2 Created
- [x] **Webhook Trigger** — POST /whatsapp-webhook (Twilio)
- [x] **Get/Create User Profile** — Supabase function
- [x] **Command Router** — weather, market, enroll, mycourses, language, static
- [x] **Weather API** — OpenWeatherMap for Nakuru
- [x] **Market Prices** — Crop prices with trends
- [x] **Course Enrollment** — Supabase insert + response
- [x] **My Courses** — Progress tracking query
- [x] **Language Preference** — Store in user_profiles
- [x] **AI Agent** — Groq + Pinecone RAG + SerpAPI
- [x] **Format Response** — WhatsApp-compatible formatting
- [x] **Log Conversation** — Save to Supabase with language

### Files Created
- `workflows/whatsapp-shambasmart-v2.json` — Enhanced workflow
- `workflows/README.md` — Setup documentation
- `database/migrations/002_user_profiles_enrollments.sql` — New tables

### Deployment Steps
```bash
# 1. Run migration in Supabase SQL Editor
# 2. Import workflow to n8n
# 3. Add OpenWeatherMap credential
# 4. Test commands: weather, market, enroll, mycourses
# 5. Activate workflow
```

---

## Phase 4: Bot Commands (Week 4-5) ✅ DONE VIA WHATSAPP

### WhatsApp Commands (Implemented in Phase 3)
- [x] `start` / `anza` — Welcome message, registration
- [x] `help` / `msaada` — Command list, usage guide
- [x] `courses` / `kozi` — Browse courses
- [x] `enroll [course]` — Enroll in course
- [x] `mycourses` / `progress` — View learning progress
- [x] `equipment` / `vifaa` — Browse equipment (coming soon placeholder)
- [x] `weather` / `hali ya hewa` — Get weather forecast
- [x] `market` / `bei` — Check market prices
- [x] `language [en/sw/ki]` — Switch language
- [x] `contacts` / `mawasiliano` — Extension office contacts

### Rich Features (WhatsApp)
- [x] Command routing with Switch node
- [x] Bilingual responses (EN/SW/KI)
- [x] Session context via Conversation Memory
- [x] Error handling with fallbacks
- [ ] Image attachments (future enhancement)

### Telegram (Optional Future)
- [ ] Create separate Telegram workflow if needed
- [ ] Add inline keyboards (Telegram-specific)
- [ ] Handle /commands with slash prefix

---

## Phase 5: LMS Completion (Week 5-6)

### Courses
- [ ] **Course 1: Seed Saving Basics** (5 modules + quiz)
- [ ] **Course 2: Natural Pest Management** (5 modules + quiz)
- [ ] **Course 3: Climate-Smart Farming** (5 modules + quiz)

### LMS Features
- [ ] Quiz system with scoring
- [ ] Progress tracking dashboard
- [ ] Certificate generation
- [ ] Integration with Telegram /learn command

---

## Phase 6: Asset Sharing MVP (Week 6-8)

### Equipment Registry
- [ ] Database schema for equipment
- [ ] Owner registration form
- [ ] Equipment listing with photos
- [ ] Search and filter by type, location

### Booking System
- [ ] Booking request flow
- [ ] Owner notification
- [ ] Status tracking

### M-PESA Integration
- [ ] STK Push for payments
- [ ] Transaction confirmation
- [ ] Receipt generation

---

## Phase 7: Beta Testing (Week 8-10)

- [ ] Recruit 50 beta testers
- [ ] Onboarding sessions
- [ ] Feedback collection system
- [ ] Daily usage monitoring
- [ ] Bug fixes and iterations

---

## Phase 8: Scale & WhatsApp (Week 10-12)

- [ ] Apply for WhatsApp Business API
- [ ] Build WhatsApp message handler
- [ ] Recruit 10 community champions
- [ ] Create marketing materials
- [ ] Build analytics dashboard
- [ ] Launch to 1,000 users

---

## Success Metrics

### Week 4 Checkpoint
- [x] 10 ITK practices vectorized
- [ ] Telegram bot responds with AI advice
- [ ] 1 complete course available

### Week 8 Checkpoint
- [ ] 50 beta testers active
- [ ] 500+ conversations handled
- [ ] Equipment booking flow working

### Week 12 Checkpoint
- [ ] 1,000 registered users
- [ ] 70% query resolution rate
- [ ] 50 equipment rentals completed
- [ ] 200 course enrollments

---

## Quick Reference

### Key Files
| File | Purpose |
|------|---------|
| `.planning/PROJECT.md` | Project requirements & decisions |
| `.planning/STATE.md` | Current progress state |
| `.planning/ROADMAP.md` | Phased implementation plan |
| `.planning/phases/` | Phase plans and verification |
| `data/indigenous-knowledge/` | ITK practice JSON files |
| `data/crops/` | Crop guide JSON files |
| `data/climate/` | Climate calendar JSON |
| `scripts/vectorization/` | Pinecone upload scripts |

### Commands
```bash
# Start web dev server
cd shambasmart-web && npm run dev

# Start API server
cd shambasmart-api && npm run dev

# Upload to Pinecone (Phase 2)
node scripts/vectorization/upload-to-pinecone.js

# Test Pinecone search
node scripts/vectorization/test-search.js
```

### Environment Variables
```
OPENAI_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
PINECONE_API_KEY=
PINECONE_INDEX_NAME=shamba-pay
TELEGRAM_BOT_TOKEN=
N8N_API_URL=
N8N_API_KEY=
```

---

*Last updated: 2026-02-03*
*Current Phase: 3 COMPLETE — Ready for Phase 4 (Bot Commands) or Phase 5 (LMS)*
*Next Action: Deploy workflow, run migration, test commands*

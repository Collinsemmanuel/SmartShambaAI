# ShambaSmart v1.0 Roadmap

## Milestone: v1.0 "Production MVP"

**Duration:** 12 weeks (90 days)
**Goal:** Launch AI agricultural advisory with ITK, complete LMS, and asset sharing foundation
**Success:** 1,000 users, 70% query resolution, 50 equipment rentals

---

## Phase Overview

```
Phase 1: Data Foundation          [Week 1-2]   ████████░░░░░░░░░░░░░░░░
Phase 2: Pinecone Vectorization   [Week 2-3]   ░░░░░░░░████████░░░░░░░░
Phase 3: n8n Workflow Core        [Week 3-4]   ░░░░░░░░░░░░░░░░████████
Phase 4: Telegram Bot Full        [Week 4-5]   ░░░░░░░░░░░░░░░░░░░░████
Phase 5: LMS Completion           [Week 5-6]   ░░░░░░░░░░░░████████░░░░
Phase 6: Asset Sharing MVP        [Week 6-8]   ░░░░░░░░░░░░░░░░████████
Phase 7: Beta Testing             [Week 8-10]  ░░░░░░░░░░░░░░░░░░░░████
Phase 8: Scale & WhatsApp         [Week 10-12] ░░░░░░░░░░░░░░░░░░░░░░░░
```

---

## Phase 1: Data Foundation

**Duration:** Week 1-2
**Goal:** Create the knowledge base that powers AI responses
**Dependencies:** None (can start immediately)

### Deliverables

1. **10 Indigenous Knowledge Practices (JSON)**
   - Wood ash pest control
   - Banana stem fertilizer
   - Companion planting (maize-beans-pumpkin)
   - Traditional seed storage
   - Neem leaf extract
   - Crop rotation patterns
   - Natural mulching
   - Moon phase calendar
   - Garlic-chili spray
   - Zai pit water harvesting

2. **5 Crop Guides (JSON)**
   - Maize (varieties, calendar, pests, seed saving)
   - Tomatoes (greenhouse, pests, value addition)
   - Beans (intercropping, storage)
   - Kale (succession planting)
   - Onions (nursery, curing)

3. **Climate Calendar (JSON)**
   - Nakuru rainfall patterns
   - Planting windows by ward
   - Frost risk periods

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Create ITK JSON template | P0 | 1h | — |
| Document 10 ITK practices | P0 | 16h | Template |
| Validate ITK with agronomist | P0 | 4h | 10 practices |
| Create maize crop guide | P0 | 3h | — |
| Create tomato crop guide | P0 | 3h | — |
| Create beans crop guide | P1 | 2h | — |
| Create kale crop guide | P1 | 2h | — |
| Create onion crop guide | P1 | 2h | — |
| Create Nakuru climate calendar | P0 | 4h | — |

### Exit Criteria

- [ ] 10 ITK practices in `data/indigenous-knowledge/*.json`
- [ ] 5 crop guides in `data/crops/*.json`
- [ ] Climate calendar in `data/climate/nakuru-calendar.json`
- [ ] All ITK practices agronomist-validated

---

## Phase 2: Pinecone Vectorization

**Duration:** Week 2-3
**Goal:** Convert knowledge to vectors for semantic search
**Dependencies:** Phase 1 (data files exist)

### Deliverables

1. **Vectorization Scripts**
   - `prepare-itk-data.js` — combine ITK into embedding text
   - `prepare-crop-data.js` — combine crops into embedding text
   - `generate-embeddings.js` — call OpenAI API
   - `setup-pinecone.js` — create/configure index
   - `upload-to-pinecone.js` — upsert vectors
   - `test-search.js` — verify search works

2. **Populated Pinecone Index**
   - Index: `shamab-knowledge`
   - Namespaces: `itk`, `crops`, `climate`
   - All 15+ documents vectorized

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Create prepare-itk-data.js | P0 | 2h | Phase 1 |
| Create prepare-crop-data.js | P0 | 2h | Phase 1 |
| Create generate-embeddings.js | P0 | 3h | — |
| Create setup-pinecone.js | P0 | 1h | — |
| Create upload-to-pinecone.js | P0 | 2h | — |
| Create test-search.js | P0 | 2h | — |
| Run vectorization pipeline | P0 | 2h | All scripts |
| Test 20 sample queries | P0 | 2h | Vectors uploaded |
| Optimize embedding text | P1 | 4h | Test results |

### Exit Criteria

- [ ] All scripts in `scripts/vectorization/`
- [ ] Pinecone index populated with all documents
- [ ] Test queries return relevant results (>80% relevance)
- [ ] Metadata filtering works (by crop, season)

---

## Phase 3: n8n Workflow Core

**Duration:** Week 3-4
**Goal:** Build the AI response pipeline
**Dependencies:** Phase 2 (Pinecone working)

### Deliverables

1. **Telegram Message Handler Workflow**
   - Webhook trigger
   - User profile lookup/creation
   - Query embedding generation
   - Pinecone semantic search
   - AI response generation
   - Telegram reply
   - Conversation logging

2. **Workflow Exports**
   - JSON exports in `workflows/`
   - Documentation for each node

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Create webhook trigger node | P0 | 1h | — |
| Create Supabase user lookup | P0 | 2h | — |
| Create OpenAI embedding node | P0 | 2h | Phase 2 |
| Create Pinecone query node | P0 | 3h | Phase 2 |
| Create AI response node | P0 | 4h | — |
| Create Telegram reply node | P0 | 2h | — |
| Create conversation logging | P0 | 2h | — |
| Create system prompt | P0 | 3h | — |
| Test end-to-end flow | P0 | 4h | All nodes |
| Handle edge cases & errors | P1 | 4h | E2E working |

### Exit Criteria

- [ ] Workflow responds to Telegram messages
- [ ] Responses include ITK knowledge
- [ ] User context (location, language) included
- [ ] Conversations logged to Supabase
- [ ] Response time < 5 seconds

---

## Phase 4: Telegram Bot Enhancement

**Duration:** Week 4-5
**Goal:** Full-featured Telegram bot experience
**Dependencies:** Phase 3 (basic responses working)

### Deliverables

1. **Bot Commands**
   - /start, /help, /ask
   - /learn, /enroll, /progress
   - /equipment, /book
   - /weather, /market
   - /language

2. **Rich Features**
   - Inline keyboards
   - Image attachments
   - Session context
   - Error handling

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Implement /start command | P0 | 2h | — |
| Implement /help command | P0 | 1h | — |
| Implement /ask (free text) | P0 | 2h | Phase 3 |
| Implement /learn command | P1 | 3h | — |
| Implement /enroll command | P1 | 3h | — |
| Implement /progress command | P1 | 2h | — |
| Implement /equipment command | P2 | 3h | — |
| Implement /weather command | P2 | 3h | — |
| Add inline keyboards | P1 | 4h | — |
| Add session context | P1 | 4h | — |
| Add error handling | P0 | 3h | — |
| Add language switching | P1 | 2h | — |

### Exit Criteria

- [ ] All core commands implemented
- [ ] Inline keyboards for common actions
- [ ] Session context persists
- [ ] Graceful error handling
- [ ] Language switching works

---

## Phase 5: LMS Completion

**Duration:** Week 5-6
**Goal:** Complete learning management system
**Dependencies:** None (parallel with Phase 4)

### Deliverables

1. **3 Complete Courses**
   - Seed Saving Basics (5 modules + quiz)
   - Natural Pest Management (5 modules + quiz)
   - Climate-Smart Farming (5 modules + quiz)

2. **LMS Features**
   - Quiz system with scoring
   - Progress tracking
   - Certificate generation

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Create Seed Saving course | P0 | 8h | — |
| Create Pest Management course | P0 | 8h | — |
| Create Climate-Smart course | P1 | 8h | — |
| Build quiz system UI | P0 | 6h | — |
| Build quiz scoring API | P0 | 4h | — |
| Build progress tracking | P0 | 4h | — |
| Build certificate generation | P1 | 6h | — |
| Integrate with Telegram /learn | P1 | 4h | Phase 4 |
| Test course flow E2E | P0 | 4h | All above |

### Exit Criteria

- [ ] 3 courses with 5 modules each
- [ ] Each course has 10-question quiz
- [ ] Progress saved and displayed
- [ ] Certificates generated on completion
- [ ] Accessible via web and Telegram

---

## Phase 6: Asset Sharing MVP

**Duration:** Week 6-8
**Goal:** Equipment registry and booking foundation
**Dependencies:** None

### Deliverables

1. **Equipment Registry**
   - Database schema for equipment
   - Owner registration form
   - Equipment listing page
   - Search and filter

2. **Booking System**
   - Booking request flow
   - Owner notification
   - Status tracking

3. **M-PESA Integration**
   - STK Push for payments
   - Transaction confirmation

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Design equipment schema | P0 | 2h | — |
| Build owner registration | P0 | 6h | Schema |
| Build equipment listing | P0 | 6h | Schema |
| Build search/filter | P1 | 4h | Listing |
| Build booking request flow | P0 | 8h | Listing |
| Build owner notification | P0 | 4h | Booking |
| Build status tracking | P0 | 4h | Booking |
| Integrate M-PESA STK Push | P1 | 8h | — |
| Build payment confirmation | P1 | 4h | M-PESA |
| Add rating/review system | P2 | 6h | Booking |
| Test booking E2E | P0 | 4h | All above |

### Exit Criteria

- [ ] 20+ equipment items registered
- [ ] Booking flow works end-to-end
- [ ] M-PESA payments processing
- [ ] Owner notifications sent
- [ ] Basic rating system working

---

## Phase 7: Beta Testing

**Duration:** Week 8-10
**Goal:** Validate with real users
**Dependencies:** Phases 1-6 complete

### Deliverables

1. **Beta User Cohort**
   - 50 farmers recruited
   - 2-3 Ward Climate Committees
   - Onboarding completed

2. **Feedback System**
   - Feedback collection form
   - Bug tracking
   - Feature requests

3. **Iterations**
   - Bug fixes
   - UX improvements
   - Content updates

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Create recruitment materials | P0 | 4h | — |
| Recruit 50 beta testers | P0 | 16h | Materials |
| Create onboarding program | P0 | 8h | — |
| Run onboarding sessions | P0 | 12h | Testers |
| Set up feedback collection | P0 | 4h | — |
| Monitor usage daily | P0 | 20h | Launch |
| Fix critical bugs | P0 | 20h | Feedback |
| Implement quick wins | P1 | 16h | Feedback |
| Update content based on gaps | P1 | 8h | Feedback |
| Prepare launch readiness | P0 | 8h | All above |

### Exit Criteria

- [ ] 50 beta testers active
- [ ] 500+ conversations handled
- [ ] Critical bugs fixed
- [ ] User satisfaction > 4.0/5.0
- [ ] System stable for 2 weeks

---

## Phase 8: Scale & WhatsApp

**Duration:** Week 10-12
**Goal:** Add WhatsApp, prepare for 1,000 users
**Dependencies:** Phase 7 (stable system)

### Deliverables

1. **WhatsApp Integration**
   - Business API setup
   - Message handler workflow
   - Template messages

2. **Growth System**
   - Referral tracking
   - Community champions (10)
   - Marketing materials

3. **Analytics Dashboard**
   - User metrics
   - Query analytics
   - Business metrics

### Tasks

| Task | Priority | Est. Hours | Blocks |
|------|----------|------------|--------|
| Apply for WhatsApp Business API | P0 | 4h | — |
| Build WhatsApp handler | P0 | 16h | API approved |
| Create template messages | P0 | 4h | Handler |
| Set up referral tracking | P1 | 6h | — |
| Recruit community champions | P1 | 12h | — |
| Create marketing materials | P1 | 8h | — |
| Build analytics dashboard | P1 | 12h | — |
| Add 20 more ITK practices | P2 | 16h | — |
| Optimize response caching | P2 | 8h | — |
| Launch to 1,000 users | P0 | 16h | All above |

### Exit Criteria

- [ ] WhatsApp bot live
- [ ] 1,000 registered users
- [ ] 10 community champions active
- [ ] Analytics dashboard working
- [ ] 70% query resolution rate

---

## Dependencies Graph

```
Phase 1 (Data)
    ↓
Phase 2 (Vectors) ←────────────┐
    ↓                          │
Phase 3 (n8n Core)             │
    ↓                          │
Phase 4 (Telegram)     Phase 5 (LMS)     Phase 6 (Assets)
    │                     │                    │
    └─────────────────────┼────────────────────┘
                          ↓
                   Phase 7 (Beta)
                          ↓
                   Phase 8 (Scale)
```

---

## Risk Register

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| ITK validation delayed | High | Medium | Start validation early, have backup content |
| Pinecone free tier limits | Medium | Low | Monitor usage, have paid plan ready |
| n8n learning curve | Medium | Medium | Use templates, allocate extra time |
| WhatsApp API rejection | High | Medium | Focus on Telegram first, perfect the experience |
| Low beta adoption | High | Medium | Community champion network, incentives |
| M-PESA integration issues | Medium | Medium | Pilot with small amounts, have manual fallback |

---

## Weekly Milestones

| Week | Key Deliverable | Success Metric |
|------|-----------------|----------------|
| 1 | ITK practices documented | 10 JSON files created |
| 2 | Crop guides + climate calendar | 6 JSON files, vectorization started |
| 3 | Pinecone populated | Test queries return relevant results |
| 4 | n8n workflow complete | Bot responds with AI + ITK |
| 5 | Telegram commands working | All core commands functional |
| 6 | LMS courses complete | 3 courses with quizzes |
| 7 | Asset sharing MVP | Booking flow works |
| 8 | Beta launch | 50 users onboarded |
| 9 | Iteration | Critical bugs fixed |
| 10 | WhatsApp started | API approved, handler building |
| 11 | Scale prep | Marketing materials, champions |
| 12 | Launch | 1,000 users reached |

---

## Resource Allocation

### Developer Time (per phase)
- Phase 1: 40h (content + structure)
- Phase 2: 20h (scripts + testing)
- Phase 3: 30h (n8n workflows)
- Phase 4: 32h (bot features)
- Phase 5: 52h (LMS development)
- Phase 6: 56h (asset sharing)
- Phase 7: 116h (testing + fixes)
- Phase 8: 102h (WhatsApp + scale)

**Total: ~450 hours over 12 weeks**

### Budget Estimate (Monthly)
- OpenAI API: $50
- Supabase: Free tier (upgrade to $25/mo if needed)
- Pinecone: Free tier
- n8n: $20/mo starter
- Telegram: Free
- WhatsApp (Month 3+): ~$100/mo

**Total: ~$100-200/month**

---

*Last updated: 2026-02-02*
*Use `/gsd:execute-phase` to start Phase 1*

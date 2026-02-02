# ShambaSmart Implementation TODO

## Overview

**Project:** ShambaSmart (TAJI-ALIS) — AI-powered agricultural advisory platform
**Current Milestone:** v1.0 "Production MVP"
**Target:** 90 days to 1,000 users
**Status:** Foundation complete, building AI core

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

## Phase 1: Data Foundation (Week 1-2)

### Indigenous Knowledge Collection & Vectorization

**Priority: CRITICAL** — AI is only as good as its data

- [ ] **Document 10 Priority ITK Practices**

  Create JSON files in `data/indigenous-knowledge/`:

  1. [ ] Wood ash pest control (tomato, kale, cabbage)
  2. [ ] Banana stem liquid fertilizer
  3. [ ] Companion planting: Maize + beans + pumpkin
  4. [ ] Traditional seed storage with ash
  5. [ ] Neem leaf extract for pests
  6. [ ] Crop rotation 4-season pattern
  7. [ ] Natural mulching with dried grass
  8. [ ] Moon phase planting calendar
  9. [ ] Garlic-chili spray for caterpillars
  10. [ ] Water harvesting: Zai pits

- [ ] **Create ITK JSON Template**

  ```json
  {
    "id": "itk_001",
    "title_english": "",
    "title_swahili": "",
    "description": "",
    "crops": [],
    "season": "all_year|long_rains|short_rains",
    "materials_needed": [],
    "steps": [],
    "expected_results": "",
    "warnings": "",
    "source_name": "",
    "source_location": "",
    "validation_status": "validated|pending"
  }
  ```

- [ ] **Validate ITK with Agronomist**
  - Review all 10 practices
  - Add scientific notes
  - Mark validation status

### Crop Guides Creation

- [ ] **Maize Guide** (`data/crops/maize.json`)
  - Varieties for Nakuru (H614, DK8031)
  - Planting calendar (long rains, short rains)
  - Common pests with ITK solutions
  - Seed saving instructions

- [ ] **Tomatoes Guide** (`data/crops/tomato.json`)
- [ ] **Beans Guide** (`data/crops/beans.json`)
- [ ] **Kale Guide** (`data/crops/kale.json`)
- [ ] **Onions Guide** (`data/crops/onion.json`)

### Climate Data

- [ ] **Nakuru Climate Calendar** (`data/climate/nakuru-calendar.json`)
  - Long rains: March-May
  - Short rains: October-December
  - Frost risk periods (June-July)
  - Planting windows by ward

---

## Phase 2: Pinecone Vectorization (Week 2-3)

### Setup & Configuration

- [ ] **Create Vectorization Scripts**

  ```
  scripts/vectorization/
  ├── prepare-itk-data.js      # Combine ITK into embedding text
  ├── prepare-crop-data.js     # Combine crops into embedding text
  ├── generate-embeddings.js   # Call OpenAI embeddings API
  ├── setup-pinecone.js        # Create/configure index
  ├── upload-to-pinecone.js    # Upsert vectors
  └── test-search.js           # Verify search works
  ```

- [ ] **Prepare Embedding Text**

  For each ITK practice, combine:
  - Title (EN + SW)
  - Description
  - Crops (as comma list)
  - Steps (as paragraph)
  - Expected results

- [ ] **Generate Embeddings**
  - Model: `text-embedding-3-small` (1536 dimensions)
  - Batch processing (10 at a time)
  - Save to `data/processed/itk-embedded.json`

- [ ] **Upload to Pinecone**
  - Index name: `shamab-knowledge`
  - Namespace: `indigenous-knowledge`
  - Include metadata: title, crops, season, source

- [ ] **Test Semantic Search**

  Verify queries like:
  - "How to control pests on tomatoes naturally?"
  - "Best way to store maize seeds"
  - "Natural fertilizer for kale"

---

## Phase 3: n8n Workflow Development (Week 3-4)

### Telegram Message Handler Workflow

- [ ] **Node 1: Webhook Trigger**
  - POST /telegram-webhook
  - Extract message, user info

- [ ] **Node 2: Get User Profile**
  - Query Supabase for user
  - Get location, language, preferences
  - Create user if new

- [ ] **Node 3: Generate Query Embedding**
  - Call OpenAI embeddings API
  - Model: text-embedding-3-small

- [ ] **Node 4: Search Pinecone**
  - Query with embedding
  - topK: 3
  - Include metadata

- [ ] **Node 5: Generate AI Response**
  - Call OpenAI Chat API
  - Include system prompt
  - Include retrieved knowledge
  - Include user context

- [ ] **Node 6: Send Telegram Reply**
  - Format response with markdown
  - Add follow-up suggestions
  - Include source attribution

- [ ] **Node 7: Log Conversation**
  - Save to Supabase conversations table
  - Track knowledge used
  - Store for analytics

### Additional Workflows

- [ ] **LMS Progress Workflow**
  - Track lesson completion
  - Update quiz scores
  - Generate certificates

- [ ] **Weather Alert Workflow**
  - Scheduled trigger (daily 6 AM)
  - Fetch weather from API
  - Match to user locations
  - Broadcast via Telegram

- [ ] **Equipment Booking Workflow**
  - Handle booking requests
  - Notify equipment owners
  - Process M-PESA payments

---

## Phase 4: Telegram Bot Enhancement (Week 4-5)

### Bot Commands & Features

- [ ] **Implement Core Commands**

  ```
  /start    - Welcome message, registration
  /help     - Command list, usage guide
  /ask      - Open question mode
  /learn    - Browse courses
  /enroll   - Enroll in course
  /progress - View learning progress
  /equipment - Browse available equipment
  /book     - Book equipment
  /weather  - Get weather forecast
  /market   - Check market prices
  /language - Switch language (EN/SW)
  ```

- [ ] **Rich Message Templates**
  - Inline keyboards for quick actions
  - Image attachments for guides
  - Voice message transcription

- [ ] **Conversation Context**
  - Maintain session state
  - Remember user preferences
  - Track last topic discussed

- [ ] **Error Handling**
  - Graceful fallback responses
  - Escalation to human support
  - Retry logic for API failures

---

## Phase 5: LMS Completion (Week 5-6)

### Course Content Creation

- [ ] **Course 1: Seed Saving Basics**
  - Module 1: Why save seeds
  - Module 2: Selection criteria
  - Module 3: Drying methods
  - Module 4: Storage techniques
  - Module 5: Testing viability
  - Quiz: 10 questions

- [ ] **Course 2: Natural Pest Management**
  - Module 1: Identifying common pests
  - Module 2: Indigenous control methods
  - Module 3: Companion planting
  - Module 4: Natural sprays & solutions
  - Module 5: Prevention strategies
  - Quiz: 10 questions

- [ ] **Course 3: Climate-Smart Farming**
  - Module 1: Understanding climate patterns
  - Module 2: Drought-resistant varieties
  - Module 3: Water conservation
  - Module 4: Soil health
  - Module 5: Seasonal planning
  - Quiz: 10 questions

### LMS Features

- [ ] **Quiz System**
  - Multiple choice questions
  - Immediate feedback
  - Score tracking
  - Retry options

- [ ] **Certificate Generation**
  - Digital badges
  - Shareable on social media
  - Stored in user profile

- [ ] **Progress Dashboard**
  - Course completion %
  - Lessons remaining
  - Time spent

---

## Phase 6: Asset Sharing Platform (Week 6-8)

### Equipment Registry

- [ ] **Equipment Types to Support**
  - Tractors
  - Water pumps
  - Sprayers
  - Threshers
  - Mills
  - Dryers
  - Transport vehicles

- [ ] **Owner Registration**
  - Equipment details form
  - Photo upload
  - Availability calendar
  - Pricing setup

- [ ] **Search & Discovery**
  - Filter by type, location
  - Show distance from user
  - Availability status

### Booking System

- [ ] **Booking Flow**
  - Select equipment
  - Choose dates
  - Confirm rental terms
  - Process payment

- [ ] **M-PESA Integration**
  - STK Push for payments
  - Transaction confirmation
  - Receipt generation

- [ ] **Trust & Safety**
  - User ratings
  - Equipment reviews
  - Dispute resolution

---

## Phase 7: Launch & Beta Testing (Week 8-10)

### Soft Launch

- [ ] **Recruit 50 Beta Testers**
  - 2-3 Ward Climate Committees
  - Mix of farmers and youth
  - Geographic diversity

- [ ] **Onboarding Program**
  - Training on bot usage
  - Walkthrough of features
  - Feedback collection

- [ ] **Monitor & Iterate**
  - Track response quality
  - Fix reported issues
  - Optimize based on usage

### Growth Preparation

- [ ] **Community Champion Network**
  - Identify 10 local agents
  - Train on platform
  - Set up referral tracking

- [ ] **Marketing Materials**
  - WhatsApp sharing graphics
  - QR code flyers
  - Radio script

- [ ] **Analytics Dashboard**
  - Daily active users
  - Query types & frequency
  - Course enrollment rates
  - Equipment booking volume

---

## Phase 8: Scale & WhatsApp (Week 10-12)

### WhatsApp Business API

- [ ] **Apply for WhatsApp Business API**
  - Prepare documentation
  - Submit application
  - Configure webhooks

- [ ] **Build WhatsApp Handler**
  - Template messages
  - Interactive buttons
  - Media handling

- [ ] **Migrate Telegram Users**
  - Announce WhatsApp option
  - Link accounts
  - Maintain both platforms

### Expansion

- [ ] **Content Scaling**
  - Add 20 more ITK practices
  - 5 additional crop guides
  - 2 new courses

- [ ] **Performance Optimization**
  - Response caching
  - Query optimization
  - Cost monitoring

---

## Success Metrics

### Week 4 Checkpoint
- [ ] 10 ITK practices vectorized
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
| `shambasmart-web/` | Next.js frontend |
| `shambasmart-api/` | Express.js backend |
| `database/schema.sql` | Database structure |
| `data/indigenous-knowledge/` | ITK practice JSON files |
| `scripts/vectorization/` | Pinecone upload scripts |

### Commands
```bash
# Start web dev server
cd shambasmart-web && npm run dev

# Start API server
cd shambasmart-api && npm run dev

# Run vectorization
node scripts/vectorization/generate-embeddings.js
node scripts/vectorization/upload-to-pinecone.js

# Test Pinecone search
node scripts/vectorization/test-search.js
```

### Environment Variables Needed
```
OPENAI_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
PINECONE_API_KEY=
PINECONE_INDEX_NAME=shamab-knowledge
TELEGRAM_BOT_TOKEN=
N8N_API_URL=
N8N_API_KEY=
```

---

*Last updated: 2026-02-02*
*Run `/gsd:progress` to check current phase*

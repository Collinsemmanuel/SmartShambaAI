# ShambaSmart — Current State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-02)

**Core value:** Preserve indigenous farming knowledge while making climate-smart agriculture accessible to every farmer through their phone
**Current focus:** Milestone v1.0 "Production MVP"

## Current Position

Phase: Phase 3 — n8n Workflow Core ✅ COMPLETE
Plan: WhatsApp workflow v2 created with all enhancements
Status: Phases 1-3 complete, ready for testing
Last activity: 2026-02-03 — Enhanced WhatsApp workflow with weather, market, enrollment, user profiles

## What Exists (Brownfield Context)

### Shipped & Working:
- ✅ Next.js web app with landing page, courses, map
- ✅ Express.js API with courses, facilities, auth endpoints
- ✅ Supabase database with full schema
- ✅ User authentication (email, phone, verification)
- ✅ Course enrollment and progress tracking
- ✅ Facility mapping with 12+ facility types
- ✅ Facility booking system
- ✅ Google Maps integration
- ✅ Multi-language (EN/SW) via next-intl
- ✅ Telegram bot skeleton (Telegraf)

### Phase 1 Complete (Data Foundation):
- ✅ 10 ITK practices in `data/indigenous-knowledge/` (validated, comprehensive)
- ✅ 5 crop guides in `data/crops/` (maize, tomato, beans, kale, onion)
- ✅ Climate calendar in `data/climate/nakuru-climate.json` (ward-level detail)
- ✅ Embeddings generated in `data/processed/all-knowledge-embedded.json`

### Phase 2 Complete (Pinecone Vectorization):
- ✅ 46 vectors uploaded to `shamba-pay-1024` index
- ✅ Semantic search working (0.57-0.76 relevance scores)
- ✅ Metadata filtering verified (category, crops, type)
- ✅ Test queries returning relevant ITK and crop data

### Phase 3 Complete (n8n Workflow):
- ✅ WhatsApp workflow v2 created (`workflows/whatsapp-shambasmart-v2.json`)
- ✅ Weather command (OpenWeatherMap integration)
- ✅ Market prices command
- ✅ Course enrollment via WhatsApp
- ✅ User profile management (Supabase)
- ✅ Language preference (EN/SW/KI)
- ✅ Enhanced AI system prompt with ITK references
- ✅ Database migrations for user_profiles, enrollments

### Not Started:
- ❌ Telegram bot commands (/start, /help, /ask, etc.) (Phase 4 - optional, WhatsApp is primary)
- ❌ LMS quizzes and certificates (Phase 5)
- ❌ Asset sharing/equipment rental (Phase 6)
- ❌ M-PESA payment integration (Phase 6)

## Blockers

None currently — workflow ready for deployment

## Completed Phases

### Phase 1: Data Foundation ✅
- 10 ITK practices documented with full metadata
- 5 crop guides with Nakuru-specific varieties and calendars
- Climate data for 7 wards with seasonal calendars
- Embeddings generated successfully

### Phase 2: Pinecone Vectorization ✅
- 46 vectors uploaded to Pinecone index
- Semantic search verified with 8+ test queries
- Metadata filtering working correctly
- Average relevance scores: 0.57-0.76

### Phase 3: n8n Workflow Core ✅
- WhatsApp workflow v2 with all features
- Weather API integration (OpenWeatherMap)
- Market prices command
- Course enrollment system
- User profile management
- Language preference storage
- Enhanced AI prompt with ITK references

## Next Actions

1. Run database migration: `database/migrations/002_user_profiles_enrollments.sql`
2. Import workflow to n8n: `workflows/whatsapp-shambasmart-v2.json`
3. Add OpenWeatherMap API credential
4. Test all commands: weather, market, enroll, mycourses, language
5. Activate workflow and monitor

---
*Last updated: 2026-02-03*

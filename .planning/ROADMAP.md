# Roadmap: ShambaSmart Mobile App

## Overview

Build a full native agricultural super-app for Nakuru County farmers. The journey progresses from authentication and farmer profiles, through core features (learning, facilities, cooperatives, assets), to intelligence services (weather, soil, AI), and finally polish for Play Store launch.

## Phases

- [ ] **Phase 1: Foundation & Auth** - Google Sign-In, farmer profile, Supabase + SQLite setup
- [ ] **Phase 2: Navigation & UI** - Tab navigation, design system, language toggle
- [ ] **Phase 3: Learning** - Course catalog, lessons, offline access, certificates
- [ ] **Phase 4: Facilities** - Interactive map, facility booking, availability
- [ ] **Phase 5: Cooperatives & Assets** - Coop management, asset sharing with pricing
- [ ] **Phase 6: Intelligence & Advisory** - Weather, soil survey, AI chat, extension officers
- [ ] **Phase 7: Polish & Launch** - Background sync, final features, Play Store deployment

## Phase Details

### Phase 1: Foundation & Auth

**Goal:** User can sign in with Google and create their farmer profile (agricultural passport)

**Depends on:** Nothing (first phase)

**Requirements:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, AUTH-06, OFFL-01

**Success Criteria** (what must be TRUE):
1. User can sign in with Google using one-tap authentication
2. User session persists across app restarts
3. New user completes farmer profile setup (farm size, crops, location)
4. User can view their digital farmer ID card with QR code
5. User can log out and sign back in

**Research:** Likely (Google Sign-In + Supabase Auth integration)
**Research topics:** @react-native-google-signin setup, Supabase Auth with Google provider, SQLite schema design

**Plans:** TBD

---

### Phase 2: Navigation & UI

**Goal:** App has working tab navigation with consistent design system and language support

**Depends on:** Phase 1

**Requirements:** SETT-02

**Success Criteria** (what must be TRUE):
1. User can navigate between 5 main tabs (Home, Learn, Services, Community, Profile)
2. User can toggle between English and Swahili
3. UI components follow ShambaSmart design system (colors, typography)
4. App shows appropriate loading and error states

**Research:** Unlikely (React Navigation already configured, UI components standard)

**Plans:** TBD

---

### Phase 3: Learning

**Goal:** User can browse courses, complete lessons, and access content offline

**Depends on:** Phase 2

**Requirements:** LRNG-01, LRNG-02, LRNG-03, LRNG-04, LRNG-05, LRNG-06, OFFL-04

**Success Criteria** (what must be TRUE):
1. User can browse course catalog with category filtering
2. User can view course details and lesson list
3. User can view lesson content (text, images, video)
4. User can track course progress (percentage complete)
5. User can access downloaded courses offline
6. User can view earned certificates

**Research:** Unlikely (standard CRUD + offline cache patterns)

**Plans:** TBD

---

### Phase 4: Facilities

**Goal:** User can find storage facilities on map and make bookings

**Depends on:** Phase 3

**Requirements:** FACI-01, FACI-02, FACI-03, FACI-04, FACI-05, FACI-06, FACI-07, SETT-03

**Success Criteria** (what must be TRUE):
1. User can view facilities on interactive map with markers
2. User can filter facilities by type and sub-county
3. User can see real-time availability indicators (capacity bars)
4. User can view facility details with pricing
5. User can book a facility with date selection
6. User can view and manage booking history

**Research:** Likely (react-native-maps integration, map clustering)
**Research topics:** react-native-maps setup for Expo, custom markers, Supabase real-time for availability

**Plans:** TBD

---

### Phase 5: Cooperatives & Assets

**Goal:** User can join/create cooperatives and share/book assets with cooperative-based pricing

**Depends on:** Phase 4

**Requirements:** COOP-01, COOP-02, COOP-03, COOP-04, COOP-05, ASST-01, ASST-02, ASST-03, ASST-04, ASST-05, ASST-06

**Success Criteria** (what must be TRUE):
1. User can browse and search cooperatives
2. User can view cooperative details and member list
3. User can request to join a cooperative
4. User can create a new cooperative
5. Cooperative admin can manage members
6. User can browse assets by type (tractors, pumps, etc.)
7. User sees different pricing (free for same coop, fee for others)
8. User can book an asset with cost breakdown
9. User can list their own assets for sharing

**Research:** Unlikely (builds on existing booking patterns from Phase 4)

**Plans:** TBD

---

### Phase 6: Intelligence & Advisory

**Goal:** User can access weather forecasts, soil analysis, AI chat, and extension officers

**Depends on:** Phase 5

**Requirements:** INTL-01, INTL-02, INTL-03, INTL-04, INTL-05, ADVS-01, ADVS-02, ADVS-03, ADVS-04, ADVS-05

**Success Criteria** (what must be TRUE):
1. User can view weather dashboard with current conditions
2. User can view 7-day weather forecast
3. User can complete soil survey questionnaire
4. User can view soil analysis recommendations
5. User receives weather alert push notifications
6. User can browse extension officer directory
7. User can filter officers by sub-county and specialization
8. User can chat with AI for pest/crop advice

**Research:** Likely (Weather API integration, AI chat implementation)
**Research topics:** Weather API selection (OpenWeather vs alternatives), Claude/OpenAI API for chat, push notification setup

**Plans:** TBD

---

### Phase 7: Polish & Launch

**Goal:** App is production-ready with background sync and deployed to Play Store

**Depends on:** Phase 6

**Requirements:** OFFL-02, OFFL-03, SETT-01, SETT-04

**Success Criteria** (what must be TRUE):
1. App syncs data in background when online
2. User sees "last updated" freshness indicators
3. User can edit farmer profile
4. User can view earned certificates from profile
5. App builds as AAB for Play Store
6. App is published on Google Play Store

**Research:** Unlikely (refinement of existing patterns, deployment standard)

**Plans:** TBD

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Auth | 0/TBD | Not started | - |
| 2. Navigation & UI | 0/TBD | Not started | - |
| 3. Learning | 0/TBD | Not started | - |
| 4. Facilities | 0/TBD | Not started | - |
| 5. Cooperatives & Assets | 0/TBD | Not started | - |
| 6. Intelligence & Advisory | 0/TBD | Not started | - |
| 7. Polish & Launch | 0/TBD | Not started | - |

---

*Created: 2026-02-05*
*Last updated: 2026-02-05*

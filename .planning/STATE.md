# STATE: ShambaSmart Mobile App

## Project Reference

**Core Value:** Be the agricultural passport for every Kenyan farmer — a single app where farmers manage their identity, access storage and equipment, learn best practices, and connect with their community, even without internet connectivity.

**Current Focus:** Full native rebuild of the mobile app with 7 modules: Farmer Profile, Storage Hub, Knowledge Vault, Extension/AI, Asset Sharing, Cooperatives, Soil & Climate Intelligence.

## Current Position

**Phase:** Not started (run /gsd:create-roadmap)
**Plan:** —
**Status:** Defining requirements
**Last activity:** 2026-02-05 — Milestone v1.0 "Native Mobile" started

**Progress:** ░░░░░░░░░░ 0% (new milestone)

## Performance Metrics

**Target Metrics (by launch):**

- App store approval: Pending
- 500+ downloads in first month
- All 7 modules functional
- 100% read-offline capability
- < 3 second launch time on low-end devices

**Current Metrics:**

- Design document: Complete
- Requirements defined: 32 requirements across 8 categories
- Development started: 0%

## Accumulated Context

### Technical Decisions Made

- **Full native rebuild over WebView:** Better UX, performance, offline support
- **Google Auth only (v1.0):** Simple, most Kenyans have Google accounts
- **Supabase direct (skip FastAPI):** Real-time sync, offline support, simpler architecture
- **Cooperative-based asset pricing:** Free for same coop, fee for others — incentivizes membership
- **SQLite for offline cache:** Proven, good Expo support, enables full offline read
- **Expo SDK:** Keep existing setup, easier deployment
- **Android-first:** 95% of Kenyan smartphone market

### Project Structure (Planned)

```
shambasmart-mobile/
├── src/
│   ├── components/
│   │   ├── ui/              # Button, Card, Input, Badge
│   │   ├── cards/           # FacilityCard, AssetCard, CourseCard
│   │   ├── forms/           # BookingForm, SoilSurveyForm
│   │   └── layout/          # Header, TabBar, Screen
│   │
│   ├── screens/
│   │   ├── auth/            # Welcome, Login, ProfileSetup
│   │   ├── home/            # Dashboard, Alerts
│   │   ├── learn/           # Courses, Lessons, Certificates
│   │   ├── services/        # Facilities, Assets, Bookings
│   │   ├── community/       # Cooperatives, Officers, AIChat
│   │   └── profile/         # FarmerProfile, SoilReport, Settings
│   │
│   ├── navigation/          # React Navigation 7 setup
│   ├── services/            # Supabase, Auth, Sync, Weather
│   ├── stores/              # Zustand state management
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # SQLite, utils
│   └── types/               # TypeScript definitions
│
├── assets/
└── app.json
```

### Key Challenges Identified

1. **Offline-first architecture:** Full SQLite caching for all read operations
2. **Cooperative pricing logic:** Different rates based on membership
3. **Asset sharing:** Real-time availability, booking conflicts
4. **Supabase schema:** New tables for farmers, cooperatives, assets
5. **Performance:** Must work on low-end Android devices

### Dependencies

- **Supabase:** Auth, database, storage
- **Expo SDK:** Development framework
- **SQLite:** Offline cache
- **React Navigation 7:** Navigation (existing)
- **Weather API:** External weather data
- **Google Sign-In:** Authentication

### Open Questions

- Supabase schema migrations needed?
- Weather API selection (OpenWeather vs others)?
- AI chat implementation (direct API vs backend proxy)?

## Previous Work (WebView Approach)

The WebView wrapper approach (Phases 1-2) provided:
- Expo project structure
- React Navigation 7 configuration
- WebView bridge infrastructure
- App branding assets

**Learning:** WebView doesn't feel native enough for target users. Farmers expect a "real app" experience.

This work is preserved but will be replaced with native screens.

## Session Continuity

### Next Immediate Actions

1. Run `/gsd:create-roadmap` to plan implementation phases
2. Create Supabase schema migrations
3. Begin Phase 1: Foundation & Auth

### Known Blockers

- None identified yet

## Environment Context

**Development Stack (Planned):**

- Expo SDK ~54.0.33
- React Native 0.81.5
- TypeScript 5.9.2
- React Navigation 7.x
- Supabase JS SDK
- Expo SQLite
- Zustand for state
- React Query for caching

**Target Platform:**

- Android 6.0+ (API 23+)
- Google Play Store distribution
- Low-end device optimization priority

**Backend:**

- Supabase (direct connection)
- Weather API (TBD)
- AI API for chat (TBD)

---

_Last updated: 2026-02-05 — Milestone pivot to native rebuild_

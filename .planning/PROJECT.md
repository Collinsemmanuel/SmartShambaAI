# PROJECT: ShambaSmart Mobile App

## What This Is

Full native React Native mobile application serving as an agricultural super-app for Nakuru County farmers. Provides farmer profiles, facility booking, asset sharing, cooperative management, courses, soil intelligence, and AI advisory — all with offline-first capabilities.

## Core Value

**Be the agricultural passport for every Kenyan farmer** — a single app where farmers manage their identity, access storage and equipment, learn best practices, and connect with their community, even without internet connectivity.

## 5-Layer Platform Architecture

```
┌────────────────────┐
│ 5. Finance Layer   │  Credit, Insurance, Wallet (v2.0)
├────────────────────┤
│ 4. Market Layer    │  Buyers, Logistics (v1.2)
├────────────────────┤
│ 3. Resource Layer  │  Storage, Tools, Inputs (v1.0) ← Current
├────────────────────┤
│ 2. Intelligence    │  AI, Soil, Weather (v1.0) ← Current
├────────────────────┤
│ 1. Access Layer    │  Mobile App, WhatsApp, USSD, Web
└────────────────────┘
```

## Target Users

**Primary: Kenyan Smallholder Farmers**

- Low-end Android devices (majority)
- Poor internet connectivity in rural areas
- Need offline access to critical information
- Value community and cooperative membership

**Secondary: Youth Agro-preneurs**

- Better devices and connectivity
- Interested in asset sharing economy
- Value modern, native app experience

## Requirements

### Active (v1.0)

**Farmer Identity**
- [ ] Google Auth login via Supabase
- [ ] Farmer profile with farm details (size, crops, livestock, location)
- [ ] Digital farmer ID card with QR code
- [ ] Profile completion tracking

**Storage & Facilities**
- [ ] Interactive map with facility markers
- [ ] Facility list with availability indicators
- [ ] Real-time capacity display
- [ ] Booking flow with date selection
- [ ] Booking history and management

**Asset Sharing**
- [ ] Asset listing (tractors, pumps, shellers, cold trucks)
- [ ] Cooperative-based pricing (free for same coop, fee for others)
- [ ] Asset booking with cost breakdown
- [ ] My assets management (list assets for sharing)

**Cooperatives**
- [ ] Browse and search cooperatives
- [ ] Join cooperative flow
- [ ] Create cooperative flow
- [ ] Cooperative member management
- [ ] Cooperative asset inventory

**Knowledge Vault**
- [ ] Course catalog with categories
- [ ] Lesson viewer with progress tracking
- [ ] Offline course access
- [ ] Certificate generation

**Intelligence**
- [ ] Soil survey questionnaire
- [ ] Soil analysis recommendations
- [ ] Weather dashboard (current + forecast)
- [ ] AI chat for pest/crop advice

**Extension Services**
- [ ] Extension officer directory
- [ ] Officer contact and specialization
- [ ] Sub-county filtering

**Offline & Sync**
- [ ] SQLite local database
- [ ] Full offline read for all content
- [ ] Background sync when online
- [ ] Last updated indicators

### Out of Scope (v1.0)

- iOS App Store — defer to v1.1
- Input Marketplace — defer to v1.2
- Market & Aggregation Engine — defer to v1.2
- Farm Wallet & Credit — defer to v2.0 (regulatory)
- n8n automation — defer to v1.2
- Phone/SMS auth — start with Google only
- Image recognition for pests — defer to v1.1

## Context

**Existing Infrastructure:**

- Web platform at https://shambasmart.vercel.app (Next.js)
- Supabase database with users, courses, facilities
- FastAPI backend for some services
- WhatsApp/Telegram AI integration

**Design Document:**

- Full design at `docs/plans/2026-02-05-native-mobile-rebuild-design.md`
- 28 screens across 5 tab navigation
- Modern agricultural UI with rich imagery
- Cooperative-based asset sharing model

**Previous Work (WebView approach):**

- Expo project structure established
- React Navigation 7 configured
- WebView bridge infrastructure built
- Learning: WebView doesn't feel native enough for target users

## Constraints

**Technical:**
- Expo SDK for development and deployment
- Supabase direct for data (not FastAPI)
- SQLite for offline cache
- Target Android 6.0+ (API 23+)
- Bundle size < 50MB

**Business:**
- 8-week development timeline
- Single developer capacity
- Must launch before planting season

**Design:**
- English and Swahili support
- Performance on low-end devices
- Offline-first for all read operations

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Full native rebuild over WebView | Better UX, performance, offline support | — Pending |
| Google Auth only (v1.0) | Simple, most Kenyans have Google accounts | — Pending |
| Supabase direct (skip FastAPI) | Real-time sync, offline support, simpler | — Pending |
| Cooperative-based asset pricing | Incentivizes coop membership, network effects | — Pending |
| SQLite for offline cache | Proven, good Expo support, full offline read | — Pending |
| Expo (keep) | Already set up, easier deployment | ✓ Good |
| Android-first | 95% of Kenyan smartphone market | ✓ Strategic |

## Current Milestone: v1.0 "Native Mobile"

**Goal:** Launch a full native agricultural super-app with farmer profiles, facility booking, asset sharing, cooperatives, courses, and soil intelligence.

**Target Features:**
- Farmer ID & Profile (agricultural passport)
- Storage & Logistics Hub (facility booking)
- Knowledge Vault (offline courses)
- Extension + AI Advisory
- Asset Sharing Network (cooperative pricing)
- Cooperative Management
- Soil & Climate Intelligence

**Success Criteria:**
- App approved on Google Play Store
- 500+ downloads in first month
- All 7 modules functional
- 100% read-offline capability
- < 3 second launch time on low-end devices

---

_Last updated: 2026-02-05 after milestone pivot to native rebuild_

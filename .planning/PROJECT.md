# PROJECT: ShambaSmart Mobile App

## What This Is

Expo React Native mobile application that wraps the existing ShambaSmart web platform (https://shambasmart.vercel.app) with mobile-specific enhancements for Kenyan farmers.

## Core Value

**Bring ShambaSmart's climate-smart agriculture platform to every Kenyan farmer's phone** — if mobile data fails, farmers must still be able to access critical agricultural information offline and receive timely notifications.

## Platform Context

**Existing Infrastructure:**

- Web platform deployed at https://shambasmart.vercel.app (Next.js frontend)
- FastAPI backend with complete agricultural advisory system
- Supabase database with user data, courses, facilities
- WhatsApp/Telegram integration for AI advice
- Course system, facility booking, market prices, weather info

**Mobile App Purpose:**

- WebView wrapper for web content consistency
- Native mobile UX enhancements where valuable
- Offline support for poor connectivity areas
- Push notifications for timely agricultural alerts
- App store distribution for reach and credibility

## Target Users

**Primary: Kenyan Smallholder Farmers**

- Low-end Android devices (majority)
- Poor internet connectivity in rural areas
- Limited digital literacy but improving
- Need offline access to critical information

**Secondary: Youth Agro-preneurs**

- Better devices and connectivity
- More comfortable with mobile apps
- Value convenience and native features

## Constraints

**Technical Constraints:**

- Must use WebView for primary content display (maintain consistency with web)
- Expo Go for development and testing
- Target Android 6.0+ (covers 95% of Kenyan market)
- Bundle size < 50MB for Play Store
- Must work offline for core features

**Business Constraints:**

- Rapid development needed (90 days to launch)
- Limited budget (bootstrap phase)
- Must leverage existing backend (no rebuild)
- App store approval timeline

**Design Constraints:**

- Support English and Swahili minimum
- Accessibility for low-vision users
- Simple, intuitive interface
- Performance on low-end devices

## Key Decisions

| Decision                         | Rationale                                      | Outcome     |
| -------------------------------- | ---------------------------------------------- | ----------- |
| WebView over native rebuild      | Maintains consistency, leverages existing work | ✓ Good      |
| Expo instead of React Native CLI | Faster development, easier deployment          | ✓ Good      |
| Offline-first approach           | Addresses Kenya's connectivity challenges      | ✓ Critical  |
| Push notifications for alerts    | Timely agricultural information is valuable    | ✓ Critical  |
| Android-first focus              | 95% of Kenyan smartphone market                | ✓ Strategic |

## Current Milestone: v1.0 "Mobile MVP"

**Goal:** Launch a production-ready mobile app that successfully wraps the web platform while adding mobile-specific value.

**Success Criteria:**

- App approved and available on Play Store
- 500+ downloads in first month
- 80%+ offline functionality for core features
- < 3 second app launch time on low-end devices
- Push notifications working for weather/market alerts

**Scope Boundaries:**
**IN SCOPE:**

- WebView integration with web platform
- Offline caching of essential content
- Push notifications
- Native navigation and UI elements
- App store deployment

**OUT OF SCOPE (v1.0):**

- iOS App Store (defer to v1.1)
- Native rebuild of features
- Advanced offline synchronization
- In-app payments (M-PESA)
- Image recognition for pests/diseases

---

_Last updated: 2026-02-04_

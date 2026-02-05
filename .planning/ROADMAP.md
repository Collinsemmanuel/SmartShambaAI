# ROADMAP: ShambaSmart Mobile App

## Overview

Building a production-ready Expo React Native mobile app that wraps the existing ShambaSmart web platform with mobile-specific enhancements for Kenyan farmers. The roadmap focuses on WebView integration, offline support, push notifications, and App Store deployment over 7 phases.

## Phase Structure

| Phase               | Goal                                       | Requirements                                                                 | Success Criteria |
| ------------------- | ------------------------------------------ | ---------------------------------------------------------------------------- | ---------------- |
| 1 - Foundation      | Project setup and basic WebView wrapper    | SETUP-01 to SETUP-05                                                         | 5 criteria       |
| 2 - Core Navigation | WebView integration with native navigation | WEB-01 to WEB-04, NAV-01 to NAV-03                                           | 7 criteria       |
| 3 - Offline Support | Caching and performance optimization       | WEB-05 to WEB-06, CACHE-01 to CACHE-03, PERF-01 to PERF-03                   | 9 criteria       |
| 4 - Connectivity    | Network handling and push notifications    | CACHE-04 to CACHE-05, NOTIF-01 to NOTIF-03, NET-01 to NET-03                 | 9 criteria       |
| 5 - User Experience | Enhanced features and internationalization | NOTIF-04 to NOTIF-06, NAV-04 to NAV-05, I18N-01 to I18N-02                   | 7 criteria       |
| 6 - Polish          | Advanced optimizations and testing         | PERF-04 to PERF-05, NET-04 to NET-05, I18N-03 to I18N-04, TEST-01 to TEST-02 | 8 criteria       |
| 7 - Launch          | App Store deployment and final testing     | DEPLOY-01 to DEPLOY-06, TEST-03 to TEST-05                                   | 8 criteria       |

---

## Phase 1: Foundation

**Goal:** Establish the basic Expo project structure with WebView integration and deployment configuration.

**Dependencies:** None

**Requirements:** SETUP-01, SETUP-02, SETUP-03, SETUP-04, SETUP-05

**Success Criteria:**

1. Developer can run the app on Android device/emulator with Expo Go
2. WebView successfully loads the ShambaSmart web platform (https://shambasmart.vercel.app)
3. Environment variables are properly configured for different environments
4. App builds successfully for Android with correct permissions
5. App has professional branding with icons and splash screen

**Plans:** 3 plans

Plans:

- [ ] 01-01-PLAN.md — Initialize Expo project and create basic WebView integration
- [ ] 01-02-PLAN.md — Configure environment variables, Android build, and assets
- [ ] 01-03-PLAN.md — Complete branding and validate Android builds

---

## Phase 2: Core Navigation

**Goal:** Implement native navigation around WebView and basic WebView controls for smooth user experience.

**Dependencies:** Phase 1

**Requirements:** WEB-01, WEB-02, WEB-03, WEB-04, NAV-01, NAV-02, NAV-03

**Success Criteria:**

1. User can navigate between main sections using native bottom tabs
2. WebView has functional back/forward/reload controls
3. App shows appropriate loading states and handles WebView errors gracefully
4. Pull-to-refresh works within WebView content
5. JavaScript bridge allows WebView to communicate with native code
6. Native header provides consistent branding and navigation
7. App maintains navigation state across app restarts

**Status:** Complete

**Completion:** 2026-02-05

**Plans:** 8 plans

Plans:
- [x] 02-01-PLAN.md — Create navigation types and screen components
- [x] 02-02-PLAN.md — Create native bottom tab navigation structure
- [x] 02-03-PLAN.md — Create WebView navigation controls with native loading indicators
- [x] 02-04-PLAN.md — Enhance WebView component and integrate into Home tab
- [x] 02-05-PLAN.md — Create WebView bridge infrastructure
- [x] 02-06-PLAN.md — Create bridge hook and integrate into WebView component
- [x] 02-07-PLAN.md — Create native header and update CoursesScreen
- [x] 02-08-PLAN.md — Complete remaining screens and enhance WebView

---

## Phase 3: Offline Support

**Goal:** Implement critical offline functionality and performance optimizations for poor connectivity.

**Dependencies:** Phase 2

**Requirements:** WEB-05, WEB-06, CACHE-01, CACHE-02, CACHE-03, PERF-01, PERF-02, PERF-03

**Success Criteria:**

1. App launches in under 3 seconds on low-end Android devices
2. Essential content (courses, market prices) is accessible offline
3. Service worker caches critical pages for offline access
4. App handles file uploads from WebView to native storage
5. Memory usage stays under 150MB on typical usage
6. Cache automatically updates when connectivity is restored
7. Deep links work to specific app sections
8. App prevents memory leaks during extended use
9. Cache size is managed and doesn't exceed storage limits

---

## Phase 4: Connectivity

**Goal:** Add robust network handling and push notification system for timely agricultural information.

**Dependencies:** Phase 3

**Requirements:** CACHE-04, CACHE-05, NOTIF-01, NOTIF-02, NOTIF-03, NET-01, NET-02, NET-03

**Success Criteria:**

1. App detects online/offline status and shows appropriate indicators
2. Weather alerts are received as push notifications
3. Market price updates trigger notifications to users
4. Failed API requests are retried automatically when connectivity returns
5. Background sync updates cached content when network is available
6. User can see what content is available offline vs online
7. App gracefully degrades functionality when offline
8. Push notifications are properly permissioned and configured
9. Notification tapping opens relevant app content

---

## Phase 5: User Experience

**Goal:** Enhance the user experience with additional features and localization support.

**Dependencies:** Phase 4

**Requirements:** NOTIF-04, NOTIF-05, NOTIF-06, NAV-04, NAV-05, I18N-01, I18N-02

**Success Criteria:**

1. Users receive course completion reminders via notifications
2. App interface is fully localized in English and Swahili
3. Users can manage notification preferences from settings
4. Search functionality works across cached app content
5. Language switching persists across app sessions
6. Gesture-based navigation provides intuitive interaction
7. Notifications with deep links navigate to correct app sections

---

## Phase 6: Polish

**Goal:** Advanced optimizations, testing, and preparation for deployment.

**Dependencies:** Phase 5

**Requirements:** PERF-04, PERF-05, NET-04, NET-05, I18N-03, I18N-04, TEST-01, TEST-02

**Success Criteria:**

1. Bundle size is optimized for Play Store requirements (< 50MB)
2. Images are lazy loaded and properly compressed
3. App optimizes data usage for expensive mobile connections
4. Right-to-left text support works for future languages
5. Date/time formats are localized correctly
6. Unit tests cover all native utility functions
7. Integration tests verify WebView communication works correctly
8. Connection quality indicators help users understand performance

---

## Phase 7: Launch

**Goal:** Deploy the app to Google Play Store and ensure production readiness.

**Dependencies:** Phase 6

**Requirements:** DEPLOY-01, DEPLOY-02, DEPLOY-03, DEPLOY-04, DEPLOY-05, DEPLOY-06, TEST-03, TEST-04, TEST-05

**Success Criteria:**

1. App builds successfully as AAB for Play Store upload
2. Google Play Console is properly configured with all metadata
3. App store assets (screenshots, descriptions) are complete and professional
4. Privacy policy and terms are integrated and accessible
5. Beta testing is completed with internal testers
6. Crash reporting and analytics are working in production
7. App works correctly on low-end Android devices tested in field
8. App handles various network conditions (offline, slow, intermittent)
9. Accessibility features work with screen readers
10. App is approved and published on Google Play Store

---

## Progress

| Phase                     | Status      | Progress    | Last Updated |
| ------------------------- | ----------- | ----------- | ------------ |
| Phase 1 - Foundation      | Complete    | 12/12 tasks | 2026-02-04   |
| Phase 2 - Core Navigation | Not Started | 0/7 tasks   | 2026-02-04   |
| Phase 3 - Offline Support | Not Started | 0/9 tasks   | 2026-02-04   |
| Phase 4 - Connectivity    | Not Started | 0/9 tasks   | 2026-02-04   |
| Phase 5 - User Experience | Not Started | 0/7 tasks   | 2026-02-04   |
| Phase 6 - Polish          | Not Started | 0/8 tasks   | 2026-02-04   |
| Phase 7 - Launch          | Not Started | 0/8 tasks   | 2026-02-04   |

**Overall Progress:** 0/53 tasks completed (0%)

---

_Last updated: 2026-02-04_

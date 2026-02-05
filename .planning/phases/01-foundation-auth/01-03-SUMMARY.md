---
phase: 01-foundation-auth
plan: 03
subsystem: farmer-profile
tags: [farmer-profile, id-card, qr-code, dual-write, offline]
dependency-graph:
  requires: [01-01, 01-02]
  provides: [farmer-service, profile-setup-screen, farmer-id-card]
  affects: [01-04, 02-01]
tech-stack:
  added: ["@react-native-picker/picker", "react-native-qrcode-svg", "react-native-svg"]
  patterns: [dual-write-supabase-sqlite, weighted-profile-completion, qr-verification]
key-files:
  created:
    - shambasmart-mobile/src/services/farmer.ts
    - shambasmart-mobile/src/utils/profileCompletion.ts
    - shambasmart-mobile/src/screens/auth/ProfileSetupScreen.tsx
    - shambasmart-mobile/src/components/FarmerIdCard.tsx
  modified:
    - shambasmart-mobile/package.json
    - shambasmart-mobile/package-lock.json
decisions: []
metrics:
  duration: "4 minutes"
  completed: "2026-02-05"
---

# Phase 1 Plan 03: Profile Setup and Farmer ID Card Summary

**One-liner:** Implemented dual-write farmer CRUD service, profile setup wizard with multi-select chips, and digital farmer ID card with QR code verification.

## What Was Built

### 1. Farmer Service (`src/services/farmer.ts`)
- `createFarmer()` - Creates farmer profile with dual write to Supabase (source of truth) + SQLite (offline cache)
- `updateFarmer()` - Updates both Supabase and SQLite with dynamic field handling
- `getFarmer()` - SQLite-first read for offline capability, falls back to Supabase
- `farmerExists()` - Check if profile exists
- `syncFarmerFromCloud()` - Refresh local SQLite cache from Supabase
- Arrays stored as JSON strings in SQLite, native JSONB in Supabase

### 2. Profile Completion Utility (`src/utils/profileCompletion.ts`)
- `calculateProfileCompletion()` - Weighted scoring (required fields = 1.0, optional = 0.5)
- `getCompletionStatus()` - Human-readable status text (Complete, Almost there, Getting started, Just beginning)
- `getCompletionColor()` - Traffic light color coding (green/lime/amber/red)
- `getNextAction()` - Suggests next field to complete based on priority

### 3. Profile Setup Screen (`src/screens/auth/ProfileSetupScreen.tsx`)
- Wizard-style form displayed after Google Sign-In for new users
- Full Name, Phone, Sub-County (picker), Farm Size, Years Farming inputs
- Multi-select chips for crops (9 common Nakuru crops)
- Multi-select chips for livestock (8 common Nakuru livestock)
- Form validation for required fields (name, sub-county, farm size)
- Saves profile via `createFarmer()` service (dual write)
- Updates auth store with farmer profile on success

### 4. Farmer ID Card Component (`src/components/FarmerIdCard.tsx`)
- Digital "agricultural passport" card with farmer photo/initial
- Displays: name, sub-county, farm size, crops
- QR code containing farmer ID, name, and sub-county for verification
- Generated farmer ID format: `SSM-{year}-{uuid_suffix}` (e.g., SSM-2026-A1B2C)
- Profile completion progress bar with color coding
- Footer prompting QR scan for identity verification

## Commits

| Hash | Type | Description |
|------|------|-------------|
| cee6f37 | feat | Create farmer service for CRUD operations |
| 4a3f148 | feat | Create profile completion utility |
| d4cdc2d | feat | Create Profile Setup Screen |
| 86510b1 | feat | Create Farmer ID Card component with QR |

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

- [x] TypeScript compiles (no errors in new files)
- [x] @react-native-picker/picker installed (v2.11.4)
- [x] react-native-qrcode-svg installed (v6.3.21)
- [x] react-native-svg installed (v15.15.2)
- [x] Farmer service exports: createFarmer, updateFarmer, getFarmer, farmerExists
- [x] ProfileSetupScreen with form validation and multi-select chips
- [x] FarmerIdCard with QR code generation
- [x] Profile completion calculates weighted percentage

## Pre-existing Issues (Unchanged)

- `services/database/models.ts` - WatermelonDB decorator errors (needs tsconfig decorator support)
- `hooks/useWebViewBridge.ts` - WebView ref type mismatch

## Next Phase Readiness

**Ready for Plan 04 (Navigation Wiring):**
- ProfileSetupScreen ready to be routed from auth flow
- FarmerIdCard ready to display on home/profile screen
- Auth store has `farmer` state and `isNewUser` flag for routing
- Farmer service provides all CRUD operations needed

**Blockers:** None

# ShambaSmart Native Mobile App Design

**Date:** 2026-02-05
**Status:** Approved
**Scope:** v1.0 Native Rebuild

## Executive Summary

Full native rebuild of the ShambaSmart mobile app, replacing the WebView wrapper approach with native React Native screens. The app will serve as an agricultural super-app for Nakuru County farmers with offline-first capabilities.

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Architecture | Full native rebuild | Better UX, performance on low-end devices |
| Auth | Google Auth via Supabase | Simple, most Kenyans have Google accounts |
| Data layer | Supabase direct | Real-time sync, good RN SDK, built-in auth |
| Offline | Read-everything cached | Farmers need access with poor connectivity |
| Visual | Modern agricultural | Rich imagery, green theme, engaging |

## v1.0 Scope

### Included Modules

| Module | Description |
|--------|-------------|
| Farmer ID & Profile | Agricultural passport with farm data |
| Storage & Logistics Hub | Facility booking with availability |
| Knowledge Vault | Courses, certificates, offline learning |
| Extension + AI Advisory | Officer directory + AI chat |
| Asset Sharing Network | Cooperative-based pricing model |
| Cooperative Management | Create, join, manage cooperatives |
| Soil & Climate Intelligence | Survey-based analysis + weather |

### Deferred to Later Versions

| Module | Version |
|--------|---------|
| Input Marketplace | v1.2 |
| Market & Aggregation Engine | v1.2 |
| Farm Wallet & Credit | v2.0 |

## 5-Layer Architecture

```
┌────────────────────┐
│ 5. Finance Layer   │  Credit, Insurance, Wallet (v2.0)
├────────────────────┤
│ 4. Market Layer    │  Buyers, Logistics (v1.2)
├────────────────────┤
│ 3. Resource Layer  │  Storage, Tools, Inputs (v1.0)
├────────────────────┤
│ 2. Intelligence    │  AI, Soil, Weather (v1.0)
├────────────────────┤
│ 1. Access Layer    │  Mobile App, WhatsApp, USSD, Web
└────────────────────┘
```

## Asset Sharing Pricing Model

```
Same Cooperative:    FREE (fuel + maintenance only)
Other Cooperative:   Fee (fuel + maintenance + rental fee)
Non-member:          Higher fee or not available
```

This creates strong incentive to join cooperatives, building network effects.

## Navigation Structure

### Bottom Tab Navigation (5 tabs)

| Tab | Icon | Swahili | Purpose |
|-----|------|---------|---------|
| Home | Home | Nyumbani | Dashboard, weather, alerts |
| Learn | BookOpen | Jifunze | Courses & Knowledge Vault |
| Services | Grid | Huduma | Storage, Assets, Booking |
| Community | Users | Jamii | Cooperatives, Extension, AI Chat |
| Profile | User | Wasifu | Farmer ID, settings |

### Screen Map (28 screens)

```
├── Onboarding & Auth
│   ├── WelcomeScreen (3 slides - value prop)
│   ├── LoginScreen (Google Auth)
│   └── FarmerProfileSetupScreen (farm size, crops, location)
│
├── Home Tab
│   ├── DashboardScreen
│   │   ├── Weather widget (current + 7-day)
│   │   ├── Soil health summary
│   │   ├── My bookings (upcoming)
│   │   ├── Course progress
│   │   └── Quick actions
│   └── AlertsScreen (weather alerts, pest warnings)
│
├── Learn Tab
│   ├── CourseListScreen (categories, search, offline badge)
│   ├── CourseDetailScreen (overview, lessons, enroll)
│   ├── LessonScreen (content, video, quiz)
│   └── CertificatesScreen (earned certificates)
│
├── Services Tab
│   ├── ServicesHomeScreen (Storage | Assets | Bookings)
│   │
│   ├── Storage Flow
│   │   ├── FacilityMapScreen (map with availability markers)
│   │   ├── FacilityListScreen (list view + filters)
│   │   ├── FacilityDetailScreen (capacity, pricing, availability calendar)
│   │   └── BookingScreen (date, quantity, confirm)
│   │
│   ├── Asset Sharing Flow
│   │   ├── AssetListScreen (tractors, pumps, shellers by area)
│   │   ├── AssetDetailScreen (owner, pricing, availability)
│   │   ├── AssetBookingScreen (date, duration, pricing breakdown)
│   │   └── MyAssetsScreen (list my assets for sharing)
│   │
│   └── MyBookingsScreen (all bookings - storage + assets)
│
├── Community Tab
│   ├── CommunityHomeScreen (Cooperatives | Officers | AI Chat)
│   │
│   ├── Cooperatives Flow
│   │   ├── CooperativeListScreen (nearby, search)
│   │   ├── CooperativeDetailScreen (members, assets, join)
│   │   ├── CreateCooperativeScreen (name, location, rules)
│   │   └── MyCooperativeScreen (manage members, assets, bookings)
│   │
│   ├── Extension Flow
│   │   ├── OfficerListScreen (by sub-county, specialization)
│   │   └── OfficerDetailScreen (contact, expertise)
│   │
│   └── AIChatScreen (pest diagnosis, crop advice)
│
├── Profile Tab
│   ├── FarmerProfileScreen (ID card view, farm details, stats)
│   ├── EditProfileScreen (update farm data, crops)
│   ├── SoilReportScreen (survey results, recommendations)
│   ├── SettingsScreen (language, notifications, offline data)
│   └── LogoutConfirmation
│
└── Soil & Climate (accessed from Dashboard + Profile)
    ├── SoilSurveyScreen (guided questions about soil)
    ├── SoilResultsScreen (analysis, recommendations)
    └── WeatherDetailScreen (extended forecast, rainfall data)
```

## Data Model

### Core Tables

```sql
-- Farmer Profile (Agricultural Passport)
farmers
├── id (uuid, from auth.users)
├── full_name
├── phone
├── location (point)
├── sub_county
├── farm_size_acres
├── crops (text[])
├── livestock (text[])
├── years_farming
├── profile_photo_url
├── created_at
└── updated_at

-- Cooperatives
cooperatives
├── id
├── name
├── description
├── location (point)
├── sub_county
├── chairman_id (→ farmers)
├── member_count
├── registration_number
├── created_at
└── logo_url

cooperative_members
├── cooperative_id
├── farmer_id
├── role (admin | member)
├── joined_at

-- Assets (Tractors, Pumps, etc.)
assets
├── id
├── owner_id (→ farmers)
├── cooperative_id (nullable - if owned by coop)
├── type (tractor | pump | sheller | cold_truck)
├── name
├── description
├── photo_urls (text[])
├── location (point)
├── hourly_rate
├── daily_rate
├── same_coop_discount (percentage)
├── is_available
└── created_at

asset_bookings
├── id
├── asset_id
├── borrower_id (→ farmers)
├── start_date
├── end_date
├── total_cost
├── fuel_cost
├── maintenance_cost
├── rental_fee (0 if same coop)
├── status (pending | confirmed | completed | cancelled)
└── created_at

-- Facilities (Storage, Markets, etc.)
facilities
├── id
├── name
├── type (eco_cooler | aggregation_center | market_shed | vet_clinic)
├── location (point)
├── sub_county
├── capacity
├── available_capacity
├── daily_rate
├── contact_phone
├── photo_urls
└── amenities (jsonb)

facility_bookings
├── id
├── facility_id
├── farmer_id
├── start_date
├── end_date
├── quantity_kg
├── total_cost
├── status
└── created_at

-- Courses & Learning
courses (existing)
lessons (existing)
course_enrollments
├── farmer_id
├── course_id
├── progress_percent
├── completed_at
└── certificate_url

-- Soil & Climate
soil_surveys
├── id
├── farmer_id
├── location (point)
├── soil_color
├── soil_texture
├── drainage
├── ph_estimate
├── organic_matter
├── recommendations (jsonb)
├── created_at

weather_cache
├── location_key
├── data (jsonb)
├── fetched_at
└── expires_at

-- Extension Officers
extension_officers (existing)

-- AI Chat History
ai_conversations
├── id
├── farmer_id
├── messages (jsonb[])
├── topic
├── created_at
└── updated_at
```

### Offline Cache Strategy

| Table | Cache | Sync Frequency |
|-------|-------|----------------|
| farmers (own profile) | Full | On change |
| cooperatives | Full | Daily |
| cooperative_members | Full | Daily |
| assets | Full | Hourly |
| facilities | Full | Daily |
| courses | Full | Weekly |
| lessons | Full | Weekly |
| soil_surveys (own) | Full | On change |
| bookings (own) | Full | On change |
| weather_cache | Full | 3 hours |

## UI/UX Design System

### Color Palette

```
Primary:     #4CAF50 (ShambaSmart Green)
Secondary:   #8B5CF6 (Purple - cooperatives)
Accent:      #F59E0B (Amber - alerts/warnings)

Soil Brown:  #8B4513
Sky Blue:    #06B6D4 (weather)
Harvest Gold:#EAB308

Background:  #FAFAF5 (warm off-white)
Surface:     #FFFFFF
Text:        #1A1A1A
Muted:       #6B7280
```

### Typography

```
Headings:    Inter Bold (or system default bold)
Body:        Inter Regular
Numbers:     Inter Medium (for stats, prices)

Sizes:
- Hero:      32px
- Title:     24px
- Subtitle:  18px
- Body:      16px
- Caption:   14px
- Small:     12px
```

### Component Patterns

```
┌─────────────────────────────────────┐
│  FACILITY CARD                      │
│  ┌─────────────────────────────┐    │
│  │ [Photo]                     │    │
│  │         🟢 Available        │    │
│  └─────────────────────────────┘    │
│  Eco-Cooler Molo                    │
│  ⭐ 4.5  •  2.3km away             │
│  Capacity: 120/500 kg               │
│  ████████░░░░░ 24% full            │
│  KES 50/day           [Book Now]    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  ASSET CARD                         │
│  ┌─────────────────────────────┐    │
│  │ [Tractor Photo]             │    │
│  └─────────────────────────────┘    │
│  🚜 John Deere Tractor              │
│  Owner: Molo Farmers Coop           │
│  ┌─────────────────────────────┐    │
│  │ YOUR COOP: FREE              │    │
│  │ (fuel + KES 200 maintenance) │    │
│  └─────────────────────────────┘    │
│  Other coops: KES 2,500/day         │
│                        [Book Now]   │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  FARMER ID CARD (Profile)           │
│  ┌─────────────────────────────┐    │
│  │  ┌────┐                     │    │
│  │  │ 👤 │  John Kamau         │    │
│  │  └────┘  Molo, Nakuru       │    │
│  │         ─────────────────   │    │
│  │  Farm: 2.5 acres            │    │
│  │  Crops: Maize, Potatoes     │    │
│  │  Member: Molo Farmers Coop  │    │
│  │  Since: 2024                │    │
│  │         ─────────────────   │    │
│  │  ID: SSM-2024-00847         │    │
│  │  [QR CODE]                  │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

## Project Structure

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
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── MainTabNavigator.tsx
│   │   └── types.ts
│   │
│   ├── services/
│   │   ├── supabase.ts      # Supabase client
│   │   ├── auth.ts          # Google Auth
│   │   ├── sync.ts          # Offline sync manager
│   │   └── weather.ts       # Weather API
│   │
│   ├── stores/
│   │   ├── authStore.ts     # Zustand auth state
│   │   ├── offlineStore.ts  # SQLite wrapper
│   │   └── settingsStore.ts # Language, preferences
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useFacilities.ts
│   │   ├── useAssets.ts
│   │   ├── useCourses.ts
│   │   ├── useCooperatives.ts
│   │   └── useOfflineSync.ts
│   │
│   ├── lib/
│   │   ├── db.ts            # SQLite setup
│   │   ├── api.ts           # API helpers
│   │   └── utils.ts
│   │
│   └── types/
│       ├── farmer.ts
│       ├── facility.ts
│       ├── asset.ts
│       ├── course.ts
│       └── cooperative.ts
│
├── assets/
│   ├── images/
│   └── fonts/
│
└── app.json
```

## Dependencies

```json
{
  "@supabase/supabase-js": "^2.x",
  "@react-native-google-signin/google-signin": "^12.x",
  "expo-sqlite": "~14.x",
  "zustand": "^4.x",
  "react-native-mmkv": "^2.x",
  "@tanstack/react-query": "^5.x",
  "react-native-maps": "^1.x",
  "@expo/vector-icons": "^14.x",
  "date-fns": "^3.x"
}
```

## Implementation Phases

| Phase | Focus | Screens | Duration |
|-------|-------|---------|----------|
| 1 | Foundation | Auth, Profile Setup, Supabase, SQLite | Week 1-2 |
| 2 | Core Navigation | Tab structure, Dashboard, Settings | Week 2-3 |
| 3 | Learning | Courses, Lessons, Offline cache | Week 3-4 |
| 4 | Facilities | Map, List, Detail, Booking | Week 4-5 |
| 5 | Assets & Cooperatives | Asset sharing, Coop management | Week 5-6 |
| 6 | Intelligence | Soil survey, Weather, AI Chat | Week 6-7 |
| 7 | Polish | Offline sync, Performance, Testing | Week 7-8 |

---

*Design approved: 2026-02-05*

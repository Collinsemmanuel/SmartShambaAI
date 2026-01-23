# ShambaSmart LMS Frontend Plan
## Comprehensive Implementation Guide

**Version:** 1.0
**Date:** January 2026
**Stack:** Next.js 14 + Tailwind CSS + Supabase
**Target:** Nakuru County Farmers (Mobile-First)

---

## Table of Contents
1. [User Analysis](#1-user-analysis)
2. [Tech Stack Decision](#2-tech-stack-decision)
3. [Architecture Overview](#3-architecture-overview)
4. [Page Structure](#4-page-structure)
5. [Component Library](#5-component-library)
6. [Data Flow & State Management](#6-data-flow--state-management)
7. [Design System](#7-design-system)
8. [Mobile-First Considerations](#8-mobile-first-considerations)
9. [Internationalization (i18n)](#9-internationalization-i18n)
10. [Performance Strategy](#10-performance-strategy)
11. [Implementation Phases](#11-implementation-phases)
12. [File Structure](#12-file-structure)

---

## 1. User Analysis

### Primary Persona: Nakuru Farmer (Kamau)
```
Age: 40-60
Device: Android phone (budget/mid-range)
Connection: 3G/4G (often unstable)
Tech literacy: Low (WhatsApp proficient)
Language: Swahili primary, some English
Goals:
  - Quick access to farming advice
  - Learn new techniques
  - Get certificates for courses
  - Find local institutions
Pain Points:
  - Slow internet
  - Small screen
  - Complex navigation
  - English-only content
```

### Secondary Persona: Youth Agro-preneur (Asha)
```
Age: 18-30
Device: Modern Android/iPhone
Connection: 4G/WiFi
Tech literacy: High
Language: English/Swahili
Goals:
  - Business skills training
  - Value addition knowledge
  - Certifications for credibility
  - Connect with institutions
```

### Design Implications
| Factor | Decision |
|--------|----------|
| Screen size | Mobile-first, 360px minimum width |
| Connection | Offline-capable, lazy loading, compressed images |
| Tech literacy | Simple navigation, large tap targets, visual cues |
| Language | Swahili/English toggle, simple vocabulary |
| Device | PWA for app-like experience, no heavy animations |

---

## 2. Tech Stack Decision

### Core Framework: Next.js 14 (App Router)
**Why:**
- Server-side rendering for SEO (farmers search Google)
- App Router for modern patterns
- Image optimization (critical for slow connections)
- API routes for edge functions
- Static generation for course pages

### Styling: Tailwind CSS + shadcn/ui
**Why:**
- Utility-first for rapid development
- shadcn/ui for accessible, customizable components
- Small bundle size
- Great mobile support

### State Management: Zustand + React Query
**Why:**
- Zustand: Lightweight (2KB), simple global state
- React Query: Server state, caching, background sync

### Auth: Supabase Auth
**Why:**
- Already using Supabase backend
- Built-in email/phone auth
- Session management handled

### Additional Libraries
| Library | Purpose |
|---------|---------|
| `next-intl` | Internationalization (EN/SW) |
| `react-markdown` | Render lesson content |
| `framer-motion` | Subtle animations (optional) |
| `next-pwa` | PWA capabilities |
| `zustand` | Global state (user, language) |
| `@tanstack/react-query` | Server state management |
| `react-hook-form` | Form handling |
| `zod` | Validation |
| `lucide-react` | Icons |

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js 14)                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │   App Router     │  │   Components     │                 │
│  │                  │  │                  │                 │
│  │  /              │  │  ui/            │  (shadcn)        │
│  │  /courses       │  │  layout/        │  Header, Nav     │
│  │  /courses/[slug]│  │  course/        │  Cards, Content  │
│  │  /lessons/[id]  │  │  forms/         │  Auth, Profile   │
│  │  /profile       │  │  common/        │  Loader, Error   │
│  │  /auth/*        │  │                  │                 │
│  └──────────────────┘  └──────────────────┘                 │
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │   Lib/Services   │  │   State          │                 │
│  │                  │  │                  │                 │
│  │  api/client     │  │  stores/         │  Zustand        │
│  │  hooks/         │  │    useAuth       │                 │
│  │  utils/         │  │    useSettings   │                 │
│  │  validators/    │  │                  │                 │
│  └──────────────────┘  └──────────────────┘                 │
│                                                              │
└──────────────────────────────────────────────────┬──────────┘
                                                   │
                                                   ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND API (Express.js)                   │
│                   Port 3001 /api/*                           │
├─────────────────────────────────────────────────────────────┤
│  /api/auth/*       Authentication                            │
│  /api/courses/*    Course CRUD + Recommendations             │
│  /api/lessons/*    Lesson content + Progress                 │
│  /api/users/*      Profile management                        │
└─────────────────────────────────────────────────────────────┘
                                                   │
                                                   ▼
┌─────────────────────────────────────────────────────────────┐
│                     SUPABASE (PostgreSQL)                    │
│                                                              │
│  users | courses | modules | lessons | enrollments           │
│  quizzes | quiz_questions | knowledge_base                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Page Structure

### Public Pages (No Auth Required)
```
/                           Home (Landing + Featured Courses)
/courses                    Course Catalog (Browse All)
/courses/[slug]             Course Detail (Preview)
/institutions               Nakuru Institutions Directory
/auth/login                 Login Page
/auth/register              Registration Page
/auth/forgot-password       Password Reset
/sw                         Language: Swahili version
```

### Protected Pages (Auth Required)
```
/dashboard                  User Dashboard (My Courses)
/courses/[slug]/learn       Course Learning View
/lessons/[id]               Lesson Content + Quiz
/profile                    Profile & Settings
/profile/edit               Edit Profile (crops, location)
/certificates               My Certificates
```

### Page-by-Page Specification

#### 1. Home Page (`/`)
**Purpose:** First impression, show value, drive enrollments

```
┌──────────────────────────────────────────┐
│ Header: Logo | Courses | Login | Lang    │
├──────────────────────────────────────────┤
│                                          │
│   ╔══════════════════════════════════╗   │
│   ║  Hero Section                    ║   │
│   ║  "Learn Smart Farming"           ║   │
│   ║  "Jifunze Kilimo Bora"           ║   │
│   ║                                  ║   │
│   ║  [Start Learning] [Browse]       ║   │
│   ╚══════════════════════════════════╝   │
│                                          │
│   ── Featured Bootcamp Courses ───────   │
│   ┌─────┐ ┌─────┐ ┌─────┐               │
│   │Maize│ │Dairy│ │Potato│              │
│   │ 🌽  │ │ 🐄  │ │ 🥔  │               │
│   └─────┘ └─────┘ └─────┘               │
│                                          │
│   ── Why ShambaSmart? ────────────────   │
│   ✅ Free courses                        │
│   ✅ Nakuru-specific content             │
│   ✅ Swahili support                     │
│   ✅ Get certificates                    │
│                                          │
│   ── Nakuru Institutions ─────────────   │
│   Links to Egerton, KALRO, etc.         │
│                                          │
│ Footer: About | Contact | Language      │
└──────────────────────────────────────────┘
```

**API Calls:**
- `GET /api/courses/featured` → Bootcamp courses
- Static content (no API)

---

#### 2. Course Catalog (`/courses`)
**Purpose:** Browse and filter all courses

```
┌──────────────────────────────────────────┐
│ Header                                   │
├──────────────────────────────────────────┤
│ ┌────────────────────────────────────┐   │
│ │ 🔍 Search courses...               │   │
│ └────────────────────────────────────┘   │
│                                          │
│ Filters: [All] [Crops] [Livestock] [Biz]│
│                                          │
│ ── Recommended for You ──────────────   │
│ (if logged in, based on profile)        │
│ ┌─────┐ ┌─────┐                         │
│ │Course│ │Course│                        │
│ └─────┘ └─────┘                         │
│                                          │
│ ── All Courses ──────────────────────   │
│ Grid of course cards                    │
│ ┌─────┐ ┌─────┐ ┌─────┐                │
│ ┌─────┐ ┌─────┐ ┌─────┐                │
│                                          │
│ [Load More] or infinite scroll          │
└──────────────────────────────────────────┘
```

**API Calls:**
- `GET /api/courses` → All courses
- `GET /api/courses/recommendations` (if authenticated)
- `GET /api/courses/category/:category` (on filter)

---

#### 3. Course Detail (`/courses/[slug]`)
**Purpose:** Course preview, convince to enroll

```
┌──────────────────────────────────────────┐
│ ← Back to Courses                        │
├──────────────────────────────────────────┤
│ ┌────────────────────────────────────┐   │
│ │  Course Thumbnail                  │   │
│ │  🌽                                │   │
│ └────────────────────────────────────┘   │
│                                          │
│ Nakuru Maize Masterclass                │
│ ⭐ Beginner | ⏱️ 6 hours | 📚 4 modules  │
│                                          │
│ ┌────────────────────────────────────┐   │
│ │ [Enroll Now - Free]                │   │
│ └────────────────────────────────────┘   │
│ OR (if enrolled): [Continue Learning]   │
│                                          │
│ ── What You'll Learn ────────────────   │
│ ✅ Select the right maize variety       │
│ ✅ Manage Fall Armyworm                 │
│ ✅ Calculate profits                    │
│                                          │
│ ── Course Content ───────────────────   │
│ ▼ Module 1: Getting Started (2 lessons) │
│   • Why Maize in Nakuru                 │
│   • Choosing Seeds                      │
│ ▼ Module 2: Planting (2 lessons)        │
│   • Land Preparation                    │
│   • Spacing Guide                       │
│                                          │
│ ── Continue Learning At ─────────────   │
│ 🏫 Egerton University                   │
│ 🏫 Nakuru ATC                           │
│                                          │
│ ── Next Course ──────────────────────   │
│ After this, try: IPM Course             │
└──────────────────────────────────────────┘
```

**API Calls:**
- `GET /api/courses/:slug` → Course with modules/lessons
- `GET /api/courses/:slug/next` → Next in learning path

---

#### 4. Lesson View (`/lessons/[id]`)
**Purpose:** Deliver lesson content, track progress

```
┌──────────────────────────────────────────┐
│ ← Maize Masterclass | Lesson 1 of 7     │
├──────────────────────────────────────────┤
│ Progress: ████████░░░░░░░░░ 43%         │
├──────────────────────────────────────────┤
│                                          │
│ ## Why Maize Thrives in Nakuru          │
│                                          │
│ Nakuru County sits at an altitude of    │
│ 1,500-2,500 meters...                   │
│                                          │
│ ### Nakuru's Maize Zones                │
│ ┌─────────────────────────────────────┐ │
│ │ Zone      │ Areas     │ Varieties  │ │
│ │ Highland  │ Molo      │ H614, H625 │ │
│ │ Mid       │ Nakuru    │ H513       │ │
│ └─────────────────────────────────────┘ │
│                                          │
│ ### Key Success Factors                  │
│ 1. Timing: Plant within 2 weeks...      │
│ 2. Variety: Match to your altitude      │
│                                          │
│ --- Sources ---                          │
│ • KALRO Maize Guide                      │
│ • Kenya Seed Company                     │
│                                          │
├──────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────┐ │
│ │ ← Previous     │ │    Next →       │ │
│ └─────────────────┘ └─────────────────┘ │
│                                          │
│ ┌────────────────────────────────────┐   │
│ │ ✅ Mark as Complete               │   │
│ └────────────────────────────────────┘   │
└──────────────────────────────────────────┘
```

**API Calls:**
- `GET /api/lessons/:id` → Lesson content
- `POST /api/lessons/:id/complete` → Mark complete
- `GET /api/lessons/:id/quiz` → Quiz questions (if has quiz)

---

#### 5. Quiz Component (within Lesson)
```
┌──────────────────────────────────────────┐
│ 📝 Quiz: Test Your Knowledge            │
│ Pass score: 70%                          │
├──────────────────────────────────────────┤
│                                          │
│ Question 1 of 4                          │
│                                          │
│ What is the recommended planting time   │
│ for maize during long rains in Nakuru?  │
│                                          │
│ ○ January 1-15                          │
│ ● March 1-15                            │ ← selected
│ ○ June 1-15                             │
│ ○ September 1-15                        │
│                                          │
│ [Next Question →]                        │
│                                          │
├──────────────────────────────────────────┤
│ Progress: ■ □ □ □                       │
└──────────────────────────────────────────┘
```

**After Submit:**
```
┌──────────────────────────────────────────┐
│ 🎉 Quiz Complete!                        │
├──────────────────────────────────────────┤
│                                          │
│ Your Score: 75%                          │
│ Passing Score: 70%                       │
│                                          │
│ ✅ PASSED!                               │
│                                          │
│ Review Answers:                          │
│ 1. ✅ Correct                            │
│ 2. ❌ Wrong (Answer: H614D)             │
│ 3. ✅ Correct                            │
│ 4. ✅ Correct                            │
│                                          │
│ [Continue to Next Lesson →]             │
└──────────────────────────────────────────┘
```

---

#### 6. User Dashboard (`/dashboard`)
```
┌──────────────────────────────────────────┐
│ Header                                   │
├──────────────────────────────────────────┤
│ Welcome back, Kamau! 👋                  │
│                                          │
│ ── Continue Learning ────────────────   │
│ ┌────────────────────────────────────┐   │
│ │ 🌽 Maize Masterclass               │   │
│ │ ████████░░░░░░ 43%                 │   │
│ │ [Continue →]                       │   │
│ └────────────────────────────────────┘   │
│                                          │
│ ── Recommended for You ──────────────   │
│ Based on: Maize, Molo, 3 years exp      │
│ ┌─────┐ ┌─────┐                         │
│ │IPM  │ │Dairy│                         │
│ └─────┘ └─────┘                         │
│                                          │
│ ── My Certificates ──────────────────   │
│ 🏆 Maize Masterclass - Pending          │
│                                          │
│ ── Quick Links ──────────────────────   │
│ [Edit Profile] [All Courses]            │
└──────────────────────────────────────────┘
```

---

#### 7. Profile Page (`/profile`)
```
┌──────────────────────────────────────────┐
│ My Profile                    [Edit]     │
├──────────────────────────────────────────┤
│                                          │
│ 👤 Kamau Mwangi                         │
│ 📍 Molo, Nakuru County                  │
│ 📱 +254 713 370 661                     │
│                                          │
│ ── Farming Details ──────────────────   │
│ 🌾 Primary Crops: Maize, Potatoes       │
│ 📐 Farm Size: 2 acres                   │
│ ⏱️ Experience: 5 years                  │
│                                          │
│ ── Settings ─────────────────────────   │
│ 🌐 Language: [English ▼]                │
│ 🔔 Notifications: [On]                  │
│                                          │
│ [Logout]                                 │
└──────────────────────────────────────────┘
```

---

## 5. Component Library

### UI Components (shadcn/ui based)
```typescript
// Core UI (from shadcn)
Button        // Primary, secondary, ghost
Card          // Course cards, info cards
Input         // Text, phone, search
Select        // Dropdowns
Checkbox      // Quiz options
RadioGroup    // Quiz single choice
Progress      // Course progress bar
Badge         // Level, status tags
Avatar        // User profile
Tabs          // Course content tabs
Accordion     // Module expandable list
Dialog        // Confirmation modals
Toast         // Notifications
Skeleton      // Loading states
```

### Custom Components
```typescript
// Layout
<Header />              // Logo, nav, auth, language
<MobileNav />           // Bottom navigation
<Footer />              // Links, language

// Course
<CourseCard />          // Thumbnail, title, level, enroll
<FeaturedCourseCard />  // Larger, highlighted
<ModuleAccordion />     // Expandable module list
<LessonItem />          // Lesson row with status
<ProgressBar />         // Visual progress
<CourseFilters />       // Category filter tabs

// Lesson
<LessonContent />       // Markdown renderer
<LessonNavigation />    // Prev/next buttons
<QuizQuestion />        // Single question UI
<QuizResults />         // Score display
<SourcesCitation />     // External links

// User
<ProfileCard />         // User info display
<FarmingProfile />      // Crops, location, exp
<CertificateCard />     // Certificate display
<RecommendationCard />  // Why recommended

// Common
<LanguageToggle />      // EN/SW switch
<LoadingSpinner />      // Loading state
<ErrorMessage />        // Error display
<EmptyState />          // No data display
<SearchInput />         // Search with icon
```

---

## 6. Data Flow & State Management

### Server State (React Query)
```typescript
// API hooks
useQuery(['courses'], fetchCourses)
useQuery(['courses', slug], fetchCourseBySlug)
useQuery(['courses', 'featured'], fetchFeaturedCourses)
useQuery(['courses', 'recommendations'], fetchRecommendations)
useQuery(['lessons', id], fetchLesson)
useQuery(['user', 'profile'], fetchProfile)

// Mutations
useMutation(enrollInCourse)
useMutation(completeLesson)
useMutation(submitQuiz)
useMutation(updateProfile)
```

### Client State (Zustand)
```typescript
// stores/useAuthStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

// stores/useSettingsStore.ts
interface SettingsState {
  language: 'en' | 'sw';
  setLanguage: (lang: 'en' | 'sw') => void;
}

// stores/useCourseStore.ts
interface CourseState {
  currentCourse: Course | null;
  currentLesson: Lesson | null;
  progress: Record<string, number>; // lessonId -> completed
}
```

---

## 7. Design System

### Colors
```css
/* Primary - Green (Agriculture) */
--primary-50: #f0fdf4;
--primary-500: #22c55e;
--primary-600: #16a34a;
--primary-700: #15803d;

/* Secondary - Earth Brown */
--secondary-500: #a16207;
--secondary-600: #854d0e;

/* Accent - Sky Blue (Water) */
--accent-500: #0ea5e9;

/* Neutral */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-500: #6b7280;
--gray-900: #111827;

/* Status */
--success: #22c55e;
--warning: #eab308;
--error: #ef4444;
```

### Typography
```css
/* Mobile-first, readable */
--font-family: 'Inter', system-ui, sans-serif;

/* Sizes (rem) */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px - body */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */

/* Line heights */
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.75;
```

### Spacing
```css
/* 4px base unit */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
```

### Tap Targets (Accessibility)
```css
/* Minimum 44x44px for touch */
.btn, .link, .card {
  min-height: 44px;
  min-width: 44px;
}
```

---

## 8. Mobile-First Considerations

### Breakpoints
```css
/* Mobile first - no prefix */
/* sm: 640px - Large phones */
/* md: 768px - Tablets */
/* lg: 1024px - Laptops */
/* xl: 1280px - Desktops */
```

### Mobile Navigation
```
┌──────────────────────────────────────────┐
│ Page Content                             │
│                                          │
│                                          │
├──────────────────────────────────────────┤
│  🏠    📚    👤    ⚙️                    │
│ Home  Courses  Profile  Settings         │
└──────────────────────────────────────────┘
```

### Offline Considerations
- Service worker for static assets
- Cache course content after view
- Show offline indicator
- Queue actions for sync

### Performance Budget
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Total bundle size: < 150KB (gzipped)
- Image sizes: < 50KB each (compressed)

---

## 9. Internationalization (i18n)

### Language Structure
```
/messages
  /en.json    # English
  /sw.json    # Swahili
```

### Sample Translations
```json
// en.json
{
  "home": {
    "title": "Learn Smart Farming",
    "subtitle": "Free courses for Nakuru farmers",
    "cta": "Start Learning"
  },
  "courses": {
    "enroll": "Enroll Now",
    "continue": "Continue Learning",
    "complete": "Mark Complete",
    "beginner": "Beginner",
    "intermediate": "Intermediate"
  }
}

// sw.json
{
  "home": {
    "title": "Jifunze Kilimo Bora",
    "subtitle": "Kozi za bure kwa wakulima wa Nakuru",
    "cta": "Anza Kujifunza"
  },
  "courses": {
    "enroll": "Jiandikishe Sasa",
    "continue": "Endelea Kujifunza",
    "complete": "Maliza",
    "beginner": "Mwanzo",
    "intermediate": "Wastani"
  }
}
```

### Implementation
```typescript
// Using next-intl
import { useTranslations } from 'next-intl';

function CourseCard() {
  const t = useTranslations('courses');
  return (
    <button>{t('enroll')}</button>
  );
}
```

---

## 10. Performance Strategy

### Image Optimization
```typescript
// Next.js Image component
<Image
  src={course.thumbnail}
  alt={course.title}
  width={400}
  height={225}
  placeholder="blur"
  loading="lazy"
/>
```

### Code Splitting
```typescript
// Dynamic imports for heavy components
const QuizComponent = dynamic(() => import('./Quiz'), {
  loading: () => <Skeleton />,
  ssr: false
});
```

### Caching Strategy
```typescript
// React Query defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 30 * 60 * 1000, // 30 minutes
    },
  },
});
```

### Bundle Analysis
- Run `npm run build && npm run analyze`
- Target < 150KB first load JS

---

## 11. Implementation Phases

### Phase 1: Foundation (Week 1)
```
Day 1-2: Project Setup
├── Initialize Next.js 14 with App Router
├── Configure Tailwind CSS + shadcn/ui
├── Set up folder structure
├── Configure ESLint, Prettier
├── Set up environment variables
└── Connect to Supabase

Day 3-4: Core Layout
├── Create Header component
├── Create Footer component
├── Create Mobile Navigation
├── Set up routing structure
├── Implement Language toggle
└── Create Loading/Error components

Day 5-7: Authentication
├── Login page + form
├── Register page + form
├── Forgot password page
├── Auth context/store
├── Protected route wrapper
└── Session management
```

### Phase 2: Course Discovery (Week 2)
```
Day 1-2: Home Page
├── Hero section
├── Featured courses section
├── Benefits section
├── Institutions section
└── Footer integration

Day 3-4: Course Catalog
├── Course card component
├── Course grid layout
├── Category filters
├── Search functionality
├── Load more / pagination
└── Empty state

Day 5-7: Course Detail
├── Course header (title, meta)
├── Module accordion
├── Lesson list
├── Enroll button logic
├── Next course suggestion
└── Institution links
```

### Phase 3: Learning Experience (Week 3)
```
Day 1-3: Lesson Viewer
├── Markdown content renderer
├── Lesson navigation (prev/next)
├── Progress indicator
├── Mark complete functionality
├── Sources citation
└── Mobile optimization

Day 4-5: Quiz System
├── Quiz question component
├── Answer selection
├── Submit and score
├── Results display
├── Retry functionality
└── Pass/fail feedback

Day 6-7: Progress Tracking
├── Dashboard page
├── Continue learning section
├── Course progress cards
├── Recommendations display
└── Certificate placeholder
```

### Phase 4: User Features (Week 4)
```
Day 1-2: Profile Management
├── Profile view page
├── Edit profile form
├── Farming details (crops, location)
├── Language preference
├── Notification settings
└── Logout functionality

Day 3-4: Polish & Testing
├── Loading states everywhere
├── Error handling
├── Empty states
├── Responsive testing
├── Cross-browser testing
└── Accessibility audit

Day 5-7: PWA & Deployment
├── Configure next-pwa
├── Create manifest
├── Add icons
├── Set up Vercel/Railway
├── Configure domain
└── Final testing
```

---

## 12. File Structure

```
shambasmart-web/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── forgot-password/
│   │       └── page.tsx
│   ├── (main)/
│   │   ├── page.tsx                 # Home
│   │   ├── courses/
│   │   │   ├── page.tsx             # Catalog
│   │   │   └── [slug]/
│   │   │       ├── page.tsx         # Course detail
│   │   │       └── learn/
│   │   │           └── page.tsx     # Learning view
│   │   ├── lessons/
│   │   │   └── [id]/
│   │   │       └── page.tsx         # Lesson viewer
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── profile/
│   │   │   ├── page.tsx
│   │   │   └── edit/
│   │   │       └── page.tsx
│   │   └── institutions/
│   │       └── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── providers.tsx
├── components/
│   ├── ui/                          # shadcn components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── ...
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   ├── mobile-nav.tsx
│   │   └── page-container.tsx
│   ├── course/
│   │   ├── course-card.tsx
│   │   ├── featured-card.tsx
│   │   ├── course-filters.tsx
│   │   ├── module-accordion.tsx
│   │   └── lesson-item.tsx
│   ├── lesson/
│   │   ├── lesson-content.tsx
│   │   ├── lesson-navigation.tsx
│   │   ├── quiz-question.tsx
│   │   └── quiz-results.tsx
│   ├── user/
│   │   ├── profile-card.tsx
│   │   ├── farming-profile.tsx
│   │   └── recommendation-card.tsx
│   └── common/
│       ├── language-toggle.tsx
│       ├── loading-spinner.tsx
│       ├── error-message.tsx
│       └── empty-state.tsx
├── lib/
│   ├── api/
│   │   ├── client.ts                # Axios/fetch setup
│   │   ├── courses.ts
│   │   ├── lessons.ts
│   │   ├── auth.ts
│   │   └── users.ts
│   ├── hooks/
│   │   ├── use-courses.ts
│   │   ├── use-lesson.ts
│   │   └── use-auth.ts
│   ├── stores/
│   │   ├── auth-store.ts
│   │   └── settings-store.ts
│   ├── utils/
│   │   ├── format.ts
│   │   └── validation.ts
│   └── config.ts
├── messages/
│   ├── en.json
│   └── sw.json
├── public/
│   ├── images/
│   │   ├── logo.svg
│   │   └── courses/
│   ├── icons/
│   └── manifest.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## API Endpoints Summary

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/auth/register` | POST | No | Register user |
| `/api/auth/login` | POST | No | Login user |
| `/api/auth/logout` | POST | Yes | Logout user |
| `/api/courses` | GET | No | List all courses |
| `/api/courses/featured` | GET | No | Featured courses |
| `/api/courses/recommendations` | GET | Yes | Personalized recs |
| `/api/courses/category/:cat` | GET | No | Filter by category |
| `/api/courses/:slug` | GET | No | Course detail |
| `/api/courses/:slug/enroll` | POST | Yes | Enroll in course |
| `/api/courses/:slug/next` | GET | Yes | Next in path |
| `/api/lessons/:id` | GET | Yes | Lesson content |
| `/api/lessons/:id/complete` | POST | Yes | Mark complete |
| `/api/lessons/:id/quiz` | GET | Yes | Quiz questions |
| `/api/lessons/:id/quiz/submit` | POST | Yes | Submit quiz |
| `/api/users/me` | GET | Yes | Get profile |
| `/api/users/me` | PATCH | Yes | Update profile |
| `/api/users/me/progress` | GET | Yes | Course progress |

---

## Testing with Playwright MCP

Once frontend is built, we'll use Playwright MCP to:

1. **Visual Testing**
   - Screenshot all pages
   - Compare mobile vs desktop
   - Check responsive breakpoints

2. **Console Log Monitoring**
   - Catch JavaScript errors
   - Monitor API failures
   - Track performance warnings

3. **User Flow Testing**
   - Register → Login → Enroll → Complete lesson
   - Quiz completion flow
   - Profile update flow

4. **Accessibility Testing**
   - Check color contrast
   - Verify tap targets
   - Test keyboard navigation

---

## Ready to Build?

This plan provides a comprehensive blueprint for the ShambaSmart LMS frontend.

**Start command:**
```bash
npx create-next-app@latest shambasmart-web --typescript --tailwind --app --src-dir=false
```

**Next steps:**
1. Initialize project
2. Install dependencies
3. Set up shadcn/ui
4. Create folder structure
5. Start Phase 1: Foundation

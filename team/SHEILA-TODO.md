# SHEILA - Frontend & UI/UX Lead

## Role: Frontend Developer & User Experience Designer

**Mission:** Create an intuitive, accessible, and beautiful web interface for the ShamabSmart LMS that serves Nakuru farmers with varying levels of tech literacy.

---

## Priority Legend
- **P0** - CRITICAL - Must complete this week
- **P1** - HIGH - Complete within 2 weeks
- **P2** - MEDIUM - Complete within 1 month
- **P3** - LOW - Nice to have

---

## TECH STACK

| Component | Technology | Status |
|-----------|------------|--------|
| Framework | Next.js 14+ (App Router) | To Setup |
| Styling | Tailwind CSS + shadcn/ui | To Setup |
| State | Zustand / React Query | To Setup |
| Forms | React Hook Form + Zod | To Setup |
| Auth | Supabase Auth UI | To Setup |
| Deployment | Vercel | To Setup |
| Design System | Custom (Farmer-friendly) | To Create |

---

## DEVELOPMENT METHODOLOGY: BMAD

We're using the **BMAD Method** (Breakthrough Method for Agile AI-Driven Development) for this project.

### BMAD Setup

```bash
# Install BMAD (requires Node.js v20+)
npx bmad-method@alpha install

# Initialize in project directory
*workflow-init
```

### BMAD Workflow Tracks

| Track | Use When |
|-------|----------|
| Quick Flow | Bug fixes, small UI tweaks |
| BMad Method | New features, pages |
| Enterprise | Major redesigns |

### Working with Claude using BMAD

For each feature, we'll use this flow:
1. **Analyst Agent** → Define user requirements
2. **UX Agent** → Design user flows
3. **Developer Agent** → Implement
4. **Tester Agent** → Validate

---

## PHASE 1: PROJECT SETUP (Week 1)

### Initialize Project

- [ ] **P0** | Create Next.js project
  ```bash
  npx create-next-app@latest shambasmart-web --typescript --tailwind --eslint --app --src-dir
  cd shambasmart-web
  ```

- [ ] **P0** | Install dependencies
  ```bash
  npm install @supabase/supabase-js @supabase/auth-ui-react @supabase/auth-ui-shared
  npm install zustand @tanstack/react-query
  npm install react-hook-form zod @hookform/resolvers
  npm install lucide-react
  npx shadcn@latest init
  ```

- [ ] **P0** | Set up project structure
  ```
  src/
  ├── app/
  │   ├── (auth)/
  │   │   ├── login/
  │   │   ├── register/
  │   │   └── forgot-password/
  │   ├── (dashboard)/
  │   │   ├── layout.tsx
  │   │   ├── page.tsx (Dashboard)
  │   │   ├── courses/
  │   │   ├── my-learning/
  │   │   ├── conversations/
  │   │   └── profile/
  │   └── (marketing)/
  │       ├── page.tsx (Landing)
  │       └── about/
  ├── components/
  │   ├── ui/ (shadcn components)
  │   ├── layout/
  │   ├── courses/
  │   └── common/
  ├── lib/
  │   ├── supabase/
  │   ├── api/
  │   └── utils/
  ├── hooks/
  ├── stores/
  └── types/
  ```

- [ ] **P0** | Configure Supabase client
  ```typescript
  // src/lib/supabase/client.ts
  import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
  export const supabase = createClientComponentClient()
  ```

- [ ] **P0** | Set up environment variables
  ```env
  NEXT_PUBLIC_SUPABASE_URL=https://wuiwnxleszqqpgpakhsi.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
  NEXT_PUBLIC_API_URL=http://localhost:3001/api
  ```

### Design System Setup

- [ ] **P0** | Install shadcn/ui components
  ```bash
  npx shadcn@latest add button card input label
  npx shadcn@latest add avatar badge progress
  npx shadcn@latest add tabs dialog sheet
  npx shadcn@latest add form select textarea
  ```

- [ ] **P0** | Create color palette (farmer-friendly)
  ```css
  /* tailwind.config.js */
  colors: {
    primary: {
      DEFAULT: '#2D5016',  /* Deep green - growth */
      light: '#4A7C23',
      dark: '#1A3009',
    },
    secondary: {
      DEFAULT: '#8B4513',  /* Earth brown - soil */
      light: '#A0522D',
    },
    accent: {
      DEFAULT: '#F4A460',  /* Sandy - harvest */
    },
    success: '#22C55E',
    warning: '#EAB308',
    error: '#EF4444',
  }
  ```

- [ ] **P1** | Create typography scale
  - Headlines: Bold, clear
  - Body: Readable, 16px minimum
  - Support for Swahili characters

---

## PHASE 2: CORE PAGES (Week 2-3)

### Authentication Pages

- [ ] **P0** | Login page (`/login`)
  - Email/password form
  - "Continue with phone" option (future)
  - Link to Telegram bot
  - Forgot password link
  - Register link

- [ ] **P0** | Register page (`/register`)
  - Name, email, password
  - Phone number (optional)
  - Ward selection dropdown
  - Language preference
  - Terms acceptance

- [ ] **P0** | Forgot password page
  - Email input
  - Reset email sent confirmation

- [ ] **P1** | Link Telegram account page
  - Generate linking code
  - Instructions to send to bot
  - Confirmation on success

### Dashboard

- [ ] **P0** | Main dashboard (`/dashboard`)
  - Welcome message with user name
  - Continue learning section (current course)
  - Quick stats (courses, progress, conversations)
  - Recent conversations snippet
  - Weather alert card (if enabled)
  - Recommended courses

### Course Pages

- [ ] **P0** | Course catalog (`/courses`)
  - Grid/List of courses
  - Filter by: Level, Topic, Crop
  - Search courses
  - Course cards with: Image, title, level, duration, rating

- [ ] **P0** | Course detail (`/courses/[slug]`)
  - Hero section with course info
  - Curriculum (modules/lessons accordion)
  - Enroll button (or Continue if enrolled)
  - Reviews/ratings
  - Related courses

- [ ] **P0** | Course player (`/courses/[slug]/learn`)
  - Sidebar with curriculum (collapsible)
  - Main content area
  - Progress indicator
  - Previous/Next navigation
  - Mark complete button
  - Quiz inline

- [ ] **P1** | Quiz component
  - Question display
  - Multiple choice options
  - Submit and feedback
  - Score display
  - Retry option

### My Learning

- [ ] **P0** | My courses page (`/my-learning`)
  - Enrolled courses list
  - Progress bars for each
  - Continue button
  - Completed courses tab
  - Certificates tab

- [ ] **P1** | Certificate view/download
  - Certificate preview
  - Download PDF button
  - Share to social

### Conversation History

- [ ] **P1** | Conversations list (`/conversations`)
  - List of past conversations with bot
  - Date, topic, snippet
  - Click to view full conversation

- [ ] **P1** | Conversation detail (`/conversations/[id]`)
  - Full chat history
  - User and bot messages styled differently
  - Sources cited (knowledge used)

### Profile

- [ ] **P1** | Profile page (`/profile`)
  - Edit personal info
  - Change password
  - Notification preferences
  - Language preference
  - Linked Telegram account

---

## PHASE 3: UI COMPONENTS (Week 2-3)

### Common Components

- [ ] **P0** | Navigation
  - Header with logo, user menu
  - Mobile hamburger menu
  - Sidebar for dashboard (desktop)
  - Bottom nav for mobile

- [ ] **P0** | Course Card
  - Thumbnail image
  - Title, description
  - Level badge
  - Duration
  - Progress bar (if enrolled)
  - Rating stars

- [ ] **P0** | Progress Ring/Bar
  - Circular progress for overall
  - Linear progress for lessons

- [ ] **P0** | Loading states
  - Skeletons for cards
  - Spinners for actions
  - Page loading indicator

- [ ] **P1** | Empty states
  - No courses enrolled
  - No conversations yet
  - No search results

- [ ] **P1** | Error states
  - Network error
  - Not found
  - Permission denied

### Lesson Components

- [ ] **P0** | Text lesson viewer
  - Rich text display
  - Images inline
  - Code blocks (if needed)

- [ ] **P1** | Video player
  - Embedded YouTube/Vimeo
  - Progress tracking
  - Playback speed control

- [ ] **P1** | Audio player
  - For audio lessons
  - Progress bar
  - Speed control

---

## PHASE 4: MOBILE RESPONSIVENESS (Week 3)

### Mobile-First Design

- [ ] **P0** | Test all pages on mobile
  - iPhone SE (smallest)
  - iPhone 14
  - Android common sizes

- [ ] **P0** | Mobile navigation
  - Bottom navigation bar
  - Slide-out menu
  - Touch-friendly tap targets (44px min)

- [ ] **P0** | Mobile course player
  - Full-width content
  - Collapsible curriculum
  - Fixed progress bar

- [ ] **P1** | PWA setup
  - manifest.json
  - Service worker
  - Offline support for enrolled courses

---

## PHASE 5: ACCESSIBILITY (Week 4)

### WCAG AA Compliance

- [ ] **P0** | Keyboard navigation
  - Tab through all interactive elements
  - Focus indicators visible
  - Skip to content link

- [ ] **P0** | Screen reader support
  - Semantic HTML
  - ARIA labels where needed
  - Alt text for images

- [ ] **P0** | Color contrast
  - 4.5:1 for normal text
  - 3:1 for large text
  - Don't rely on color alone

- [ ] **P1** | Font sizing
  - Minimum 16px body text
  - Scalable with browser zoom
  - Readable on bright sunlight (farmers!)

### Low-Bandwidth Considerations

- [ ] **P1** | Image optimization
  - WebP format
  - Lazy loading
  - Responsive images

- [ ] **P1** | Minimal JavaScript
  - Server components where possible
  - Code splitting
  - Bundle size monitoring

---

## DESIGN SPECIFICATIONS

### User Personas

**Primary: Nakuru Farmer (Age 35-55)**
- May have basic smartphone literacy
- Prefers visual instructions
- Needs large, clear buttons
- May use mobile data (bandwidth conscious)
- Speaks Swahili or Kikuyu primarily

**Secondary: Young Farmer (Age 18-35)**
- Tech-savvy
- Wants quick information
- Uses smartphone fluently
- Active on social media

### UX Principles

1. **Simplicity First** - No feature bloat
2. **Visual Learning** - Icons, images, videos
3. **Offline Capable** - Works with poor connectivity
4. **Multilingual Ready** - Easy to add Swahili
5. **Progress Visible** - Always show how far they've come
6. **Encouraging** - Celebrate completions

### Key User Flows

**Flow 1: New User → First Course**
```
Landing → Register → Dashboard → Browse Courses → View Course → Enroll → Start Lesson
```

**Flow 2: Returning User → Continue Learning**
```
Login → Dashboard → Continue Button → Course Player → Complete Lesson → Next
```

**Flow 3: View Bot Conversations**
```
Dashboard → Conversations → Select Conversation → View History
```

---

## FIGMA/DESIGN LINKS

(Add links as designs are created)

- [ ] Landing page design
- [ ] Dashboard design
- [ ] Course catalog design
- [ ] Course player design
- [ ] Mobile designs

---

## API INTEGRATION

Work with Lawrence on these endpoints:

| Endpoint | Component |
|----------|-----------|
| `GET /api/courses` | CourseCatalog |
| `GET /api/courses/:slug` | CourseDetail |
| `POST /api/courses/:slug/enroll` | EnrollButton |
| `GET /api/courses/:slug/content` | CoursePlayer |
| `POST /api/lessons/:id/complete` | LessonComplete |
| `GET /api/users/me` | Dashboard, Profile |
| `GET /api/conversations` | ConversationsList |

---

## WEEKLY SYNC WITH CLAUDE

When working on UI, ask:

```
@Claude - Frontend help needed:

Component: [e.g., CourseCard]
Requirements: [What it should do]
Issue: [What's not working]
Code: [Current code]
```

I can help with:
- Component design patterns
- Accessibility improvements
- State management
- API integration
- CSS/Tailwind styling
- Next.js best practices

---

## SUCCESS METRICS

By end of Month 1:
- [ ] Authentication fully working
- [ ] Course catalog and detail pages
- [ ] Basic course player (text lessons)
- [ ] Dashboard with key metrics
- [ ] Mobile responsive on all pages
- [ ] Deployed to Vercel

---

## GIT WORKFLOW

```
main (production)
  └── develop (staging)
        ├── feature/auth-pages
        ├── feature/course-catalog
        ├── feature/course-player
        └── feature/dashboard
```

### Branch Naming
- `feature/page-name` - New pages
- `feature/component-name` - New components
- `fix/issue-description` - Bug fixes
- `style/area` - Styling updates

### Commit Messages
```
feat(courses): add course catalog page
fix(auth): resolve login redirect issue
style(dashboard): improve mobile spacing
```

---

## RESOURCES

### Design Inspiration
- [Udemy](https://www.udemy.com) - Course UI
- [Coursera](https://www.coursera.org) - Learning progress
- [FarmHack](https://farmhack.org) - Farmer-friendly design

### UI Libraries
- [shadcn/ui](https://ui.shadcn.com) - Component library
- [Lucide Icons](https://lucide.dev) - Icon set
- [Tailwind](https://tailwindcss.com) - Styling

### Next.js Docs
- [App Router](https://nextjs.org/docs/app)
- [Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Authentication](https://nextjs.org/docs/app/building-your-application/authentication)

### BMAD Method
- [BMAD GitHub](https://github.com/bmad-code-org/BMAD-METHOD)
- [BMAD Guide](https://medium.com/@visrow/what-is-bmad-method-a-simple-guide-to-the-future-of-ai-driven-development-412274f91419)

---

**Questions? Reach out anytime!**

*Last Updated: January 2026*

# ShamabSmart Team Structure

## Team Members & Roles

| Name | Role | Primary Responsibilities | Task File |
|------|------|-------------------------|-----------|
| **Peggy** | Strategist & Data Lead | Field data collection, partnerships, ITK gathering | [PEGGY-TODO.md](./PEGGY-TODO.md) |
| **Lawrence** | Backend & DevOps | API development, database, infrastructure | [LAWRENCE-TODO.md](./LAWRENCE-TODO.md) |
| **Sheila** | Frontend & UI/UX | Web app UI, user experience, accessibility | [SHEILA-TODO.md](./SHEILA-TODO.md) |
| **Collins** | Project Lead & AI | Architecture, bot integration, AI/ML | Project coordination |

---

## Project Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           SHAMBASMART SYSTEM v2.0                             │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│   ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│   │   TELEGRAM BOT   │  │  WHATSAPP BOT    │  │    LMS WEB APP   │          │
│   │   (n8n workflow) │  │ (n8n + Twilio)   │  │    (Next.js)     │          │
│   │                  │  │                  │  │                  │          │
│   │  • Chat with AI  │  │  • Chat with AI  │  │  • Course browse │          │
│   │  • /start,/help  │  │  • start, help   │  │  • Enroll/Learn  │          │
│   │  • /enroll       │  │  • enroll        │  │  • View progress │          │
│   │  • Weather alerts│  │  • Weather alerts│  │  • Conversations │          │
│   └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘          │
│            │                     │                     │                     │
│            └─────────────────────┴─────────────────────┘                     │
│                                  │                                           │
│                       ┌──────────▼──────────┐                                │
│                       │    SUPABASE         │                                │
│                       │   (PostgreSQL)      │                                │
│                       │                     │                                │
│                       │  • Users (multi-ch) │                                │
│                       │  • Conversations    │                                │
│                       │  • Courses/LMS      │                                │
│                       │  • Message Templates│                                │
│                       └──────────┬──────────┘                                │
│                                  │                                           │
│          ┌───────────────────────┼───────────────────┐                       │
│          │                       │                   │                       │
│          ▼                       ▼                   ▼                       │
│    ┌─────────┐            ┌──────────┐        ┌──────────────┐              │
│    │ COHERE  │            │ PINECONE │        │    GROQ      │              │
│    │Embeddings│           │ Vectors  │        │ LLM (Llama)  │              │
│    │ 1024dim │            │ 1024dim  │        │   3.1 70B    │              │
│    └─────────┘            └──────────┘        └──────────────┘              │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Supported Channels

| Channel | Workflow | Identifier | Commands |
|---------|----------|------------|----------|
| Telegram | `telegram-message-handler.json` | `telegram_id` | /start, /help, /enroll, /courses |
| WhatsApp (Twilio) | `whatsapp-message-handler.json` | `whatsapp_number` | start, help, enroll, courses |
| Web App | LMS Frontend | `user_id` (Supabase Auth) | N/A |

---

## Data Flow

### 1. Telegram Bot Flow
```
User Message → n8n Webhook → Extract Data → Get User Profile (Supabase)
    → Generate Embedding (Cohere) → Search Knowledge (Pinecone)
    → Generate Response (Groq) → Send Reply (Telegram) → Log (Supabase)
```

### 2. WhatsApp Bot Flow (Twilio)
```
User Message → Twilio → n8n Webhook → Extract Data → Find/Create User (Supabase)
    → Generate Embedding (Cohere) → Search Knowledge (Pinecone)
    → Generate Response (Groq) → Send Reply (Twilio API) → Log (Supabase)
```

### 3. LMS Web Flow
```
User Login → Supabase Auth → Dashboard (API) → Browse Courses (API)
    → Enroll → View Lessons → Complete → Update Progress → Certificate
```

### 4. Knowledge Flow (Peggy's data)
```
Collect ITK/Docs → Format JSON → Run Vectorization → Upload to Pinecone
    → Available for Bot RAG queries (Telegram + WhatsApp)
```

---

## Sprint Schedule

### Week 1: Foundation
| Member | Focus |
|--------|-------|
| Peggy | Map organizations, start contacts |
| Lawrence | Set up Supabase, run schema, basic API |
| Sheila | Project setup, design system |
| Collins | Bot refinement, coordinate |

### Week 2: Core Features
| Member | Focus |
|--------|-------|
| Peggy | Extension officers, document collection |
| Lawrence | Auth APIs, course APIs |
| Sheila | Auth pages, dashboard |
| Collins | Bot-LMS integration |

### Week 3: Integration
| Member | Focus |
|--------|-------|
| Peggy | ITK interviews, data entry |
| Lawrence | Enrollment APIs, progress tracking |
| Sheila | Course catalog, course player |
| Collins | Testing, bug fixes |

### Week 4: Polish & Launch
| Member | Focus |
|--------|-------|
| Peggy | Partnership pitches |
| Lawrence | Deployment, CI/CD |
| Sheila | Mobile testing, accessibility |
| Collins | Final testing, launch prep |

---

## Communication

### Daily Standups
- **Time:** 9:00 AM EAT
- **Format:** Quick async update in team chat
- **Template:**
  - Yesterday: [What I completed]
  - Today: [What I'm working on]
  - Blockers: [Any issues]

### Weekly Sync
- **Day:** Friday
- **Duration:** 30 minutes
- **Agenda:**
  - Progress review
  - Blockers discussion
  - Next week planning

### Tools
- **Chat:** WhatsApp/Telegram group
- **Code:** GitHub
- **Docs:** This repo + Google Drive
- **Tasks:** Individual TODO.md files

---

## Working with Claude

Each team member can work directly with Claude:

### Peggy
```
@Claude - Add data to ShamabSmart:
[Organization/Contact/ITK details]
```

### Lawrence
```
@Claude - Backend help:
[API design, database query, debugging]
```

### Sheila
```
@Claude - Frontend help:
[Component design, styling, React patterns]
```

### Tips
1. Be specific about what you need
2. Include relevant code/data
3. Mention error messages
4. Ask follow-up questions

---

## Key Resources

### Repositories
- **Main:** [SmartShambaAI](https://github.com/Collinsemmanuel/SmartShambaAI)
- **API:** (To be created by Lawrence)
- **Web:** (To be created by Sheila)

### Services
| Service | URL | Owner |
|---------|-----|-------|
| n8n | https://n8n.srv952367.hstgr.cloud | Collins |
| Supabase | https://wuiwnxleszqqpgpakhsi.supabase.co | Collins |
| Pinecone | shamba-pay-1024 index | Collins |
| Twilio | console.twilio.com (WhatsApp) | Collins |
| Vercel | (TBD) | Sheila |

### Documentation
- [Database Schema](../database/schema.sql)
- [n8n Credentials Setup](../docs/N8N-CREDENTIALS-SETUP.md)
- [PRD](../prd.md)
- [Master Plan](../MASTER-PLAN.md)

---

## Development Methodology

We're using **BMAD Method** (Breakthrough Method for Agile AI-Driven Development):

1. **Agent-as-Code** - AI agents for each role
2. **Scale-Adaptive** - Adjust complexity as needed
3. **Documentation First** - Specs before code
4. **Iterative** - Build → Test → Improve

### Install BMAD
```bash
npx bmad-method@alpha install
*workflow-init
```

---

## Success Metrics (Month 1)

| Area | Target | Owner |
|------|--------|-------|
| Organizations mapped | 50+ | Peggy |
| Extension officer contacts | 30+ | Peggy |
| ITK practices documented | 15+ | Peggy |
| API endpoints working | 20+ | Lawrence |
| Database fully operational | Yes | Lawrence |
| Web pages completed | 8+ | Sheila |
| Mobile responsive | Yes | Sheila |
| Bot conversations logged | 100+ | Collins |

---

**Let's build something amazing for Nakuru farmers!** 🌾

*Last Updated: January 2026*

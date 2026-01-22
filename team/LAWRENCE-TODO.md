# LAWRENCE - Backend & DevOps Lead

## Role: Backend Developer & DevOps Engineer

**Mission:** Build the LMS web application backend that integrates with the multi-channel bot system (Telegram + WhatsApp), set up the infrastructure, and ensure seamless data flow between all systems.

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
| Database | Supabase (PostgreSQL) | To Setup |
| Backend API | Node.js + Express / Supabase Edge Functions | To Build |
| Authentication | Supabase Auth | To Setup |
| Bot Backend - Telegram | n8n (already configured) | Done |
| Bot Backend - WhatsApp | n8n + Twilio (already configured) | Done |
| Vector DB | Pinecone | Done |
| LLM | Groq API | Done |
| Embeddings | Cohere API | Done |
| Hosting | Vercel / Railway | To Setup |
| CI/CD | GitHub Actions | To Setup |

---

## MULTI-CHANNEL SUPPORT

The system supports both Telegram and WhatsApp via Twilio:

| Platform | Workflow | User Identifier |
|----------|----------|-----------------|
| Telegram | `telegram-message-handler.json` | `telegram_id` |
| WhatsApp | `whatsapp-message-handler.json` | `whatsapp_number` |

**Database Schema v2.0.0** includes:
- `messaging_platform` enum: `'telegram'`, `'whatsapp'`, `'web'`, `'sms'`
- `whatsapp_number` field in users table
- `platform` field in conversations/messages tables
- `find_or_create_whatsapp_user()` helper function
- `message_templates` table for WhatsApp approved templates

---

## PHASE 1: DATABASE SETUP (Week 1)

### Supabase Project Setup

- [ ] **P0** | Create Supabase project for ShamabSmart
  - Project name: `shambasmart-prod`
  - Region: Choose closest to Kenya (eu-west or similar)
  - Save all credentials securely

- [ ] **P0** | Run database schema
  - Schema file: `database/schema.sql` (v2.0.0 - Multi-channel)
  - Run in Supabase SQL Editor
  - Verify all tables created (including `message_templates`, `alert_deliveries`)
  - Test triggers are working
  - Verify `find_or_create_whatsapp_user()` function works
  - Check `messaging_platform` enum exists

- [ ] **P0** | Configure Row Level Security (RLS)
  - Enable RLS on sensitive tables
  - Test policies with sample users
  - Document which tables have RLS

- [ ] **P0** | Set up Supabase Auth
  - Enable Email/Password auth
  - Configure email templates
  - Set up password reset flow
  - Configure session settings

- [ ] **P1** | Create database indexes
  - Run index creation scripts
  - Monitor query performance
  - Add additional indexes as needed

### Database Integration Points

- [ ] **P0** | Update n8n workflows with new Supabase credentials
  - Update `SUPABASE_URL` in n8n environment variables
  - Update `SUPABASE_ANON_KEY`
  - For Telegram: Test `telegram-message-handler` workflow
  - For WhatsApp: Test `whatsapp-message-handler` workflow
  - Verify conversation logging works for both platforms
  - Check platform field is correctly set ('telegram' or 'whatsapp')

- [ ] **P1** | Set up database backups
  - Configure automated daily backups
  - Test restore procedure
  - Document backup/restore process

---

## PHASE 2: API DEVELOPMENT (Week 2-3)

### Project Setup

- [ ] **P0** | Initialize backend project
  ```bash
  mkdir shambasmart-api
  cd shambasmart-api
  npm init -y
  npm install express @supabase/supabase-js cors helmet dotenv
  npm install -D typescript @types/node @types/express ts-node nodemon
  ```

- [ ] **P0** | Set up project structure
  ```
  shambasmart-api/
  ├── src/
  │   ├── index.ts
  │   ├── config/
  │   │   └── supabase.ts
  │   ├── routes/
  │   │   ├── auth.routes.ts
  │   │   ├── courses.routes.ts
  │   │   ├── users.routes.ts
  │   │   └── conversations.routes.ts
  │   ├── controllers/
  │   ├── middleware/
  │   │   ├── auth.middleware.ts
  │   │   └── error.middleware.ts
  │   ├── services/
  │   └── types/
  ├── .env
  ├── .env.example
  ├── tsconfig.json
  └── package.json
  ```

### Authentication APIs

- [ ] **P0** | POST `/api/auth/register`
  - Email, password, name, phone
  - Create user in Supabase Auth
  - Create profile in users table
  - Send verification email

- [ ] **P0** | POST `/api/auth/login`
  - Email/password login
  - Return JWT tokens
  - Set session in database

- [ ] **P0** | POST `/api/auth/logout`
  - Invalidate session
  - Clear tokens

- [ ] **P1** | POST `/api/auth/forgot-password`
  - Send reset email

- [ ] **P1** | POST `/api/auth/reset-password`
  - Validate token, set new password

- [ ] **P1** | POST `/api/auth/link-telegram`
  - Link existing account to Telegram ID
  - Generate one-time code for bot verification

### User APIs

- [ ] **P0** | GET `/api/users/me`
  - Get current user profile
  - Include enrollments summary

- [ ] **P0** | PATCH `/api/users/me`
  - Update profile (name, phone, ward, etc.)
  - Update preferences

- [ ] **P1** | GET `/api/users/me/conversations`
  - Get user's conversation history
  - Paginated

- [ ] **P1** | GET `/api/users/me/progress`
  - Overall learning progress
  - Certificates earned

### Course APIs (LMS)

- [ ] **P0** | GET `/api/courses`
  - List all published courses
  - Filter by level, tags, crops
  - Include enrollment count, rating

- [ ] **P0** | GET `/api/courses/:slug`
  - Get course details
  - Include modules and lesson counts
  - User's progress if enrolled

- [ ] **P0** | GET `/api/courses/:slug/content`
  - Full course content (modules, lessons)
  - Requires enrollment

- [ ] **P0** | POST `/api/courses/:slug/enroll`
  - Enroll current user
  - Check for existing enrollment
  - Create enrollment record

### Lesson & Progress APIs

- [ ] **P0** | GET `/api/lessons/:id`
  - Get lesson content
  - Requires enrollment in parent course

- [ ] **P0** | POST `/api/lessons/:id/complete`
  - Mark lesson as completed
  - Update progress percentage
  - Check for course completion

- [ ] **P1** | GET `/api/lessons/:id/quiz`
  - Get quiz questions
  - Randomize order

- [ ] **P1** | POST `/api/lessons/:id/quiz/submit`
  - Submit quiz answers
  - Calculate score
  - Record attempt

### Conversation APIs (Bot History)

- [ ] **P1** | GET `/api/conversations`
  - List user's conversations
  - Paginated, sorted by date

- [ ] **P1** | GET `/api/conversations/:id`
  - Get conversation with messages
  - Paginated messages

- [ ] **P2** | POST `/api/conversations/:id/feedback`
  - Submit feedback on AI responses

### Admin APIs (Protected)

- [ ] **P2** | GET `/api/admin/users`
  - List all users (admin only)
  - Filter, search, paginate

- [ ] **P2** | GET `/api/admin/analytics`
  - Usage statistics
  - Enrollment stats
  - Popular courses

- [ ] **P2** | Course management CRUD
  - Create/update/delete courses
  - Manage modules and lessons

---

## PHASE 3: BOT-LMS INTEGRATION (Week 3)

### Shared Session Management

- [ ] **P0** | Implement session sync between bot and web
  - When user logs into web, show their bot conversations
  - When user interacts with bot, reflect in web dashboard

- [ ] **P0** | Create `/api/bot/user-context` endpoint
  - Called by n8n to get user profile
  - Returns: user preferences, enrollment status, last topics

- [ ] **P1** | Implement cross-platform notifications
  - Web user can get Telegram notifications
  - Bot user can be notified of web updates

### Course Enrollment from Bot

- [ ] **P0** | Create `/api/bot/enroll` endpoint
  - Called when user sends `/enroll course-name` to bot
  - Creates enrollment, returns confirmation

- [ ] **P0** | Create `/api/bot/progress` endpoint
  - Called when user asks about their progress
  - Returns formatted progress summary

- [ ] **P1** | Create `/api/bot/lesson-complete` endpoint
  - Mark lesson complete from bot
  - For bite-sized lessons delivered via Telegram

---

## PHASE 4: DEVOPS & INFRASTRUCTURE (Week 4)

### Deployment Setup

- [ ] **P0** | Set up GitHub repository for API
  - Create `shambasmart-api` repo
  - Set up branch protection (main)
  - Add team as collaborators

- [ ] **P0** | Deploy API to Railway/Vercel
  - Connect GitHub repo
  - Configure environment variables
  - Set up custom domain (api.shambasmart.co.ke)

- [ ] **P0** | Set up staging environment
  - Separate Supabase project for staging
  - Deploy to staging URL
  - Configure for testing

### CI/CD Pipeline

- [ ] **P1** | Create GitHub Actions workflow
  ```yaml
  # .github/workflows/deploy.yml
  - Run tests on PR
  - Deploy to staging on merge to develop
  - Deploy to production on merge to main
  ```

- [ ] **P1** | Set up automated testing
  - Unit tests for services
  - Integration tests for APIs
  - Test database with test data

### Monitoring & Logging

- [ ] **P1** | Set up error tracking (Sentry)
  - Install Sentry SDK
  - Configure error boundaries
  - Set up alerts

- [ ] **P2** | Set up API monitoring
  - Response time tracking
  - Error rate monitoring
  - Uptime monitoring

- [ ] **P2** | Set up log aggregation
  - Structured logging
  - Log to external service

---

## PHASE 5: SECURITY (Ongoing)

### API Security

- [ ] **P0** | Implement rate limiting
  - Per-user limits
  - Per-IP limits for auth endpoints

- [ ] **P0** | Input validation
  - Use Joi/Zod for request validation
  - Sanitize all inputs

- [ ] **P0** | CORS configuration
  - Whitelist frontend domains
  - Restrict methods

- [ ] **P1** | API key management
  - Rotate keys regularly
  - Use secrets manager

### Database Security

- [ ] **P0** | Review RLS policies
  - Audit all policies
  - Test with different user roles

- [ ] **P1** | Set up database audit logs
  - Track admin actions
  - Track sensitive data access

---

## INTEGRATION CHECKLIST

### n8n → Supabase

| Workflow | Status | Notes |
|----------|--------|-------|
| Telegram Handler → users table | [ ] | Get/create user on message |
| Telegram Handler → conversations table | [ ] | Log all conversations |
| Telegram Handler → messages table | [ ] | Log individual messages |
| Weather Alerts → weather_alerts table | [ ] | Store sent alerts |
| LMS Enrollment → enrollments table | [ ] | Create enrollment from /enroll |

### API → Supabase

| Endpoint | Table(s) | Status |
|----------|----------|--------|
| Auth register | users | [ ] |
| Get courses | courses, modules | [ ] |
| Enroll | enrollments | [ ] |
| Get progress | lesson_progress | [ ] |
| Complete lesson | lesson_progress, enrollments | [ ] |

### API → n8n

| Trigger | Action | Status |
|---------|--------|--------|
| User enrolls on web | Notify via Telegram | [ ] |
| Course completed | Send certificate via Telegram | [ ] |
| New content published | Notify subscribed users | [ ] |

---

## ENVIRONMENT VARIABLES

Create `.env` file:
```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_KEY=xxx  # For admin operations

# API
PORT=3001
NODE_ENV=development
API_SECRET=xxx  # For signing tokens

# External Services
N8N_WEBHOOK_URL=https://n8n.srv952367.hstgr.cloud/webhook
N8N_API_KEY=xxx

# Pinecone (for direct vector queries if needed)
PINECONE_API_KEY=xxx
PINECONE_HOST=https://shamba-pay-1024-xxx.pinecone.io

# Optional
SENTRY_DSN=xxx
```

---

## API DOCUMENTATION

- [ ] **P1** | Set up Swagger/OpenAPI documentation
  - Auto-generate from code comments
  - Host at `/api/docs`

- [ ] **P2** | Create Postman collection
  - All endpoints documented
  - Example requests/responses
  - Share with team

---

## WEEKLY SYNC WITH CLAUDE

When you need help, ask:

```
@Claude - Backend help needed:

Task: [What you're working on]
Issue: [What's not working]
Code: [Relevant code snippet]
Error: [Error message if any]
```

I can help with:
- Database query optimization
- API endpoint design
- n8n workflow integration
- Debugging issues
- Code review

---

## SUCCESS METRICS

By end of Month 1:
- [ ] Supabase fully configured with all tables
- [ ] Core auth APIs working (register, login, logout)
- [ ] Course listing and enrollment APIs working
- [ ] Bot-to-database logging working
- [ ] Deployed to staging environment
- [ ] CI/CD pipeline running

---

## GIT WORKFLOW

```
main (production)
  └── develop (staging)
        ├── feature/auth-apis
        ├── feature/course-apis
        └── feature/bot-integration
```

1. Create feature branch from `develop`
2. Make changes, commit with clear messages
3. Push and create PR to `develop`
4. After review, merge to `develop` (auto-deploys to staging)
5. Test on staging
6. Create PR from `develop` to `main` for production

---

**Questions? Reach out anytime!**

*Last Updated: January 2026*

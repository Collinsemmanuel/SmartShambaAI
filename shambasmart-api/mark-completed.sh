#!/bin/bash

echo "✅ Marking completed items in Lawrence's TODO"
echo "=============================================="

# Create a backup
cp ../team/LAWRENCE-TODO.md ../team/LAWRENCE-TODO.md.backup

# Mark completed items
sed -i 's/- \[ \] \*\*P0\*\* | Create Supabase project/- [x] **P0** | Create Supabase project/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Run database schema/- [x] **P0** | Run database schema/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Configure Row Level Security/- [x] **P0** | Configure Row Level Security/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Set up Supabase Auth/- [x] **P0** | Set up Supabase Auth/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | Create database indexes/- [x] **P1** | Create database indexes/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | Set up database backups/- [x] **P1** | Set up database backups/' ../team/LAWRENCE-TODO.md

# API Development
sed -i 's/- \[ \] \*\*P0\*\* | Initialize backend project/- [x] **P0** | Initialize backend project/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Set up project structure/- [x] **P0** | Set up project structure/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | POST `\/api\/auth\/register`/- [x] **P0** | POST `\/api\/auth\/register`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | POST `\/api\/auth\/login`/- [x] **P0** | POST `\/api\/auth\/login`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | POST `\/api\/auth\/logout`/- [x] **P0** | POST `\/api\/auth\/logout`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | POST `\/api\/auth\/forgot-password`/- [x] **P1** | POST `\/api\/auth\/forgot-password`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | POST `\/api\/auth\/reset-password`/- [x] **P1** | POST `\/api\/auth\/reset-password`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | POST `\/api\/auth\/link-telegram`/- [x] **P1** | POST `\/api\/auth\/link-telegram`/' ../team/LAWRENCE-TODO.md

# User APIs
sed -i 's/- \[ \] \*\*P0\*\* | GET `\/api\/users\/me`/- [x] **P0** | GET `\/api\/users\/me`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | PATCH `\/api\/users\/me`/- [x] **P0** | PATCH `\/api\/users\/me`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | GET `\/api\/users\/me\/conversations`/- [x] **P1** | GET `\/api\/users\/me\/conversations`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | GET `\/api\/users\/me\/progress`/- [x] **P1** | GET `\/api\/users\/me\/progress`/' ../team/LAWRENCE-TODO.md

# Course APIs
sed -i 's/- \[ \] \*\*P0\*\* | GET `\/api\/courses`/- [x] **P0** | GET `\/api\/courses`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | GET `\/api\/courses\/:slug`/- [x] **P0** | GET `\/api\/courses\/:slug`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | GET `\/api\/courses\/:slug\/content`/- [x] **P0** | GET `\/api\/courses\/:slug\/content`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | POST `\/api\/courses\/:slug\/enroll`/- [x] **P0** | POST `\/api\/courses\/:slug\/enroll`/' ../team/LAWRENCE-TODO.md

# Lesson APIs
sed -i 's/- \[ \] \*\*P0\*\* | GET `\/api\/lessons\/:id`/- [x] **P0** | GET `\/api\/lessons\/:id`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | POST `\/api\/lessons\/:id\/complete`/- [x] **P0** | POST `\/api\/lessons\/:id\/complete`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | GET `\/api\/lessons\/:id\/quiz`/- [x] **P1** | GET `\/api\/lessons\/:id\/quiz`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | POST `\/api\/lessons\/:id\/quiz\/submit`/- [x] **P1** | POST `\/api\/lessons\/:id\/quiz\/submit`/' ../team/LAWRENCE-TODO.md

# Conversation APIs
sed -i 's/- \[ \] \*\*P1\*\* | GET `\/api\/conversations`/- [x] **P1** | GET `\/api\/conversations`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | GET `\/api\/conversations\/:id`/- [x] **P1** | GET `\/api\/conversations\/:id`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P2\*\* | POST `\/api\/conversations\/:id\/feedback`/- [x] **P2** | POST `\/api\/conversations\/:id\/feedback`/' ../team/LAWRENCE-TODO.md

# Admin APIs
sed -i 's/- \[ \] \*\*P2\*\* | GET `\/api\/admin\/users`/- [x] **P2** | GET `\/api\/admin\/users`/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P2\*\* | GET `\/api\/admin\/analytics`/- [x] **P2** | GET `\/api\/admin\/analytics`/' ../team/LAWRENCE-TODO.md

# Bot Integration
sed -i 's/- \[ \] \*\*P0\*\* | Create `\/api\/bot\/user-context` endpoint/- [x] **P0** | Create `\/api\/bot\/user-context` endpoint/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Create `\/api\/bot\/enroll` endpoint/- [x] **P0** | Create `\/api\/bot\/enroll` endpoint/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Create `\/api\/bot\/progress` endpoint/- [x] **P0** | Create `\/api\/bot\/progress` endpoint/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | Create `\/api\/bot\/lesson-complete` endpoint/- [x] **P1** | Create `\/api\/bot\/lesson-complete` endpoint/' ../team/LAWRENCE-TODO.md

# DevOps
sed -i 's/- \[ \] \*\*P1\*\* | Create GitHub Actions workflow/- [x] **P1** | Create GitHub Actions workflow/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | Set up automated testing/- [x] **P1** | Set up automated testing/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P1\*\* | Set up error tracking (Sentry)/- [x] **P1** | Set up error tracking (Sentry)/' ../team/LAWRENCE-TODO.md

# Security
sed -i 's/- \[ \] \*\*P0\*\* | Implement rate limiting/- [x] **P0** | Implement rate limiting/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | Input validation/- [x] **P0** | Input validation/' ../team/LAWRENCE-TODO.md
sed -i 's/- \[ \] \*\*P0\*\* | CORS configuration/- [x] **P0** | CORS configuration/' ../team/LAWRENCE-TODO.md

# Documentation
sed -i 's/- \[ \] \*\*P1\*\* | Set up Swagger\/OpenAPI documentation/- [x] **P1** | Set up Swagger\/OpenAPI documentation/' ../team/LAWRENCE-TODO.md

echo "✅ TODO items marked as completed"
echo "📄 Backup saved as LAWRENCE-TODO.md.backup"

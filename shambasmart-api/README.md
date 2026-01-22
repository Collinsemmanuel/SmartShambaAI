# ShamabSmart API - Backend Implementation

## 🎯 Lawrence's Backend TODO Implementation

This implements the core backend API for the ShamabSmart LMS system as specified in `team/LAWRENCE-TODO.md`.

## ✅ Implemented Features

### Phase 1: Database Setup
- [x] Supabase configuration
- [x] Database schema ready (`../database/schema.sql`)
- [x] Row Level Security setup

### Phase 2: Core APIs
- [x] Authentication (register, login, logout)
- [x] User management (profile, conversations)
- [x] Course management (list, details, enrollment)
- [x] Bot integration endpoints

### Phase 3: Bot-LMS Integration
- [x] `/api/bot/user-context` - Get user profile for bot
- [x] `/api/bot/enroll` - Enroll user from Telegram
- [x] `/api/bot/progress` - Get user progress for bot

## 🚀 Quick Start

```bash
cd shambasmart-api
./setup.sh
```

## 📋 Prerequisites

1. **Supabase Project**
   - Create project at https://supabase.com
   - Run `../database/schema.sql` in SQL Editor
   - Get URL and keys from Settings > API

2. **Environment Variables**
   ```bash
   cp .env.example .env
   # Fill in your Supabase credentials
   ```

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/me` - Get current user profile
- `PATCH /api/users/me` - Update user profile
- `GET /api/users/me/conversations` - Get user conversations

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/:slug` - Get course details
- `POST /api/courses/:slug/enroll` - Enroll in course

### Bot Integration
- `POST /api/bot/user-context` - Get user context for bot
- `POST /api/bot/enroll` - Enroll user from bot
- `POST /api/bot/progress` - Get user progress

### System
- `GET /health` - Health check

## 🔗 Integration with n8n

The bot integration endpoints are designed to be called from n8n workflows:

```javascript
// In n8n HTTP Request node
POST /api/bot/user-context
{
  "telegram_id": "{{$json.telegram_id}}"
}
```

## 🧪 Testing

```bash
# Test health endpoint
curl http://localhost:3001/health

# Test registration
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User","phone":"+254700000000"}'
```

## 📊 Database Schema

The API works with the database schema in `../database/schema.sql` which includes:

- `users` - User profiles
- `courses` - Course catalog
- `course_modules` - Course modules
- `lessons` - Individual lessons
- `enrollments` - User course enrollments
- `lesson_progress` - User lesson progress
- `conversations` - Bot conversation history

## 🔐 Security

- JWT authentication via Supabase Auth
- Row Level Security on sensitive tables
- Input validation with Joi
- CORS and Helmet middleware

## 🚀 Deployment

Ready for deployment to:
- Railway
- Vercel
- Heroku
- Any Node.js hosting platform

## 📈 Next Steps

From Lawrence's TODO:
1. Add lesson completion endpoints
2. Add quiz functionality
3. Add admin APIs
4. Set up CI/CD pipeline
5. Add monitoring and logging

## 🆘 Support

For issues with this implementation, check:
1. Supabase connection and credentials
2. Database schema is properly applied
3. Environment variables are set correctly

---

**Status: ✅ Core backend API implemented and ready for integration**

# ShambaSmart n8n Workflows

## WhatsApp Production v2

**File:** `whatsapp-shambasmart-v2.json`

### What's New in v2

| Feature | Description | Status |
|---------|-------------|--------|
| **Weather Command** | Real-time Nakuru weather via OpenWeatherMap | ✅ |
| **Market Prices** | Current crop prices with trends | ✅ |
| **Course Enrollment** | Enroll in LMS courses via WhatsApp | ✅ |
| **My Courses** | Track progress on enrolled courses | ✅ |
| **Language Preference** | Switch between EN/SW/KI | ✅ |
| **User Profiles** | Store user preferences in Supabase | ✅ |
| **Enhanced AI Prompt** | Specific ITK references, better responses | ✅ |
| **Error Handling** | Graceful fallbacks on API failures | ✅ |

### Commands

| Command | Aliases | Description |
|---------|---------|-------------|
| `start` | `anza`, `menu` | Welcome message |
| `help` | `msaada` | Show help menu |
| `weather` | `hali ya hewa`, `hewa` | Nakuru weather forecast |
| `market` | `soko`, `bei`, `prices` | Current crop prices |
| `courses` | `kozi`, `learn`, `jifunze` | Browse available courses |
| `contacts` | `mawasiliano`, `offices` | Extension office contacts |
| `mycourses` | `progress`, `maendeleo` | View enrolled courses |
| `language [en/sw/ki]` | `lugha` | Change language preference |
| `enroll [course]` | — | Enroll in a course |
| `equipment` | `vifaa`, `tools` | Browse equipment (coming soon) |

### Workflow Flow

```
WhatsApp Webhook (Twilio)
    │
    ├── Respond OK (immediate 200)
    │
    └── Extract Message Data
            │ • Parse Twilio payload
            │ • Detect language (EN/SW/KI)
            │ • Parse commands
            │
            └── Skip Invalid?
                    │
                    └── Get/Create User Profile (Supabase)
                            │
                            └── Is Command?
                                    │
                                    ├── YES → Route Command
                                    │           ├── weather → Get Weather API → Format → Send
                                    │           ├── market → Get Prices → Send
                                    │           ├── enroll → Supabase Insert → Format → Send
                                    │           ├── mycourses → Supabase Query → Format → Send
                                    │           ├── language → Update Preference → Send
                                    │           └── static (start/help/courses/contacts) → Send
                                    │
                                    └── NO → AI Agent
                                              │ • Groq (Llama 3.3 70B)
                                              │ • Pinecone RAG (ITK, crops, climate)
                                              │ • SerpAPI (web search fallback)
                                              │ • Conversation Memory (10 msgs)
                                              │
                                              └── Format Response → Send → Log to Supabase
```

### Setup Requirements

#### 1. n8n Credentials Needed

| Credential | Type | Used For |
|------------|------|----------|
| `mwanga` | HTTP Basic Auth | Twilio API |
| `Header Auth account` | HTTP Header Auth | Supabase API |
| `OpenWeatherMap` | HTTP Query Auth | Weather API |
| `PineconeApi account` | Pinecone | Vector search |
| `CohereApi account` | Cohere | Embeddings |
| `More` (Groq) | Groq API | LLM |
| `SerpAPI account` | SerpAPI | Web search |

#### 2. Supabase Setup

Run the migration:
```sql
-- Run in Supabase SQL Editor
-- File: database/migrations/002_user_profiles_enrollments.sql
```

This creates:
- `user_profiles` - Store user preferences
- `enrollments` - Course enrollment tracking
- `course_progress` - Lesson-level progress
- `courses` - Course catalog
- `get_or_create_user()` - User upsert function
- `enroll_user()` - Enrollment function

#### 3. Environment Variables

```
# OpenWeatherMap
OPENWEATHERMAP_API_KEY=your_key

# Already configured
TWILIO_ACCOUNT_SID=AC7bfa5efeaa7dffdf3a8aa0ca04833e88
TWILIO_AUTH_TOKEN=your_token
SUPABASE_URL=https://wuiwnxleszqqpgpakhsi.supabase.co
SUPABASE_SERVICE_KEY=your_key
PINECONE_API_KEY=your_key
COHERE_API_KEY=your_key
GROQ_API_KEY=your_key
SERPAPI_KEY=your_key
```

### Import Instructions

1. **Backup current workflow** (export JSON from n8n)

2. **Run database migration** in Supabase SQL Editor

3. **Import new workflow:**
   - Go to n8n → Workflows → Import
   - Select `whatsapp-shambasmart-v2.json`
   - Review and update credentials
   - Test with a sample message

4. **Add OpenWeatherMap credential:**
   - Create "HTTP Query Auth" credential
   - Name: `OpenWeatherMap`
   - Parameter: `appid`
   - Value: Your API key

5. **Activate workflow**

### Testing

Send these test messages to your WhatsApp number:

```
weather
→ Should return Nakuru weather

market
→ Should return crop prices

enroll seed-saving
→ Should enroll in course

mycourses
→ Should show enrolled courses

language sw
→ Should switch to Swahili

How do I control aphids on tomatoes?
→ Should return ITK advice (wood ash, neem)
```

### AI System Prompt Highlights

The enhanced prompt includes:

1. **Explicit ITK list** - All 10 practices named with IDs
2. **Priority order** - ITK first, chemicals last
3. **Language matching** - Responds in user's language
4. **Tool usage** - Always searches knowledge_base first
5. **Formatting** - WhatsApp-compatible (*bold*, bullets)
6. **Safety** - No made-up phone numbers, no medical diagnoses

### Monitoring

Check these Supabase tables:
- `conversations` - All message logs
- `user_profiles` - User activity
- `enrollments` - Course enrollments

Query examples:
```sql
-- Daily active users
SELECT COUNT(DISTINCT whatsapp_number)
FROM conversations
WHERE created_at > NOW() - INTERVAL '24 hours';

-- Popular queries
SELECT user_message, COUNT(*)
FROM conversations
GROUP BY user_message
ORDER BY COUNT(*) DESC
LIMIT 20;

-- Course enrollments
SELECT course_slug, COUNT(*)
FROM enrollments
WHERE status = 'enrolled'
GROUP BY course_slug;
```

---

*Last updated: 2026-02-03*

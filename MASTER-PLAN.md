# ShamabSmart - Master Implementation Plan

## 🎯 Executive Overview

**Project:** ShamabSmart (TAJI-ALIS)  
**Mission:** Preserve indigenous agricultural knowledge while empowering climate-resilient food systems in Nakuru County  
**Timeline:** 1-day hackathon MVP → 6-month pilot → County-wide scale  
**Stack:** n8n + Supabase + Pinecone + OpenAI  
**Platforms:** Telegram (MVP) → WhatsApp → Web Dashboard  

---

## 🏗️ System Architecture

### High-Level Flow

```
┌─────────────────┐
│  Farmer (User)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Telegram/       │
│ WhatsApp Bot    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐         ┌──────────────┐
│   n8n Workflow  │────────▶│  Supabase    │
│   Orchestration │         │  (Database)  │
└────────┬────────┘         └──────────────┘
         │
         ├──────────────────────────┬─────────────────────┐
         ▼                          ▼                     ▼
┌─────────────────┐      ┌──────────────┐     ┌──────────────┐
│   OpenAI        │      │  Pinecone    │     │  Weather     │
│   Embeddings    │      │  Vector DB   │     │  APIs        │
│   + Chat        │      │  (Knowledge) │     │  (Climate)   │
└─────────────────┘      └──────────────┘     └──────────────┘
```

### Data Flow

```
1. User sends message → Telegram Bot
2. Bot → n8n Webhook
3. n8n → Supabase (get user context)
4. n8n → OpenAI (generate query embedding)
5. n8n → Pinecone (semantic search for relevant knowledge)
6. n8n → OpenAI Chat (generate response with context)
7. n8n → Telegram (send response)
8. n8n → Supabase (log conversation)
```

---

## 📅 Implementation Timeline

### Pre-Hackathon (Days -3 to -1)

**Day -3: Infrastructure Setup**
- [ ] Create all accounts (OpenAI, Supabase, Pinecone, n8n, Telegram)
- [ ] Set up development environment
- [ ] Configure MCP servers for Claude
- [ ] Test all API connections

**Day -2: Database & Data Preparation**
- [ ] Deploy Supabase schema
- [ ] Document 10 indigenous practices
- [ ] Create 5 crop guides
- [ ] Prepare climate data for Nakuru

**Day -1: Data Vectorization**
- [ ] Generate embeddings for all content
- [ ] Create Pinecone index
- [ ] Upload vectors to Pinecone
- [ ] Test semantic search
- [ ] Finalize system prompt

### Hackathon Day (Hour-by-Hour)

**Hour 0-1: Setup & Sync**
- 00:00 - Team standup & role confirmation
- 00:15 - Verify all services are live
- 00:30 - Create Telegram bot and set webhook
- 00:45 - Test basic echo workflow in n8n

**Hour 1-3: Core Development**
- 01:00 - Build n8n message handler workflow
- 01:30 - Integrate Pinecone search node
- 02:00 - Add OpenAI response generation
- 02:30 - Test end-to-end with sample queries

**Hour 3-4: Enhancement & Testing**
- 03:00 - Add user profiling (location, language)
- 03:15 - Implement conversation logging
- 03:30 - Test with 20 real farmer scenarios
- 03:45 - Fix critical bugs

**Hour 4-5: LMS Module**
- 04:00 - Create simple LMS enrollment flow
- 04:15 - Build 1 sample course: "Seed Saving Basics"
- 04:30 - Add quiz functionality
- 04:45 - Test course completion flow

**Hour 5-6: UI/UX Polish**
- 05:00 - Design rich message templates
- 05:15 - Add inline keyboards for common actions
- 05:30 - Create welcome message & help menu
- 05:45 - Test user experience with non-technical users

**Hour 6-7: Demo Preparation**
- 06:00 - Create demo script with 3 scenarios
- 06:15 - Prepare slide deck (10 slides max)
- 06:30 - Record backup video of working system
- 06:45 - Team rehearsal

**Hour 7-8: Demo & Presentation**
- 07:00 - Final system check
- 07:15 - Presentation to judges
- 07:30 - Live demo
- 07:45 - Q&A

---

## 🎬 Demo Script (15 Minutes)

### Slide Deck Outline

**Slide 1: Title**
- "ShamabSmart: Preserving Indigenous Wisdom for Climate-Resilient Farming"
- TAJI-ALIS (Agro-Learning & Intelligence System)

**Slide 2: The Problem**
- Food insecurity in Nakuru despite strong community structures
- Indigenous knowledge disappearing
- Generic digital tools excluding marginalized groups
- Farmers reactive to climate shocks

**Slide 3: Our Solution**
- AI-powered agricultural advisor
- Indigenous knowledge + modern science
- Accessible via Telegram/WhatsApp
- Built-in Learning Management System

**Slide 4: How It Works**
- [System architecture diagram]
- n8n + Supabase + Pinecone + OpenAI
- Real-time knowledge retrieval
- Localized for Nakuru County

**Slide 5: Knowledge Base**
- 10+ indigenous practices documented
- 5 priority crops covered
- Climate data for all wards
- Validated by agronomists

**Slide 6: Live Demo 1 - Pest Control**
- Show: Farmer asks about tomato pests
- Result: AI suggests wood ash method (ITK)
- Highlight: Step-by-step, Swahili response, source attribution

**Slide 7: Live Demo 2 - Planting Calendar**
- Show: When to plant beans in Naivasha?
- Result: Seasonal windows, variety recommendations
- Highlight: Location-specific, considers frost risk

**Slide 8: Live Demo 3 - Learning**
- Show: User enrolls in "Seed Saving" course
- Result: Module overview, progress tracking
- Highlight: Skill certification, offline access

**Slide 9: Impact & Scalability**
- Target: 500 farmers in 6 months
- 200+ certifications
- 50+ ITK practices preserved
- Scalable across counties

**Slide 10: Next Steps**
- Beta testing with 50 farmers (Month 1)
- WhatsApp integration (Month 2)
- County-wide rollout (Month 6)
- Partnership opportunities

### Live Demo Scenarios

**Scenario 1: Pest Control (Swahili)**
```
Presenter types in Telegram:
"Tomato za kwangu zina dudu weupe, naweza fanya nini?"

ShamabSmart responds:
[Shows wood ash ITK method with steps]

Highlight:
- Response in Swahili
- Indigenous knowledge prioritized
- Practical, actionable steps
- Source attribution (Mama Wanjiku)
```

**Scenario 2: Seed Saving (English)**
```
Presenter types:
"How can I save maize seeds for next season?"

ShamabSmart responds:
[Selection → Drying → Storage steps]
[Traditional ash storage method]
[Link to LMS course]

Highlight:
- Detailed step-by-step
- Location-specific timing (Nakuru dry season)
- Upsell to learning course
```

**Scenario 3: Course Enrollment**
```
Presenter types:
"/enroll seed-saving"

ShamabSmart responds:
[Course overview]
[5 modules shown]
[Quiz button appears]

User completes quiz:
[Certificate generated]
[Stored in user profile]

Highlight:
- Self-paced learning
- Skill certification
- Progress tracking
```

---

## 💾 Data Requirements

### Indigenous Knowledge (Minimum 10 for MVP)

**Priority Practices:**
1. ✅ Wood ash pest control (crops: tomato, kale, cabbage)
2. ✅ Banana stem liquid fertilizer (all crops)
3. ✅ Companion planting: Maize-beans-pumpkin
4. ✅ Traditional seed storage with ash
5. ✅ Neem leaf extract for pests
6. ✅ Crop rotation 4-season pattern
7. ✅ Natural mulching with dried grass
8. ✅ Moon phase planting calendar
9. ✅ Garlic-chili spray for caterpillars
10. ✅ Water harvesting: Zai pits

**Data Collection Sources:**
- Elder interviews (record & document)
- Ward Climate Committee documentation
- TAJI Fanisi eco-club practices
- Extension officer validation
- KALRO research papers

### Crop Guides (Minimum 5 for MVP)

**Priority Crops:**
1. ✅ Maize - varieties, calendar, pests, seed saving
2. ✅ Tomatoes - greenhouse tips, pests, value addition
3. ✅ Beans - intercropping, varieties, storage
4. ✅ Kale - succession planting, pest control
5. ✅ Onions - nursery management, curing, storage

**Guide Components:**
- Local varieties suitable for Nakuru
- Planting calendar by ward
- Common pests & ITK solutions
- Seed saving instructions
- Value addition opportunities
- Market price trends

### Climate & Seasonal Data

**Nakuru Wards Coverage:**
- Naivasha
- Gilgil
- Nakuru Town East/West
- Molo
- Rongai
- Subukia

**Data Points:**
- Rainfall patterns (long rains, short rains)
- Temperature ranges
- Frost risk periods
- Drought cycles
- Planting windows by crop
- Historical yield data

---

## 🔧 Technical Implementation Details

### n8n Workflows to Build

**1. Telegram Message Handler** (Priority: P0)
- Webhook trigger
- User identification/creation
- Message parsing
- Knowledge retrieval
- Response generation
- Conversation logging

**2. WhatsApp Message Handler** (Priority: P1)
- Similar to Telegram but with WhatsApp Business API
- Template message support
- Media handling

**3. LMS Enrollment Flow** (Priority: P0)
- Course browsing
- Enrollment tracking
- Progress updates
- Quiz administration
- Certificate generation

**4. Admin Content Upload** (Priority: P2)
- ITK practice submission form
- Validation workflow
- Vectorization trigger
- Pinecone upsert

**5. Daily Weather Alerts** (Priority: P2)
- Scheduled trigger (6 AM daily)
- Fetch weather data
- Match to user locations
- Send personalized alerts

### Supabase Functions to Create

**1. Get User Context**
```sql
CREATE FUNCTION get_user_context(user_id UUID)
RETURNS JSON AS $$
  SELECT json_build_object(
    'location', ward,
    'language', language,
    'recent_crops', (
      SELECT array_agg(DISTINCT crop)
      FROM conversations
      WHERE user_id = $1
      LIMIT 5
    )
  )
  FROM users
  WHERE id = $1;
$$ LANGUAGE SQL;
```

**2. Log Conversation**
```sql
CREATE FUNCTION log_conversation(
  p_user_id UUID,
  p_messages JSONB,
  p_knowledge_used TEXT[]
)
RETURNS UUID AS $$
  INSERT INTO conversations (user_id, messages, context)
  VALUES (
    p_user_id,
    p_messages,
    json_build_object('knowledge_ids', p_knowledge_used)
  )
  RETURNING id;
$$ LANGUAGE SQL;
```

**3. Update Learning Progress**
```sql
CREATE FUNCTION update_progress(
  p_user_id UUID,
  p_course_id TEXT,
  p_module_id TEXT,
  p_completed BOOLEAN,
  p_score INTEGER
)
RETURNS VOID AS $$
  INSERT INTO learning_progress (user_id, course_id, module_id, completed, score)
  VALUES (p_user_id, p_course_id, p_module_id, p_completed, p_score)
  ON CONFLICT (user_id, course_id, module_id)
  DO UPDATE SET
    completed = p_completed,
    score = p_score,
    completed_at = NOW();
$$ LANGUAGE SQL;
```

### Pinecone Index Configuration

```javascript
{
  name: "shamab-knowledge",
  dimension: 1536,  // text-embedding-3-small
  metric: "cosine",
  spec: {
    serverless: {
      cloud: "aws",
      region: "us-east-1"
    }
  }
}
```

**Collections/Namespaces:**
- `indigenous-knowledge` - ITK practices
- `crop-guides` - Crop-specific advice
- `climate-data` - Seasonal calendars
- `lms-content` - Learning modules
- `faq` - Common Q&A

**Metadata Schema:**
```javascript
{
  type: "indigenous_knowledge" | "crop_guide" | "climate" | "lms" | "faq",
  title_en: "string",
  title_sw: "string",
  crops: ["maize", "beans"],  // array for filtering
  season: "long_rains" | "short_rains" | "all_year",
  location: "naivasha" | "nakuru" | "all",  // ward filtering
  source: "string",  // elder name or organization
  validation_status: "validated" | "pending",
  created_at: "timestamp"
}
```

### OpenAI Integration

**Embedding Model:**
- `text-embedding-3-small` (1536 dimensions)
- Cost: $0.02 / 1M tokens
- Fast, good quality for semantic search

**Chat Model:**
- `gpt-4-turbo-preview` for responses
- `gpt-3.5-turbo` as fallback (cost optimization)
- Temperature: 0.7 (balanced creativity/accuracy)

**Token Optimization:**
- Limit context to top 3 knowledge matches
- Truncate conversation history to last 5 turns
- Use function calling for structured outputs

---

## 💰 Cost Estimation

### Hackathon (Day 1)
- OpenAI API: ~$5 (100 test queries)
- Supabase: Free tier
- Pinecone: Free tier
- n8n: Free tier
- Telegram: Free
- **Total: ~$5**

### Month 1 (500 users, 10,000 queries)
- OpenAI Embeddings: ~$0.20 (10K queries)
- OpenAI Chat: ~$30 (10K responses @ 500 tokens avg)
- Supabase: Free tier (< 500MB DB)
- Pinecone: Free tier (< 100K vectors)
- n8n: $20/month (starter plan)
- **Total: ~$50/month**

### Month 6 (5,000 users, 100,000 queries)
- OpenAI: ~$300/month
- Supabase: ~$25/month (Pro tier)
- Pinecone: ~$70/month (Standard tier)
- n8n: $50/month (Pro plan)
- WhatsApp Business API: ~$100/month
- **Total: ~$545/month**

---

## 📊 Success Metrics

### Hackathon Demo
- ✅ Bot responds in < 5 seconds
- ✅ 3 demo scenarios work flawlessly
- ✅ Knowledge base returns relevant results (> 80% relevance)
- ✅ System handles 10 concurrent users
- ✅ Judges can interact with bot live

### Month 1 (Beta)
- 50+ registered users
- 500+ messages handled
- 70%+ query resolution rate
- 4.0+ satisfaction score (1-5 scale)
- 10+ course enrollments

### Month 6 (Pilot)
- 500+ active users
- 10,000+ messages
- 80%+ query resolution
- 200+ certifications issued
- 50+ ITK practices documented
- 5+ ward committees onboarded

---

## 🚀 Quick Start Guide

### For AI Engineer (You)

**Day Before Hackathon:**
```bash
# 1. Clone repo and install
git clone [repo] && cd shamabsmart
npm install

# 2. Set up environment
cp .env.example .env
# Fill in API keys

# 3. Initialize database
node scripts/setup-database.js

# 4. Vectorize data
node scripts/vectorization/prepare-itk-data.js
node scripts/vectorization/generate-embeddings.js
node scripts/vectorization/upload-to-pinecone.js

# 5. Test search
node scripts/vectorization/test-search.js

# 6. Set up Telegram bot
node scripts/telegram/setup-bot.js

# 7. Import n8n workflows
# Log in to n8n → Import → workflows/telegram-handler.json
```

**Hackathon Morning:**
```bash
# Test everything
npm run test:all

# Start monitoring
npm run monitor
```

### For Team

**Designer:**
- Finalize message templates
- Create inline keyboards
- Design course UI mockups
- Prepare demo slides

**Agri Specialist:**
- Validate knowledge base accuracy
- Prepare demo scenarios
- Have backup content ready
- Test responses for correctness

**Cloud Engineer:**
- Monitor all services
- Have backup API keys ready
- Watch logs during demo
- Handle any infrastructure issues

**Community Strategist:**
- Coordinate team
- Manage demo timing
- Handle Q&A preparation
- Document everything

---

## 🎓 Post-Hackathon Roadmap

### Week 1: Beta Launch
- Deploy to production environment
- Recruit 50 beta testers from 2 wards
- Set up feedback collection
- Daily monitoring and bug fixes

### Week 2-4: Iteration
- Add 20 more ITK practices
- Create 3 complete LMS courses
- Implement user-requested features
- Optimize response quality

### Month 2: WhatsApp Integration
- Get WhatsApp Business API approval
- Build WhatsApp message handler
- Migrate existing users
- Add rich media support

### Month 3: Web Dashboard
- Build admin panel
- Create user portal
- Add analytics dashboard
- Implement content management

### Month 4-5: Scale Preparation
- Integrate with Kenya Met Department
- Add market price feeds
- Build community forums
- Develop mobile app (optional)

### Month 6: County Rollout
- Launch in all Nakuru wards
- Partner with county government
- Train extension officers
- Publish impact report

---

## 🔒 Security & Privacy

### Data Protection
- All user data encrypted at rest (Supabase)
- API keys in environment variables
- No PII in vector embeddings
- Conversation logs anonymized for analysis

### Indigenous Knowledge Protection
- Community consent for all documented practices
- Source attribution required
- Option for private/public knowledge
- Revenue sharing model for commercial use

### User Privacy
- Phone numbers hashed
- Location data generalized (ward level only)
- No sharing with third parties
- GDPR-compliant deletion on request

---

## 📞 Support & Troubleshooting

### Common Issues

**Issue: Bot not responding**
```
Check:
1. Telegram webhook is set correctly
2. n8n workflow is active
3. OpenAI API key is valid
4. Check n8n execution logs
```

**Issue: Irrelevant search results**
```
Solutions:
1. Improve embedding text in prepare-itk-data.js
2. Add more specific metadata filters
3. Increase topK to get more options
4. Review system prompt for better context
```

**Issue: Slow responses**
```
Optimize:
1. Reduce OpenAI max_tokens
2. Use gpt-3.5-turbo instead of gpt-4
3. Cache common queries
4. Add response timeout
```

### Getting Help

**During Hackathon:**
- Team Slack channel: #shamabsmart-hack
- Claude AI: Ask detailed technical questions
- Stack Overflow: Search for specific errors

**Post-Hackathon:**
- GitHub Issues: [repo]/issues
- Email: support@shamabsmart.com
- Community Forum: community.shamabsmart.com

---

## 🎉 Final Checklist

### Pre-Hackathon
- [ ] All accounts created
- [ ] API keys obtained and tested
- [ ] Database schema deployed
- [ ] 10+ ITK practices documented and vectorized
- [ ] 5+ crop guides created
- [ ] Telegram bot created
- [ ] n8n workflows designed
- [ ] System prompt finalized
- [ ] Team roles assigned
- [ ] Demo script written

### Hackathon Day
- [ ] All services running
- [ ] Test message works end-to-end
- [ ] Knowledge base returns good results
- [ ] LMS module functional
- [ ] Demo scenarios tested
- [ ] Backup plan ready
- [ ] Slide deck complete
- [ ] Team practiced demo

### Post-Hackathon
- [ ] Code pushed to GitHub
- [ ] Documentation updated
- [ ] Demo video recorded
- [ ] Beta testers recruited
- [ ] Feedback form created
- [ ] Next sprint planned

---

**You have everything you need to build ShamabSmart! Now go preserve that indigenous knowledge and empower Nakuru farmers! 🌾🚀**

**Good luck at the hackathon!** 🎉

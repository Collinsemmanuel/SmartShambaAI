# Product Requirements Document: ShamabSmart
## TAJI-ALIS (Agro-Learning & Intelligence System)

**Version:** 1.0  
**Date:** January 2026  
**Product Owner:** TAJI Fanisi  
**Target Region:** Nakuru County, Kenya

---

## 1. Executive Summary

ShamabSmart is an AI-powered agricultural advisory system that combines Indigenous Technical Knowledge (ITK) with modern climate data to support farmers, Ward Climate Change Committees, and youth agro-preneurs in Nakuru County. The system delivers localized guidance through conversational AI and structured learning modules.

**Core Value Proposition:**
- Preserve & digitize indigenous farming knowledge
- Provide climate-smart, localized agricultural guidance
- Build community capacity through structured learning
- Accessible to women, youth, persons with disabilities

---

## 2. Product Vision & Goals

### Vision
Become Kenya's leading community-driven agricultural intelligence platform that preserves indigenous knowledge while empowering climate-resilient food systems.

### Goals (3-6 months)
1. **Knowledge Preservation:** Document 50+ indigenous farming practices from Nakuru County
2. **User Adoption:** Onboard 500+ farmers and 10+ Ward Climate Change Committees
3. **Learning Impact:** Certify 200+ users in climate-smart farming practices
4. **Advisory Quality:** Achieve 80%+ satisfaction rate on AI recommendations
5. **Accessibility:** Support 3+ languages (English, Swahili, Kikuyu)

---

## 3. Target Users & Personas

### Primary Users

#### Persona 1: Ward Climate Committee Leader (Grace)
- **Age:** 35-50
- **Tech Literacy:** Medium (smartphone user)
- **Needs:** 
  - Coordinate community climate response
  - Access accurate seasonal forecasts
  - Train farmers on new practices
  - Track community food security metrics
- **Pain Points:** Lacks structured training materials, limited climate data access

#### Persona 2: Smallholder Farmer (Kamau)
- **Age:** 40-60
- **Tech Literacy:** Low (basic phone, WhatsApp)
- **Needs:**
  - Quick answers on crop issues (pests, diseases)
  - Seed saving guidance
  - Market price information
  - Low-cost fertilizer alternatives
- **Pain Points:** Expensive inputs, unpredictable weather, crop failures

#### Persona 3: Youth Agro-preneur (Asha)
- **Age:** 18-30
- **Tech Literacy:** High (smartphone, social media)
- **Needs:**
  - Value addition techniques
  - Market linkages
  - Business skills training
  - Greenhouse farming knowledge
- **Pain Points:** Lack of startup capital, limited technical knowledge

### Secondary Users
- Agricultural Extension Officers
- School Eco-Club Members
- Persons with Disabilities in farming
- NGO/CBO Field Staff

---

## 4. Core Features & Requirements

### 4.1 AI Advisory Chatbot

#### Feature: Conversational Agricultural Assistant
**Priority:** P0 (MVP)

**Functional Requirements:**
- Natural language queries in English, Swahili, Kikuyu
- Context-aware responses based on:
  - User location (ward/sub-county)
  - Current season & weather
  - Crop type & growth stage
  - User history
- Knowledge domains:
  - Crop selection & planning
  - Seed saving & storage
  - Soil health & regeneration
  - Natural pest control (ITK methods)
  - Composting & organic fertilizers
  - Greenhouse vegetable production
  - Value addition & processing
  - Market prices & linkages

**Technical Requirements:**
- Response time: < 3 seconds
- Offline message queuing
- Low-bandwidth optimization (< 100KB per interaction)
- Session persistence
- Multi-turn conversations

**Success Metrics:**
- 70%+ query resolution rate
- < 5% escalation to human experts
- 4.0+ user satisfaction (1-5 scale)

---

### 4.2 Learning Management System (LMS)

#### Feature: Skill-Building Learning Paths
**Priority:** P0 (MVP)

**Functional Requirements:**
- Microlearning modules (5-15 min each)
- Learning paths:
  - Climate-Smart Farming Basics
  - Seed Saving & Preservation
  - Cooperative Management
  - Agro-Processing & Value Addition
  - Market Access & Pricing
  - Soft Skills for Agro-Leadership
- Assessments & quizzes
- Skill certification (digital badges)
- Progress tracking
- Offline content download

**Content Requirements:**
- Text, images, audio (for low-literacy users)
- Local language support
- Accessible design (screen reader compatible)
- Real-world case studies from Nakuru

**Success Metrics:**
- 60%+ course completion rate
- 200+ certifications in 6 months
- 80%+ knowledge retention (post-assessment)

---

### 4.3 Knowledge Base & Indigenous Knowledge Repository

#### Feature: Community Knowledge Database
**Priority:** P1 (Post-MVP)

**Functional Requirements:**
- Document indigenous practices with:
  - Practice name (local & English)
  - Context (crop, season, location)
  - Step-by-step instructions
  - Photos/videos
  - Source attribution (elder name/community)
- Search & filter by:
  - Crop type
  - Problem solved
  - Season
  - Location
- Community contribution system
- Knowledge validation workflow

**Success Metrics:**
- 50+ documented ITK practices in 3 months
- 20+ active knowledge contributors

---

### 4.4 Platform Interfaces

#### 4.4.1 Telegram Bot
**Priority:** P0 (MVP - Hackathon)

**Requirements:**
- Command-based + natural language
- Rich media support (images, voice)
- Inline keyboards for quick actions
- Broadcast messaging for alerts
- Group chat support for communities

#### 4.4.2 WhatsApp Bot
**Priority:** P1 (Post-Hackathon)

**Requirements:**
- WhatsApp Business API integration
- Template messages for broadcasts
- Interactive buttons & lists
- Status updates support
- Media sharing

#### 4.4.3 Web Dashboard
**Priority:** P1 (Post-MVP)

**Requirements:**
- Responsive design (mobile-first)
- User profile management
- Learning progress visualization
- Community statistics
- Admin panel for content management
- Knowledge base browser

---

## 5. Technical Architecture

### 5.1 Technology Stack

**Backend & Infrastructure:**
- **Supabase:** Database, Auth, Storage, Realtime
- **n8n:** Workflow automation, AI orchestration
- **Pinecone:** Vector database for knowledge retrieval
- **OpenAI GPT-4:** Language model for chatbot

**Integrations:**
- Telegram Bot API
- WhatsApp Business API
- Weather APIs (OpenWeather, local sources)
- Market price APIs (Kenya Agricultural Commodity Exchange)

**Hosting:**
- Supabase Cloud (database & auth)
- n8n Cloud / Self-hosted
- Pinecone Cloud
- Vercel/Netlify (web dashboard)

### 5.2 Data Architecture

**Supabase Schema:**
```
- users (id, phone, name, location, language, role)
- conversations (id, user_id, messages, context, created_at)
- learning_progress (user_id, course_id, module_id, completed, score)
- indigenous_knowledge (id, title, description, crops, season, location, source)
- crops (id, name, local_name, varieties, planting_calendar)
- market_prices (crop_id, location, price, date)
- community_groups (id, name, ward, members)
```

**Pinecone Collections:**
- `indigenous-knowledge` (ITK practices)
- `crop-guides` (crop-specific advice)
- `climate-data` (seasonal patterns, forecasts)
- `learning-content` (LMS modules)
- `faq` (common questions & answers)

---

## 6. User Journeys

### Journey 1: Farmer Gets Pest Control Advice

1. Farmer sends WhatsApp message: "My tomatoes have white flies, what can I do?"
2. Bot identifies:
   - Crop: Tomatoes
   - Issue: Whitefly infestation
   - User location: Naivasha Ward
3. Bot retrieves:
   - Indigenous pest control methods
   - Organic spray recipes
   - Companion planting advice
4. Bot responds with:
   - 3 ITK solutions (neem spray, garlic solution, wood ash)
   - Step-by-step instructions
   - Visual guides
   - Follow-up reminder in 1 week
5. Bot asks: "Would you like to learn more about natural pest management?" → Links to LMS module

### Journey 2: Committee Leader Accesses Seasonal Planning

1. Grace opens Telegram bot
2. Selects "Seasonal Calendar" from menu
3. Bot asks: "Which crops are you planning for the coming season?"
4. Grace inputs: "Maize, beans, kale"
5. Bot provides:
   - Planting windows based on Nakuru rainfall patterns
   - Recommended varieties for climate resilience
   - Companion planting suggestions
   - Seed source recommendations
6. Bot offers to save this as a community plan
7. Grace shares plan with her ward group via Telegram group

### Journey 3: Youth Learns Value Addition

1. Asha enrolls in "Tomato Processing & Value Addition" course
2. Completes 5 modules:
   - Harvesting & sorting
   - Sauce preparation
   - Packaging & labeling
   - Food safety standards
   - Market pricing
3. Takes assessment quiz (8/10 questions correct)
4. Receives digital certificate
5. Bot connects Asha with local cooperative for market linkage
6. Asha shares certificate on social media

---

## 7. Content Strategy

### 7.1 Knowledge Sources

**Indigenous Knowledge:**
- Community elder interviews
- Ward Climate Committee documentation
- TAJI Fanisi eco-club practices
- Local seed savers
- Traditional healers (pest/disease remedies)

**Scientific/Modern Knowledge:**
- Kenya Agricultural & Livestock Research Organization (KALRO)
- International Centre for Tropical Agriculture (CIAT)
- FAO Climate-Smart Agriculture guides
- Local extension officer reports
- University research papers

**Climate & Market Data:**
- Kenya Meteorological Department
- OpenWeather API
- Kenya Agricultural Commodity Exchange (KACE)
- Local market surveys

### 7.2 Content Curation Process

1. **Collection:** Field teams document practices via forms
2. **Validation:** Agronomists review for accuracy
3. **Contextualization:** Add local language, photos, videos
4. **Vectorization:** Content embedded into Pinecone
5. **Testing:** Community feedback on AI responses
6. **Iteration:** Refine based on usage data

---

## 8. MVP Scope (Hackathon - Day 1)

### Must-Have Features
✅ Telegram bot with basic commands  
✅ AI chatbot responding to 5 crop types (tomato, maize, beans, kale, onion)  
✅ 10 indigenous knowledge practices vectorized  
✅ 1 complete LMS module (Seed Saving Basics)  
✅ User registration & basic profiling  
✅ Demo admin panel for content management  

### Demo Scenarios
1. Farmer asks about maize seed storage → Gets ITK response
2. User enrolls in seed saving course → Completes quiz
3. Admin uploads new indigenous practice → Becomes searchable

### Success Criteria
- Bot responds in < 5 seconds
- 3 team members can demo different user flows
- Content is in English + Swahili
- 15-min end-to-end demo ready

---

## 9. Post-Hackathon Roadmap

### Phase 1: Beta Testing (Month 1-2)
- Deploy to 50 farmers in 2 wards
- Add 5 more LMS modules
- Implement feedback loops
- Add Swahili + Kikuyu language support

### Phase 2: Pilot Launch (Month 3-4)
- Scale to 500 users across 5 wards
- Launch WhatsApp bot
- Add web dashboard
- Integrate live weather data
- Partner with 1 agricultural cooperative

### Phase 3: County Rollout (Month 5-6)
- Expand to all Nakuru wards
- Launch community knowledge contribution feature
- Add market price intelligence
- Develop train-the-trainer program
- Publish impact report

---

## 10. Success Metrics & KPIs

### User Metrics
- **MAU (Monthly Active Users):** 500+ by Month 6
- **Daily Conversations:** 100+ interactions/day
- **User Retention:** 60%+ return within 30 days

### Engagement Metrics
- **Avg Messages/User:** 10+ per month
- **Course Enrollments:** 200+ in 6 months
- **Completion Rate:** 60%+

### Impact Metrics
- **Knowledge Coverage:** 50+ ITK practices documented
- **User Satisfaction:** 4.0+ (1-5 scale)
- **Query Resolution:** 70%+ without human escalation
- **Certification:** 200+ users certified

### Technical Metrics
- **Response Time:** < 3 seconds (95th percentile)
- **Uptime:** 99%+
- **Error Rate:** < 2%

---

## 11. Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Low smartphone penetration | High | Support USSD, SMS fallback |
| Unreliable internet | High | Offline mode, message queuing |
| Low digital literacy | Medium | Voice interface, visual guides |
| Indigenous knowledge validation | Medium | Expert review panel, community voting |
| Data privacy concerns | High | Local hosting option, encryption, consent |
| Language barriers | High | Multi-language support, audio content |
| Funding sustainability | High | Freemium model, grant funding, partnerships |

---

## 12. Ethical Considerations

### Indigenous Knowledge Protection
- Community owns their knowledge
- Attribution to knowledge holders
- Consent required for sharing
- Revenue sharing model for commercial use

### AI Ethics
- Transparent about AI limitations
- No replacement of human extension officers
- Culturally sensitive responses
- Privacy-first data handling
- No discriminatory recommendations

### Accessibility
- Free tier for all basic features
- Low-bandwidth optimization
- Multiple language support
- Screen reader compatibility
- Voice input/output for low literacy

---

## Appendices

### A. Target Crops (Nakuru County)
- Maize, Beans, Potatoes, Tomatoes, Onions, Kale, Spinach, Cabbage, Carrots, Peas

### B. Sample Indigenous Practices to Document
1. Banana stem liquid fertilizer
2. Wood ash for pest control
3. Companion planting patterns
4. Traditional seed treatment methods
5. Moon phase planting calendar
6. Natural mulching techniques
7. Soil regeneration practices
8. Water harvesting methods
9. Storage pest control (ash, herbs)
10. Crop rotation patterns

### C. Learning Path Topics
1. Climate-Smart Farming Foundations
2. Seed Sovereignty & Saving
3. Soil Health & Regeneration
4. Natural Pest & Disease Management
5. Water Conservation Techniques
6. Greenhouse Production
7. Value Addition & Processing
8. Cooperative Formation & Management
9. Market Access & Pricing
10. Climate Adaptation Strategies

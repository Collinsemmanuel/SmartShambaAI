# Working with Claude - ShamabSmart Development Guide

## Purpose
This document helps the development team effectively collaborate with Claude AI during the ShamabSmart hackathon and ongoing development.

---

## Quick Reference Commands

### Code Generation
```
Generate [component type] for [specific feature]
Include error handling and TypeScript types
Follow n8n/Supabase best practices
```

### Debugging
```
Here's the error: [paste error]
Context: [what you were trying to do]
Stack: [relevant stack - n8n, Supabase, Pinecone]
```

### Architecture Decisions
```
I need to decide between [Option A] and [Option B]
Constraints: [time, resources, scalability needs]
Trade-offs to consider: [list]
```

### Knowledge Base Prep
```
Help me structure this indigenous knowledge for vectorization:
[raw content]
Target format: JSON with metadata fields
```

---

## Project Context to Provide

When starting a new chat or asking complex questions, give Claude this context:

```
Project: ShamabSmart (TAJI-ALIS)
Stack: n8n, Supabase, Pinecone, OpenAI GPT-4
Platform: Telegram bot (MVP), WhatsApp (later), Web dashboard
Target users: Nakuru County farmers, Ward Climate Committees
Core features: AI agro-advisor + LMS
Hackathon: 1-day prototype, then iterative development
```

---

## Best Practices for Each Development Area

### 1. n8n Workflow Design

**Effective Prompts:**
```
Create an n8n workflow for:
- Trigger: Telegram message received
- Process: Extract crop name and issue type
- Query: Pinecone for relevant indigenous knowledge
- Generate: AI response using OpenAI with context
- Respond: Send formatted message back to Telegram
Include error handling for failed API calls
```

**What to Avoid:**
❌ "Build the entire bot workflow"  
✅ "Create the message processing node that extracts crop type and issue from user input"

**Tips:**
- Break complex workflows into smaller node chains
- Ask for specific nodes at a time
- Request JSON schemas for n8n import
- Ask about webhook configurations and triggers

---

### 2. Supabase Schema & Queries

**Effective Prompts:**
```
Design Supabase table schema for:
- User profiles (phone, location, language preference, role)
- Conversation history (user_id, messages JSON, context, timestamp)
Include RLS policies for user privacy
Add indexes for common queries
```

**Query Optimization:**
```
Write Supabase query to:
- Get user's last 10 conversations
- Join with indigenous_knowledge table
- Filter by crop type = "maize"
- Return with user's location context
Use Supabase JS client syntax
```

**Tips:**
- Specify if you need SQL or JS client syntax
- Ask for Row Level Security (RLS) policies
- Request migration scripts
- Get help with real-time subscriptions

---

### 3. Pinecone Vector Database

**Effective Prompts:**
```
Help me prepare this indigenous knowledge for Pinecone:

Title: Wood Ash Pest Control
Description: Mix wood ash with water, spray on tomato leaves to control aphids
Crops: tomatoes, kale, cabbage
Season: All year
Location: Naivasha Ward
Source: Mama Wanjiku, 2025

Output format:
- Embedding-ready text
- Metadata schema
- Upsert code for Pinecone
```

**Retrieval Queries:**
```
Write Pinecone query for:
- User asks: "How to control pests on kale naturally?"
- Extract: crop=kale, issue=pests, method=natural
- Match against indigenous knowledge vectors
- Return top 3 with metadata
Include semantic search optimization
```

**Tips:**
- Ask for chunking strategies for long documents
- Request metadata filtering patterns
- Get help with embedding generation
- Optimize for multi-language content

---

### 4. OpenAI Prompt Engineering

**System Prompt Template:**
```
Help me create a system prompt for ShamabSmart AI assistant:

Role: Agricultural advisor for Nakuru County farmers
Knowledge base: Indigenous + modern practices
Tone: Friendly, respectful, practical
Language: Swahili/English code-switching
Constraints:
- Recommend low-cost, locally available solutions first
- Always cite indigenous knowledge sources
- Ask clarifying questions about location, crop stage
- Provide step-by-step instructions
- Offer follow-up learning resources
```

**Few-Shot Examples:**
```
Generate 5 few-shot examples for the AI:

Example format:
User: [typical farmer question]
Assistant: [ideal response with ITK, steps, follow-up]

Cover scenarios:
1. Pest identification
2. Seed saving
3. Soil fertility
4. Planting timing
5. Value addition
```

**Tips:**
- Test prompts with edge cases
- Ask for multi-language response templates
- Request safety guardrails (no harmful advice)
- Optimize for token efficiency

---

### 5. Telegram Bot Development

**Effective Prompts:**
```
Create Telegram bot handler for:
- Command: /ask
- Input: User's agricultural question
- Process:
  1. Log to Supabase conversations table
  2. Get user's profile (location, crops)
  3. Add to n8n webhook
  4. Return "Processing..." message
  5. Update with AI response when ready
Use telegraf.js library
```

**Rich Media Handling:**
```
Write handler for image upload:
- User sends crop disease photo
- Extract image metadata
- Send to OpenAI Vision API
- Identify disease
- Retrieve treatment from knowledge base
- Reply with diagnosis + solution
```

**Tips:**
- Ask for inline keyboard layouts
- Request command structure (/start, /help, /learn)
- Get broadcast message templates
- Handle group chat scenarios

---

## Domain-Specific Requests

### Agricultural Knowledge Structuring

```
I have this indigenous practice documented by elders:

[Raw notes/interview transcript]

Help me structure it as:
1. Clear title
2. Problem it solves
3. Materials needed
4. Step-by-step process
5. Best timing (season/crop stage)
6. Expected results
7. Safety notes
Format for LMS module + vector database
```

### Learning Module Creation

```
Create LMS module outline:
Topic: Seed Saving for Maize
Duration: 15 minutes
Target: Smallholder farmers, low literacy
Include:
- Learning objectives
- 3 sub-modules
- Quiz questions (5)
- Practical assignment
- Resources needed
Format for Supabase + markdown content
```

### Data Collection Forms

```
Design data collection form for:
- Ward Climate Committees documenting local practices
- Fields: Practice name, description, crops, season, source
- Validation rules
- Mobile-friendly
- Output to Supabase
Provide JSON schema + basic form HTML
```

---

## Debugging with Claude

### Provide This Information:

1. **What you're trying to do:**
   "Sending user message from Telegram to n8n webhook, then querying Pinecone"

2. **What's happening:**
   "n8n workflow triggers but Pinecone query returns empty"

3. **Error messages:**
   ```
   [Paste full error stack]
   ```

4. **Relevant code:**
   ```javascript
   // Your code snippet
   ```

5. **Environment:**
   "n8n Cloud, Pinecone free tier, using OpenAI embeddings model text-embedding-3-small"

### Example Debug Request:

```
I'm getting this error in my n8n workflow:

Error: Pinecone query returned no results
Node: Query Knowledge Base
Input: "How to save bean seeds?"

Here's my query code:
[paste code]

My Pinecone index has 50 documents about seed saving.
Embedding model: text-embedding-3-small
Dimension: 1536

What's wrong?
```

---

## Iterative Development Pattern

Use this flow for rapid prototyping:

1. **Start Small:**
   "Create a minimal Telegram bot that echoes messages back"

2. **Add Layer:**
   "Now add Supabase user lookup before echoing"

3. **Integrate AI:**
   "Replace echo with OpenAI query using user message"

4. **Add Context:**
   "Include user's location and crop history in prompt"

5. **Enhance:**
   "Add Pinecone retrieval for relevant indigenous knowledge"

6. **Refine:**
   "Optimize prompt for better farmer-friendly responses"

---

## Specialized Requests

### Multi-Language Support

```
Help me make this response template work in Swahili and English:

Template:
"Based on your location in {ward}, the best time to plant {crop} is {timing}. 
Here's how: {steps}"

Generate:
- Translation framework
- Language detection logic
- Code-switching patterns
- Cultural adaptation notes
```

### Accessibility Features

```
Design voice interface for:
- Low-literacy farmers
- SMS-based interaction (no smartphone)
- USSD menu structure
- Voice message transcription

Convert this chatbot flow to voice commands:
[paste flow]
```

### Analytics & Insights

```
Create Supabase queries for admin dashboard:
1. Most asked questions (last 30 days)
2. Popular crops by ward
3. Course completion rates
4. User engagement trends
5. Knowledge gaps (unanswered queries)

Output format: SQL + visualization suggestions
```

---

## Code Review Requests

```
Review this code for:
- Security issues (API keys, SQL injection)
- Performance bottlenecks
- Error handling gaps
- Supabase RLS compliance
- n8n best practices

[paste code]

Provide:
- Issues found
- Suggested fixes
- Optimization opportunities
```

---

## Testing Scenarios

```
Generate test cases for:
Feature: Pest control advice for tomatoes

Cover:
1. Happy path (clear question)
2. Vague input ("my plant is sick")
3. Unsupported crop
4. Missing user location
5. Pinecone empty response
6. OpenAI timeout
7. Multi-language query

Format: Jest test suite / Manual test script
```

---

## Documentation Requests

```
Generate documentation for:
- API endpoint: POST /telegram-webhook
- Purpose, parameters, response format
- Error codes
- Rate limits
- Example requests

Audience: Future developers
Format: Markdown with code examples
```

---

## Gotchas & Reminders

### n8n
- Workflows are JSON - always ask for export-ready format
- Credentials need to be configured separately
- Test with sample data before production

### Supabase
- RLS policies are crucial for security
- Real-time requires table-level config
- Free tier has connection limits

### Pinecone
- Embeddings must match index dimension
- Metadata filtering is case-sensitive
- Upsert limits on free tier

### OpenAI
- Token limits affect conversation history
- Rate limits apply per API key
- Cost management is important

---

## Quick Wins During Hackathon

Ask Claude for these ready-to-use components:

1. **Telegram bot starter template** with command structure
2. **Supabase schema** for MVP tables
3. **Sample indigenous knowledge dataset** (10 practices in JSON)
4. **n8n workflow JSON** for message processing
5. **System prompt** for agricultural advisor AI
6. **Test conversation scenarios** (20 Q&A pairs)
7. **Admin dashboard queries** (user stats, popular topics)
8. **Error handling middleware** for n8n nodes
9. **Message templates** in Swahili + English
10. **Demo script** for 15-minute presentation

---

## When You're Stuck

**Pattern:**
1. Explain what you're building
2. Show what you've tried
3. Share the error/unexpected behavior
4. Ask for specific next step

**Example:**
```
I'm building a Telegram bot that queries Pinecone for farming advice.

I've set up:
✅ Telegram bot with telegraf.js
✅ Pinecone index with 10 test documents
✅ OpenAI API key configured

Problem:
❌ Bot receives message but n8n webhook never triggers

Error: None - webhook just doesn't fire

What I've checked:
- Webhook URL is correct
- n8n workflow is active
- Telegram webhook is set

What should I check next?
```

---

## Advanced Use Cases

### Vector Search Optimization
```
My Pinecone searches aren't returning relevant results.

Query: "How to make natural fertilizer?"
Expected: Documents about composting, manure, indigenous techniques
Actual: Random crop guides

Current approach:
- Embedding user query with text-embedding-3-small
- Searching top_k=5
- No metadata filters

How can I improve relevance?
```

### Conversation Context Management
```
Design conversation state management:
- User asks about maize pests
- Bot responds with options
- User selects "natural methods"
- Bot provides ITK practices
- User asks "what about beans?" <- needs context

How to maintain context across messages in Supabase?
Structure for conversation history?
```

### Content Curation Workflow
```
Create workflow for community knowledge contribution:
1. Ward committee member submits practice via Telegram
2. Form captures: title, description, crops, photos
3. Auto-save to Supabase (status: pending)
4. Notify admin for review
5. Admin approves → vectorize → add to Pinecone
6. Notify contributor

Design the n8n workflow + Supabase tables + Telegram forms
```

---

## Remember

- **Be specific** about what you need
- **Provide context** about the user/scenario
- **Share errors** completely (full stack trace)
- **Ask for examples** not just theory
- **Iterate quickly** - test, get feedback, refine

Claude is your co-pilot. The clearer your communication, the better the code! 🚀

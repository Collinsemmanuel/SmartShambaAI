# WhatsApp Bot Enhanced Setup Guide

## Overview

The enhanced WhatsApp bot now includes:

1. **Extension Services Data** - Agricultural officers, veterinary clinics, agrovets contacts
2. **Serper API Fallback** - Web search for out-of-scope queries
3. **Smart Routing** - Intelligent decision on when to use web search
4. **Contact-Aware Responses** - Properly formatted phone numbers and addresses

## Architecture

```
Farmer Message
      │
      ▼
┌─────────────────┐
│ Extract & Parse │ ─── Detect language, commands, contact queries
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
Command?   AI Path
    │         │
    ▼         ▼
Static    Pinecone Search (Extension + General Knowledge)
Response       │
               ▼
         Check Confidence
               │
        ┌──────┴──────┐
        ▼             ▼
   Score > 0.45   Score < 0.45
        │             │
        ▼             ▼
   Use Pinecone   Serper Fallback
        │             │
        └──────┬──────┘
               ▼
         Build Context (Pinecone + Web Results)
               │
               ▼
         Groq LLM (Enhanced System Prompt)
               │
               ▼
         WhatsApp Formatted Response
```

## New Commands

| Command | Description |
|---------|-------------|
| `start` | Welcome message with all features |
| `help` | Usage guide |
| `courses` | Available courses |
| `contacts` | Quick access to extension office contacts |
| `enroll [course]` | Enroll in a course |

## Setup Instructions

### 1. Add Serper API Key

Get your API key from [https://serper.dev/](https://serper.dev/) (free tier available)

Add to `.env`:
```bash
SERPER_API_KEY=your_actual_serper_api_key
```

### 2. Create Serper Credential in n8n

1. Go to n8n: https://n8n.srv952367.hstgr.cloud
2. Navigate to **Credentials** → **Add Credential**
3. Select **Header Auth**
4. Configure:
   - **Name**: `Serper API`
   - **Header Name**: `X-API-KEY`
   - **Header Value**: `your_serper_api_key`
5. Save

### 3. Import the Enhanced Workflow

1. Go to **Workflows** → **Import from File**
2. Select: `workflows/whatsapp-enhanced-serper.json`
3. Update credential references:
   - `Twilio Auth` - HTTP Basic Auth (SID:Token)
   - `Supabase Auth` - Header Auth (apikey)
   - `Cohere API` - Header Auth (Authorization: Bearer)
   - `Pinecone API` - Header Auth (Api-Key)
   - `Serper API` - Header Auth (X-API-KEY)

### 4. Verify Credentials

Required credentials in n8n:

| Name | Type | Header/Value |
|------|------|--------------|
| Twilio Auth | HTTP Basic | SID:AuthToken |
| Supabase Auth | Header | apikey: anon_key |
| Cohere API | Header | Authorization: Bearer [key] |
| Pinecone API | Header | Api-Key: [key] |
| Serper API | Header | X-API-KEY: [key] |
| Groq API | Native | API Key |

### 5. Activate Workflow

1. Open the imported workflow
2. Click **Activate** toggle
3. Test with a WhatsApp message

## Knowledge Base Content

The Pinecone index now contains:

| Type | Count | Description |
|------|-------|-------------|
| Extension Services | 16 | County & sub-county offices, contacts |
| Veterinary Services | 7 | Vet clinics, agrovets, AI services |
| Indigenous Knowledge | 10 | Traditional farming practices |
| Crop Guides | 5 | Maize, beans, tomato, kale, onion |
| Climate Data | 8 | Ward-specific climate info |

## Query Examples

### Contact Queries (Uses Pinecone Extension Data)
- "Vet clinic in Nakuru"
- "Extension officer for Njoro"
- "Agrovet contacts Rongai"
- "KALRO helpline number"
- "Agricultural office Molo"

### Agricultural Queries (Uses Pinecone + ITK)
- "How to control aphids on tomatoes"
- "Best maize variety for Molo"
- "Natural fertilizer for sukuma wiki"

### Out-of-Scope Queries (Triggers Serper Fallback)
- "Current maize prices in Kenya"
- "Government subsidies 2025"
- "Upcoming agricultural events Nakuru"

## Serper Fallback Logic

The bot uses Serper when:
1. Pinecone top score < 0.45
2. Query is NOT a contact/extension query
3. Query seems to need current/real-time info

Serper searches with:
- Location: Kenya (gl=ke)
- Language: English
- Results: Top 5

## Response Format

The bot formats responses for WhatsApp:
- **Bold** for headers using `*text*`
- Bullet points with `•`
- Phone numbers with 📞 emoji
- Locations with 📍 emoji
- Links formatted as plain URLs
- Max 1500 characters
- Footer with help commands

## Logging

All conversations are logged to Supabase with:
- User message
- AI response
- Knowledge sources count
- Top Pinecone score
- Whether web search was used

## Troubleshooting

### "Serper API error"
- Verify API key is correct
- Check Serper dashboard for usage limits
- Ensure Header Auth credential is configured as `X-API-KEY`

### "No extension contacts showing"
- Re-run vectorization: `npm run vectorize`
- Verify Pinecone has 46 vectors
- Check query confidence threshold (0.55 for contacts)

### "Bot not responding"
- Check n8n workflow is active
- Verify Twilio webhook URL matches
- Check n8n execution logs for errors

## Files Created/Modified

```
workflows/
  └── whatsapp-enhanced-serper.json    # New enhanced workflow

data/extension-services/
  ├── nakuru-extension-offices.json    # County & sub-county offices
  └── nakuru-veterinary-agrovets.json  # Vet clinics & agrovets

scripts/vectorization/
  └── prepare-data.js                  # Updated to include extension data

.env
  └── SERPER_API_KEY                   # New environment variable
```

## Quick Test

Send these messages to test the bot:

1. `contacts` - Should show quick contacts list
2. "Extension officer Njoro" - Should show Ms. Kirui Muthoni +254 722 285086
3. "Vet clinic Nakuru" - Should show Nairobi Vet Centre contacts
4. "Current maize prices" - Should trigger Serper and include web links
5. "How to control aphids" - Should use ITK knowledge base

# n8n Credentials Setup Guide for ShamabSmart

This guide explains how to configure the required credentials in your n8n instance.

## Supported Channels

| Channel | Workflow File | Status |
|---------|--------------|--------|
| Telegram | `telegram-message-handler.json` | Ready |
| WhatsApp (Twilio) | `whatsapp-message-handler.json` | Ready |

---

## Required Credentials

### 1. Cohere API (for Embeddings)

**Type:** HTTP Header Auth

| Field | Value |
|-------|-------|
| Name | `Cohere API` |
| Header Name | `Authorization` |
| Header Value | `Bearer YOUR_COHERE_API_KEY` |

Get your API key from: https://dashboard.cohere.com/api-keys

---

### 2. Groq API (for LLM Chat)

**Type:** HTTP Header Auth

| Field | Value |
|-------|-------|
| Name | `Groq API` |
| Header Name | `Authorization` |
| Header Value | `Bearer YOUR_GROQ_API_KEY` |

Get your API key from: https://console.groq.com/keys

---

### 3. Pinecone API (for Vector Search)

**Type:** HTTP Header Auth

| Field | Value |
|-------|-------|
| Name | `Pinecone API` |
| Header Name | `Api-Key` |
| Header Value | `YOUR_PINECONE_API_KEY` |

Get your API key from: https://app.pinecone.io

**Index Information:**
- Index Name: `shamba-pay-1024`
- Host: `https://shamba-pay-1024-fos7gmu.svc.aped-4627-b74a.pinecone.io`
- Dimensions: 1024 (Cohere embeddings)

---

### 4. Supabase API (for User Data & Logging)

**Type:** HTTP Header Auth

| Field | Value |
|-------|-------|
| Name | `Supabase API` |
| Header Name | `apikey` |
| Header Value | `YOUR_SUPABASE_ANON_KEY` |

Also add a second header for authentication:
| Field | Value |
|-------|-------|
| Header Name | `Authorization` |
| Header Value | `Bearer YOUR_SUPABASE_ANON_KEY` |

Get your keys from: https://app.supabase.com/project/YOUR_PROJECT/settings/api

---

### 5. Twilio API (for WhatsApp)

**Type:** HTTP Basic Auth

| Field | Value |
|-------|-------|
| Name | `Twilio API` |
| Username | `YOUR_TWILIO_ACCOUNT_SID` |
| Password | `YOUR_TWILIO_AUTH_TOKEN` |

Get your credentials from: https://console.twilio.com

**WhatsApp Sandbox Setup:**
1. Go to Twilio Console > Messaging > Try it Out > Send a WhatsApp message
2. Follow the sandbox setup instructions
3. Note your WhatsApp sandbox number (format: `whatsapp:+14155238886`)

For production, apply for a WhatsApp Business API number.

---

## Environment Variables

Set these in your n8n instance (Settings > Environment Variables):

```
# Supabase
SUPABASE_URL=https://your-project.supabase.co

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_telegram_bot_token

# Twilio WhatsApp
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

---

## Database Tables Required (Supabase)

### users table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id TEXT UNIQUE NOT NULL,
  name TEXT,
  username TEXT,
  ward TEXT DEFAULT 'Nakuru',
  language TEXT DEFAULT 'en',
  role TEXT DEFAULT 'farmer',
  weather_alerts BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### conversations table
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  telegram_id TEXT NOT NULL,
  messages JSONB NOT NULL,
  context JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Importing Workflows

1. Go to your n8n instance: https://n8n.srv952367.hstgr.cloud
2. Click "Workflows" > "Import from File"
3. Import the following files from `/workflows/`:
   - `telegram-message-handler.json` (Telegram bot workflow)
   - `whatsapp-message-handler.json` (WhatsApp bot workflow via Twilio)
   - `weather-alerts.json` (Daily weather alerts)
   - `lms-enrollment.json` (Course enrollment)

4. After import, update credential references if needed

---

## Setting Up Telegram Webhook

After importing the telegram-message-handler workflow:

1. Activate the workflow
2. Copy the webhook URL (should be like: `https://n8n.srv952367.hstgr.cloud/webhook/telegram-webhook`)
3. Set the webhook with Telegram:

```bash
curl -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://n8n.srv952367.hstgr.cloud/webhook/telegram-webhook"}'
```

---

## Setting Up WhatsApp Webhook (Twilio)

After importing the whatsapp-message-handler workflow:

1. Activate the workflow
2. Copy the webhook URL: `https://n8n.srv952367.hstgr.cloud/webhook/whatsapp-webhook`
3. Go to Twilio Console > Messaging > Settings > WhatsApp Sandbox Settings
4. Set the webhook URL:
   - **When a message comes in:** `https://n8n.srv952367.hstgr.cloud/webhook/whatsapp-webhook`
   - **HTTP Method:** POST

### For Production WhatsApp Business API:
1. Apply for WhatsApp Business API access via Twilio
2. Update the webhook URL in your Twilio WhatsApp Sender configuration
3. Update `TWILIO_WHATSAPP_NUMBER` to your production number

---

## Testing

### Telegram
1. Send `/start` to your Telegram bot
2. Ask a farming question: "How do I control pests on tomatoes?"
3. Check n8n execution logs for any errors

### WhatsApp
1. Send the sandbox join message to the Twilio WhatsApp number (e.g., "join <sandbox-code>")
2. Send `start` or `help` to test commands
3. Ask a farming question: "How do I control pests on tomatoes?"
4. Check n8n execution logs for any errors

---

## API Providers Summary

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| Cohere | Embeddings | 1000 calls/month |
| Groq | LLM Chat | Very generous |
| Pinecone | Vector DB | 1 index free |
| Supabase | Database | 500MB free |
| Telegram | Bot API | Free |
| Twilio | WhatsApp API | $15 free credit |

---

## Multi-Channel Architecture

```
                    ┌──────────────────┐
    Telegram ──────►│   n8n Webhook    │
                    │  /telegram-webhook│
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
    WhatsApp ──────►│   n8n Webhook    │──────► Supabase (users, conversations)
    (Twilio)        │ /whatsapp-webhook│              │
                    └────────┬─────────┘              │
                             │                        │
                    ┌────────▼─────────┐              │
                    │  AI Pipeline     │◄─────────────┘
                    │ Cohere → Pinecone│
                    │ → Groq LLM       │
                    └────────┬─────────┘
                             │
              ┌──────────────┴──────────────┐
              │                              │
    ┌─────────▼──────────┐    ┌─────────────▼────────────┐
    │ Telegram sendMessage│    │ Twilio WhatsApp Message │
    │ api.telegram.org    │    │ api.twilio.com          │
    └─────────────────────┘    └──────────────────────────┘
```

Both channels share:
- Same AI knowledge base (Pinecone + Cohere)
- Same LLM (Groq Llama 3.1)
- Same database (Supabase)
- Unified user tracking with platform field

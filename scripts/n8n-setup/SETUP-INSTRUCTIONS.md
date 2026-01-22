# ShamabSmart n8n Manual Setup Instructions

## API Test Results

| API | Status | Notes |
|-----|--------|-------|
| Cohere | ✅ Working | Embeddings (1024 dimensions) |
| Groq | ❌ Invalid Key | Need new key from console.groq.com |
| Pinecone | ✅ Working | 23 vectors in shamba-pay-1024 index |
| Supabase | ✅ Working | Database connected |
| Twilio | ✅ Working | Account active |
| n8n | ✅ Working | 100 workflows found |

## Required Action: Get New Groq API Key

1. Go to https://console.groq.com/keys
2. Create a new API key
3. Update `.env` file:
   ```
   GROQ_API_KEY=gsk_your_new_key_here
   ```

---

## Manual n8n Setup Steps

### Step 1: Login to n8n

URL: https://n8n.srv952367.hstgr.cloud

### Step 2: Create Credentials

Go to: **Home > Credentials > Add Credential**

#### 1. Cohere API (HTTP Header Auth)
- **Name:** Cohere API
- **Header Name:** Authorization
- **Header Value:** Bearer 8IjWWMiZOwwAIEWR0hd9QXUSjXuYlysj1dpW6cTi

#### 2. Groq API (HTTP Header Auth)
- **Name:** Groq API
- **Header Name:** Authorization
- **Header Value:** Bearer [YOUR_NEW_GROQ_KEY]

#### 3. Pinecone API (HTTP Header Auth)
- **Name:** Pinecone API
- **Header Name:** Api-Key
- **Header Value:** pcsk_4xa4sZ_J9miiNxBwnwyUm2fd1fS9mKoyUUkM4ddGnxCAqScikRdCutEzhqwDgK73NZKyVN

#### 4. Supabase API (HTTP Header Auth)
- **Name:** Supabase API
- **Header Name:** apikey
- **Header Value:** eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1aXdueGxlc3pxcXBncGFraHNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkwNjIxMTUsImV4cCI6MjA4NDYzODExNX0.vZVSVTLGijnVATQqb89OcYYq7e09KBn_b0PxNR7evK4

#### 5. Twilio API (HTTP Basic Auth)
- **Name:** Twilio API
- **Username:** AC7bfa5efeaa7dffdf3a8aa0ca04833e88
- **Password:** d8bcd003188bcd0b2afdab8c3c589ed3

### Step 3: Set Environment Variables

Go to: **Settings > Environment Variables**

Add these variables:

```
SUPABASE_URL=https://wuiwnxleszqqpgpakhsi.supabase.co
PROJECT_URL=https://wuiwnxleszqqpgpakhsi.supabase.co
TELEGRAM_BOT_TOKEN=7836425697:AAHgr80-vMpANrXhTOKlAzUhFsn_EdnBTo8
TWILIO_ACCOUNT_SID=AC7bfa5efeaa7dffdf3a8aa0ca04833e88
TWILIO_AUTH_TOKEN=d8bcd003188bcd0b2afdab8c3c589ed3
TWILIO_WHATSAPP_NUMBER=whatsapp:+254783081863
```

### Step 4: Import Workflows

Go to: **Home > Workflows > Import from File**

Import these files from `/workflows/`:
1. `whatsapp-message-handler.json`
2. `telegram-message-handler.json`

### Step 5: Update Workflow Credentials

After importing, open each workflow and update the credential references:
- "Cohere API" → Select the Cohere API credential you created
- "Groq API" → Select the Groq API credential
- "Pinecone API" → Select the Pinecone API credential
- "Supabase API" → Select the Supabase API credential
- "Twilio API" → Select the Twilio API credential

### Step 6: Activate Workflows

1. Open each workflow
2. Toggle the "Active" switch to ON
3. Note the webhook URLs:
   - Telegram: `https://n8n.srv952367.hstgr.cloud/webhook/telegram-webhook`
   - WhatsApp: `https://n8n.srv952367.hstgr.cloud/webhook/whatsapp-webhook`

### Step 7: Configure Twilio WhatsApp Webhook

1. Go to Twilio Console > Messaging > Settings > WhatsApp Sandbox Settings
2. Set "When a message comes in" to:
   ```
   https://n8n.srv952367.hstgr.cloud/webhook/whatsapp-webhook
   ```
3. Method: POST

---

## Testing

### Test APIs
```bash
cd scripts/n8n-setup
node test-apis.js
```

### Test WhatsApp (after setup)
Send a WhatsApp message to your Twilio sandbox number with:
- `start` - Get welcome message
- `help` - Get help menu
- `courses` - List available courses
- Any question like "How do I control pests on tomatoes?"

---

## Troubleshooting

### Webhook returns 404
- Workflow not activated
- Check workflow is active in n8n

### Invalid API Key errors
- Verify credentials are correctly entered
- Check API keys haven't expired

### No response from bot
- Check n8n execution logs
- Verify all credentials are connected in workflow

---

## Files Created

```
scripts/n8n-setup/
├── package.json
├── setup-n8n-credentials.js    # Playwright automation (optional)
├── setup-via-api.js            # API-based setup
├── test-apis.js                # API testing script
└── SETUP-INSTRUCTIONS.md       # This file
```

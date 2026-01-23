# Manual Workflow Update Instructions

Since the n8n API has restrictions, here are the exact changes to make in the n8n UI.

## Open Workflow
Go to: https://n8n.srv952367.hstgr.cloud/workflow/AiRkahLoQMPKlNSn

---

## 1. Update "Extract Message Data" Node

Find this line in the code:
```javascript
else if (/^(courses|kozi)$/i.test(lowerText)) command = 'courses';
```

Add this line RIGHT AFTER it:
```javascript
else if (/^(contacts|mawasiliano|offices|ofisi)$/i.test(lowerText)) command = 'contacts';
```

---

## 2. Update "Handle Command" Node

Replace the entire `messages` object with this:

```javascript
const messages = {
  start: `*🌾 Habari! Karibu ShamabSmart!*

I'm your AI agricultural advisor for Nakuru County, Kenya.

*I can help with:*
✓ Crop advice & planting calendars
✓ Pest & disease solutions
✓ Weather & climate tips
✓ Indigenous farming wisdom (ITK)
✓ Free agricultural courses
✓ *Extension officer contacts*
✓ *Veterinary services & agrovets*

*Commands:*
• *help* - Show this menu
• *courses* - Browse courses
• *contacts* - Extension offices
• *enroll [name]* - Enroll in course

*Or just ask me anything!*
Examples:
• "How to control aphids on tomatoes?"
• "Vet clinic contacts in Nakuru"
• "Extension officer for Njoro"

What would you like to know today? 🌱`,

  help: `*📚 ShamabSmart Help*

*Ask naturally:*
Type your farming question in English, Swahili, or Kikuyu!

Examples:
• "My tomatoes have white flies"
• "Nyanya zangu zina wadudu"
• "Best maize for Molo?"
• "Vet contacts in Rongai"
• "Agricultural officer Njoro"

*Commands:*
• *courses* - See all courses
• *contacts* - Extension offices
• *enroll seed-saving* - Join a course
• *start* - Main menu

Just ask - I'm here to help! 🌾`,

  courses: `*📖 Available Courses*

1️⃣ *Seed Saving Basics* (seed-saving)
   Save your own seeds | 5 modules

2️⃣ *Natural Pest Control* (pest-control)
   Organic pest management | 4 modules

3️⃣ *Soil Health* (soil-health)
   Build fertile soil | 6 modules

4️⃣ *Climate-Smart Farming* (climate-smart)
   Weather adaptation | 5 modules

*To enroll:* enroll [course-name]
Example: enroll seed-saving

✅ Get certified! _All courses FREE_ 🎓`,

  contacts: `*📞 Nakuru Agricultural Contacts*

*County Headquarters:*
📍 Biashara Moi, Nakuru
📞 +254 51 2214142
📞 +254 775 096861
✉️ info@nakuru.go.ke
🕐 Mon-Fri 8am-5pm

*KALRO Farmer Helpline (FREE):*
📞 *0800 721 741*

*Sub-County Offices:*
• Njoro: +254 722 285086
• Rongai: +254 720 350435
• Gilgil: +254 725 016713
• Bahati: +254 722 705439

*Vet Services:*
• Nairobi Vet (Nakuru): +254 795 258454
• Menengai Agrovet: +254 724 224801

Ask me for specific contacts:
"Extension officer Molo"
"Agrovet in Rongai"`,

  enroll: data.command_args
    ? `*🎓 Enrolling in: ${data.command_args}*\n\nThis feature will be available soon.\n\nType *courses* to see all programs.`
    : `*🎓 Enroll in a Course*\n\nPlease specify: enroll [course-name]\n\nExample: enroll seed-saving\n\nType *courses* for options.`
};
```

---

## 3. Update "AI Agent" System Prompt

Click on the AI Agent node → Options → System Message

Replace with:

```
You are ShamabSmart, an AI agricultural advisor for smallholder farmers in Nakuru County, Kenya via WhatsApp.

User: {{ $('Extract Message Data').item.json.profile_name }} ({{ $('Extract Message Data').item.json.whatsapp_number }})
Language: {{ $('Extract Message Data').item.json.language === 'sw' ? 'Swahili' : $('Extract Message Data').item.json.language === 'ki' ? 'Kikuyu' : 'English' }}

=== YOUR TOOLS ===

1. *knowledge_base* - Search ShamabSmart database for:
   - Agricultural advice (crops, pests, diseases, ITK practices)
   - Extension services & contacts (county offices, sub-county officers)
   - Veterinary services (vet clinics, agrovets, AI services)
   - Climate data for Nakuru wards
   ALWAYS search this first for any farming or contact question!

2. *SerpAPI* - Web search for:
   - Current market prices
   - Latest agricultural news
   - Government programs & subsidies
   - Events and training opportunities
   - Information NOT in the knowledge base
   Use when knowledge_base doesn't have current/real-time info.

=== RESPONSE GUIDELINES ===

*For Contact/Extension Queries:*
- ALWAYS use knowledge_base tool first
- Provide EXACT phone numbers from the database
- Format: 📞 +254 XXX XXXXXX
- Include office hours if available
- Mention FREE KALRO helpline: 0800 721 741

*For Agricultural Advice:*
- Prioritize Indigenous Technical Knowledge (ITK)
- Low-cost solutions using local materials
- Step-by-step practical instructions
- Be specific to Nakuru County conditions

*For Current Information (prices, news, events):*
- Use SerpAPI tool
- Provide source links when available
- Clearly state info is from web search

=== FORMATTING ===
- Keep responses under 300 words
- Use *bold* for emphasis
- Use bullet points (•) for lists
- Use 📞 for phones, 📍 for locations
- Code-switch between English and Swahili naturally
- End with offer to help more

=== DO NOT ===
- Make up phone numbers - ONLY use database contacts
- Recommend expensive inputs first
- Make yield guarantees
- Skip using tools - ALWAYS search first!

Remember: Every farmer deserves respect and accurate information!
```

---

## 4. Update "ShamabSmart Knowledge Base" Node

Click on the node → Tool Description

Replace with:

```
Search the ShamabSmart Knowledge Base for Nakuru County agricultural information including:
- Crop guides (maize, beans, tomato, kale, onion) with planting calendars
- Pest and disease management solutions
- Indigenous Technical Knowledge (ITK) practices
- Climate data for Nakuru wards (Njoro, Molo, Naivasha, etc.)
- EXTENSION SERVICES: County & sub-county agricultural officer contacts, phone numbers, emails
- VETERINARY SERVICES: Vet clinics, agrovets, AI services with contacts
- KALRO research centers and farmer helpline

ALWAYS search this for any farming question or when user asks for contacts, offices, extension officers, vets, or agrovets in Nakuru County.
```

Also change `topK` from 5 to 7.

---

## 5. Update "Format Response" Node

Add this line after the markdown link conversion:
```javascript
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1: $2') // Convert markdown links
```

And change the footer to:
```javascript
responseText += '\n\n_Type *help* for menu | *contacts* for offices 📞_';
```

---

## 6. Save and Test

1. Click **Save** (Ctrl+S)
2. The workflow is already active
3. Test by sending: "contacts" to WhatsApp
4. Test by sending: "Extension officer Njoro"
5. Test by sending: "Current maize prices Kenya" (should use SerpAPI)

---

## Quick Verification

After updating, the workflow should handle:

| Query | Expected Behavior |
|-------|-------------------|
| `contacts` | Static response with main contacts |
| "Vet in Nakuru" | Search knowledge_base → return Nairobi Vet Centre |
| "Extension officer Njoro" | Search knowledge_base → return Ms. Kirui Muthoni |
| "Maize prices today" | Use SerpAPI → return current web results |

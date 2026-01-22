# PEGGY - Data Collection & Partnerships Lead

## Role: Strategist & Pitcher | Field Data Collection

**Mission:** Gather real-world agricultural knowledge, contacts, and partnerships from Nakuru County organizations to power the ShamabSmart knowledge base.

---

## Priority Legend
- **P0** - CRITICAL - Must complete this week
- **P1** - HIGH - Complete within 2 weeks
- **P2** - MEDIUM - Complete within 1 month
- **P3** - LOW - Nice to have

---

## PHASE 1: ORGANIZATION MAPPING (Week 1)

### Government Agencies

- [ ] **P0** | Contact Nakuru County Agriculture Department
  - Get contact for County Director of Agriculture
  - Request list of all Extension Officers by ward
  - Ask for any public agricultural reports/PDFs
  - Location: County Headquarters, Nakuru Town

- [ ] **P0** | Visit KALRO Njoro Research Center
  - Contact: Dr. [Get Name] - Station Director
  - Request: Crop variety recommendations for Nakuru
  - Request: Pest/disease management guides (PDFs)
  - Request: Climate-smart agriculture materials
  - Address: Along Njoro-Mau Narok Road

- [ ] **P1** | Connect with Kenya Meteorological Department (Nakuru Station)
  - Get contact for local meteorologist
  - Request: Historical rainfall data for Nakuru wards
  - Request: Seasonal forecasts

### Research & Academic

- [ ] **P0** | Visit Egerton University - Faculty of Agriculture
  - Contact the Dean's office
  - Request: Student research papers on Nakuru farming
  - Request: Extension materials they've produced
  - Ask about: Farmer training programs
  - Location: Njoro Campus

- [ ] **P1** | Contact KARI (Kenya Agricultural Research Institute)
  - Request: Variety trials data for Nakuru
  - Request: Soil testing services info

### NGOs & Development Organizations

- [ ] **P0** | Connect with Floka (if agricultural focus)
  - Document their programs
  - Get farmer group contacts
  - Request: Any training materials

- [ ] **P1** | Contact One Acre Fund (if operating in Nakuru)
  - Get local coordinator contact
  - Request: Farmer success stories
  - Request: Training materials (they have excellent ones)

- [ ] **P1** | Contact Farm Africa (if in region)
  - Programs focused on smallholder farmers
  - Climate-smart agriculture materials

- [ ] **P2** | Connect with World Vision (agricultural programs)

- [ ] **P2** | Contact USAID-funded projects in Nakuru

### Cooperatives & Farmer Groups

- [ ] **P0** | Map all registered farmer cooperatives in Nakuru
  - Get from County Cooperative Officer
  - Focus on: Dairy, Horticulture, Cereals cooperatives
  - Get chairman contacts for each

- [ ] **P1** | Visit Naivasha Horticultural Farmers
  - Major flower and vegetable production area
  - Get contacts for 3-5 lead farmers

- [ ] **P1** | Connect with Molo Potato Farmers Association

- [ ] **P1** | Connect with Rongai Maize Farmers Group

- [ ] **P2** | Map women farmer groups by ward

---

## PHASE 2: DATA COLLECTION (Week 2-3)

### Extension Officers Database

For each ward, collect:
```
- [ ] Ward: Nakuru Town East
  - Extension Officer Name:
  - Phone:
  - Email:
  - Specialization:
  - Best way to reach farmers:

- [ ] Ward: Nakuru Town West
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Naivasha
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Gilgil
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Molo
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Rongai
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Subukia
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Njoro
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Bahati
  - Extension Officer Name:
  - Phone:
  - Email:

- [ ] Ward: Kuresoi
  - Extension Officer Name:
  - Phone:
  - Email:
```

### Document Collection Checklist

**Crop Production Guides (PDFs/Docs to collect):**
- [ ] Maize production guide (KALRO)
- [ ] Potato farming manual
- [ ] Tomato greenhouse production
- [ ] Beans farming guide
- [ ] Onion production manual
- [ ] Kale/Sukuma wiki guide
- [ ] Cabbage production
- [ ] Carrot farming
- [ ] Wheat production (for Naivasha/Molo highlands)

**Pest & Disease Management:**
- [ ] Fall Armyworm management guide
- [ ] Tomato pests and diseases
- [ ] Potato blight control
- [ ] Aphid control methods
- [ ] Tuta absoluta (tomato leafminer) guide

**Climate & Weather:**
- [ ] Nakuru County climate data (last 10 years)
- [ ] Planting calendar by ward
- [ ] Drought management guide

**Soil & Fertilizer:**
- [ ] Soil types map of Nakuru
- [ ] Fertilizer recommendations by crop
- [ ] Soil testing locations and costs

**Market Information:**
- [ ] Market locations and days
- [ ] Commodity prices (historical if available)
- [ ] Export requirements for horticulture

---

## PHASE 3: INDIGENOUS KNOWLEDGE COLLECTION (Week 3-4)

### Elder Farmer Interviews

**Target:** Collect 20+ Indigenous Technical Knowledge (ITK) practices

Interview template for each practice:
```
Practice Name (English):
Practice Name (Swahili):
Practice Name (Kikuyu):

Source Elder:
Location:
Phone:

Description:
Materials Needed:
Steps:
Best Season to Use:
Crops it works for:

Scientific Basis (if known):
```

**Wards to prioritize for ITK:**
- [ ] **Molo** - Highland farming practices
- [ ] **Rongai** - Dry-area water conservation
- [ ] **Subukia** - Mixed farming traditions
- [ ] **Naivasha** - Irrigation practices
- [ ] **Njoro** - Wheat and dairy traditions

**ITK Categories to collect:**
- [ ] Pest control methods (minimum 5)
- [ ] Organic fertilizer making (minimum 3)
- [ ] Seed storage techniques (minimum 3)
- [ ] Weather prediction signs (minimum 5)
- [ ] Soil fertility indicators (minimum 3)
- [ ] Companion planting wisdom (minimum 3)
- [ ] Water harvesting techniques (minimum 3)

---

## PHASE 4: PARTNERSHIP DEVELOPMENT (Week 4+)

### Partnership Pitches

- [ ] **P1** | Prepare partnership pitch deck
  - What is ShamabSmart
  - How we help farmers
  - What we need from partners
  - What partners get in return

- [ ] **P1** | Schedule pitch meetings:
  - [ ] County Agriculture Department
  - [ ] KALRO Njoro
  - [ ] Egerton University
  - [ ] Lead farmer cooperatives

### MOU Templates Needed

- [ ] Data sharing agreement template
- [ ] Content licensing agreement
- [ ] Extension officer collaboration agreement

---

## DATA ENTRY FORMAT

When you collect data, enter it in these formats:

### For Organizations (JSON format):
```json
{
  "name": "Organization Name",
  "type": "government|ngo|cooperative|research|private",
  "description": "What they do",
  "ward": "Ward name",
  "county": "Nakuru",
  "phone": "+254...",
  "email": "...",
  "website": "...",
  "focus_areas": ["crop_production", "livestock", "extension"],
  "target_crops": ["maize", "potato", "tomato"],
  "is_partner": false,
  "notes": "Any additional notes"
}
```

### For Contacts (JSON format):
```json
{
  "first_name": "John",
  "last_name": "Kamau",
  "title": "Extension Officer",
  "organization": "County Agriculture",
  "phone": "+254...",
  "email": "...",
  "whatsapp": "+254...",
  "ward": "Nakuru Town East",
  "specialization": ["maize", "beans"],
  "available_for_consultation": true,
  "notes": "Best reached on Tuesdays"
}
```

### For ITK Practices (JSON format):
```json
{
  "title_english": "Wood Ash for Pest Control",
  "title_swahili": "Majivu ya Miti Kudhibiti Wadudu",
  "description": "...",
  "category": "pest_control",
  "crops": ["tomato", "kale", "cabbage"],
  "materials": ["Wood ash - 2 cups", "Water - 5 liters"],
  "steps": ["Step 1...", "Step 2..."],
  "source_name": "Mama Wanjiku",
  "source_location": "Molo Ward",
  "source_phone": "+254..."
}
```

---

## WEEKLY REPORTING

Every Friday, submit a report with:

1. **Organizations contacted this week:** [count]
2. **New contacts collected:** [count]
3. **Documents/PDFs collected:** [list]
4. **ITK practices documented:** [count]
5. **Challenges faced:**
6. **Support needed:**
7. **Next week plan:**

---

## TOOLS YOU'LL NEED

1. **Phone** - For calls and WhatsApp
2. **Notebook** - For field notes
3. **Camera** - For photos of documents/practices
4. **Voice recorder** - For elder interviews (with permission)
5. **Google Forms** - I can create data collection forms for you
6. **Google Drive folder** - For uploading PDFs and photos

---

## CONTACTS TO START WITH

If you don't have these, let me know and I'll help find them:

1. **County Director of Agriculture, Nakuru**
2. **KALRO Njoro Station Director**
3. **Egerton University Dean of Agriculture**
4. **County Cooperative Officer**

---

## SUCCESS METRICS

By end of Month 1:
- [ ] 50+ organization contacts in database
- [ ] 30+ extension officer contacts
- [ ] 20+ PDF documents collected
- [ ] 15+ ITK practices documented
- [ ] 3+ partnership meetings scheduled

---

## HOW TO WORK WITH CLAUDE

When you have data to add, message me with:

```
@Claude - Add to ShamabSmart database:

Organization: [details]
-- or --
Contact: [details]
-- or --
Document: [upload PDF]
-- or --
ITK Practice: [details]
```

I'll format it properly and add it to the system.

---

**Questions? Reach out anytime!**

*Last Updated: January 2026*

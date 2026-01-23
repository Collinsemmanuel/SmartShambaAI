-- =====================================================
-- ShambaSmart Learning Management System
-- Courses Schema and Seed Data Migration
-- Created: 2026-01-24
-- =====================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLE DEFINITIONS
-- =====================================================

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(255) UNIQUE NOT NULL,
  title_en VARCHAR(500) NOT NULL,
  title_sw VARCHAR(500),
  description_en TEXT,
  description_sw TEXT,
  thumbnail_url VARCHAR(500),
  level VARCHAR(50) DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  category VARCHAR(100),
  estimated_hours INTEGER,
  duration_hours INTEGER,
  status VARCHAR(50) DEFAULT 'published',
  tags TEXT[],
  target_crops TEXT[],
  enrollment_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Modules table
CREATE TABLE IF NOT EXISTS modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL,
  title_en VARCHAR(500) NOT NULL,
  title_sw VARCHAR(500),
  description_en TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons table
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL,
  title_en VARCHAR(500) NOT NULL,
  title_sw VARCHAR(500),
  content_type VARCHAR(50) DEFAULT 'text',
  content_en TEXT,
  content_sw TEXT,
  video_url VARCHAR(500),
  estimated_minutes INTEGER,
  whatsapp_content_en TEXT,
  whatsapp_content_sw TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  passing_score INTEGER DEFAULT 70,
  max_attempts INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz questions table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL,
  question_en TEXT NOT NULL,
  question_sw TEXT,
  options JSONB NOT NULL,
  correct_answer_index INTEGER NOT NULL,
  explanation_en TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  progress INTEGER DEFAULT 0,
  completed_lessons INTEGER DEFAULT 0,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, course_id)
);

-- Lesson completions table
CREATE TABLE IF NOT EXISTS lesson_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_level ON courses(level);
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_modules_course_id ON modules(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_module_id ON lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_lesson_id ON quizzes(lesson_id);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz_id ON quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_completions_user_id ON lesson_completions(user_id);

-- =====================================================
-- COURSE 1: MAIZE FARMING MASTERY
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('11111111-1111-1111-1111-111111111111', 'maize-farming-mastery',
'Maize Farming Mastery', 'Ustadi wa Kilimo cha Mahindi',
'Learn everything you need to know about successful maize farming in Kenya. From land preparation to harvesting, this comprehensive course covers modern techniques adapted for Nakuru County conditions.',
'Jifunze yote unayohitaji kujua kuhusu kilimo cha mahindi nchini Kenya. Kutoka maandalizi ya ardhi hadi mavuno, kozi hii inashughulikia mbinu za kisasa zilizorekebishwa kwa hali ya Kaunti ya Nakuru.',
'beginner', 'crop_production', 12, 12,
ARRAY['maize', 'cereals', 'staple crops', 'food security'],
ARRAY['maize', 'corn']);

-- Module 1: Land Preparation and Planting
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('11111111-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111111', 1,
'Land Preparation and Planting', 'Maandalizi ya Ardhi na Upandaji',
'Master the fundamentals of preparing your land and planting maize for optimal yields.');

-- Lesson 1.1: Understanding Your Soil
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111001', '11111111-1111-1111-1111-111111111101', 1,
'Understanding Your Soil', 'Kuelewa Udongo Wako', 'text', 20,
$$## Understanding Your Soil for Maize Farming

Successful maize farming begins with understanding your soil. In Nakuru County, we are blessed with diverse soil types, from the rich volcanic soils near Menengai to the clay-loam soils in Njoro and Molo areas. Knowing your soil type helps you make better decisions about fertilizers, irrigation, and crop management.

### Why Soil Testing Matters

Before planting any crop, especially maize, you should conduct a soil test. Soil testing reveals:

1. **pH Level** - Maize thrives in soil with pH between 5.5 and 7.0. Most Nakuru soils fall within this range, but some areas near Lake Nakuru may have alkaline soils that need amendment.

2. **Nutrient Content** - Testing shows levels of nitrogen (N), phosphorus (P), and potassium (K), the three main nutrients maize needs.

3. **Organic Matter** - Higher organic matter means better water retention and nutrient availability.

4. **Soil Texture** - Whether your soil is sandy, loamy, or clay affects drainage and root development.

### How to Collect Soil Samples

Follow these steps for accurate soil sampling:

1. Use a clean jembe or soil auger to collect samples
2. Take samples from 15-20 different spots in your field, walking in a zigzag pattern
3. Collect soil from 0-20 cm depth (the root zone)
4. Mix all samples thoroughly in a clean bucket
5. Take about 500 grams of the mixed soil for testing
6. Label with your name, location, and date
7. Send to KALRO Njoro or a certified soil testing laboratory

### Understanding Soil Types in Nakuru

**Volcanic Soils (Andosols)** - Found near Menengai and parts of Subukia. These are dark, fertile soils rich in minerals. They have excellent water retention but may be slightly acidic.

**Clay-Loam Soils** - Common in Njoro, Molo, and parts of Rongai. Good for maize but require careful water management to prevent waterlogging.

**Sandy-Loam Soils** - Found in some parts of Naivasha and Gilgil. These drain quickly and may need more frequent irrigation and organic matter addition.

### Tips for Nakuru Farmers

- Contact KALRO Njoro for affordable soil testing services (approximately KES 1,000-2,000)
- The best time to test soil is 2-3 months before planting season
- Keep records of your soil test results to track changes over time
- If you cannot afford laboratory testing, observe your land - areas where certain weeds grow indicate soil conditions

### Common Mistakes to Avoid

- Planting without knowing your soil pH (acidic soils lock up nutrients)
- Ignoring soil compaction from years of tractor use
- Not adding organic matter to improve soil structure
- Testing soil immediately after fertilizer application

### Summary

Understanding your soil is the foundation of successful maize farming. Invest in soil testing before each major planting season, keep records, and adjust your farming practices based on results. Remember, healthy soil produces healthy crops and better yields.
$$,
'MAIZE LESSON 1: Know Your Soil

Before planting maize, understand your soil type and pH level. In Nakuru, we have volcanic soils (Menengai), clay-loam (Njoro/Molo), and sandy-loam (Naivasha).

Key points:
- Maize needs pH 5.5-7.0
- Test soil at KALRO Njoro (KES 1,000-2,000)
- Sample from 15-20 spots in your field
- Test 2-3 months before planting

Reply NEXT for land preparation tips.');

-- Lesson 1.2: Land Preparation Techniques
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111002', '11111111-1111-1111-1111-111111111101', 2,
'Land Preparation Techniques', 'Mbinu za Kuandaa Ardhi', 'text', 25,
$$## Land Preparation Techniques for Maize

Proper land preparation is critical for maize success. It creates the right seedbed for germination, controls weeds, and improves soil structure. In Nakuru County, timing your land preparation with the rains is essential for good yields.

### When to Prepare Your Land

In Nakuru, we have two main planting seasons:

1. **Long Rains (March-May)** - Prepare land in January-February
2. **Short Rains (October-December)** - Prepare land in August-September

Preparing land 4-6 weeks before planting allows:
- Weeds to decompose and add nutrients
- Soil to settle properly
- Time for early weed germination that you can control before planting

### Primary Tillage Methods

**1. Ox-Plough Cultivation**
Still common in Nakuru, especially in Njoro and Molo areas. Benefits include:
- Lower cost than tractor hire
- Less soil compaction
- Suitable for small farms (under 2 acres)

Depth: Plough to 20-25 cm depth, turning the soil completely to bury weeds.

**2. Tractor Ploughing**
Recommended for larger farms. In Nakuru, tractor hire costs approximately KES 3,000-4,000 per acre.
- Use disc plough for initial breaking
- Follow with harrow for fine tilth
- Avoid ploughing when soil is too wet (causes compaction)

**3. Minimum Tillage / Conservation Agriculture**
Increasingly important for Nakuru due to soil erosion concerns, especially on slopes near Mau escarpment.
- Reduces soil disturbance
- Maintains soil structure
- Requires herbicide for weed control
- Suitable for experienced farmers

### Step-by-Step Land Preparation

1. **Clear the Field**
   - Remove previous crop residue or incorporate it into soil
   - Cut and remove large weeds
   - Clear any debris or stones

2. **Primary Tillage**
   - Plough to 20-25 cm depth
   - Turn soil completely to bury weeds
   - Create rough furrows

3. **Secondary Tillage (Harrowing)**
   - Wait 2-3 weeks after primary tillage
   - Break large clods into smaller pieces
   - Create fine, level seedbed
   - One or two passes usually sufficient

4. **Create Planting Lines**
   - Mark rows 75 cm apart for optimal spacing
   - Use string or rope for straight lines
   - Ensure rows follow contours on sloped land

### Tips for Nakuru Farmers

- On steep slopes (common in Elburgon and Molo), always plough along contours, not up-down
- Add lime 2-4 weeks before planting if soil test shows pH below 5.5
- Incorporate manure during primary tillage for best results
- Avoid over-tilling which destroys soil structure

### Common Mistakes to Avoid

- Ploughing soil that is too wet (smears and compacts)
- Ploughing soil that is too dry (hard clods, poor seedbed)
- Ignoring slope direction (causes erosion)
- Not waiting between primary and secondary tillage
- Ploughing the same depth every year (creates hardpan)

### Summary

Good land preparation sets the stage for successful maize farming. Time your operations with the seasons, choose appropriate tillage methods for your farm size and terrain, and always consider soil conservation. A well-prepared seedbed gives your maize the best start for high yields.
$$,
'MAIZE LESSON 2: Land Preparation

Timing in Nakuru:
- Long rains: Prepare Jan-Feb, plant March-May
- Short rains: Prepare Aug-Sep, plant Oct-Dec

Steps:
1. Clear field of weeds/debris
2. Primary tillage (20-25cm deep)
3. Wait 2-3 weeks
4. Harrow for fine seedbed
5. Mark rows 75cm apart

Cost: Tractor hire ~KES 3,000-4,000/acre

Reply NEXT for seed selection tips.');

-- Lesson 1.3: Seed Selection and Varieties
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111003', '11111111-1111-1111-1111-111111111101', 3,
'Seed Selection and Varieties', 'Uchaguzi wa Mbegu na Aina', 'text', 25,
$$## Seed Selection and Maize Varieties for Nakuru

Choosing the right maize variety is one of the most important decisions you will make as a farmer. The variety you select must match your local conditions, altitude, rainfall patterns, and intended use. In Nakuru County, we have diverse agro-ecological zones that require different varieties.

### Understanding Maize Maturity Classes

Maize varieties are classified by how long they take to mature:

1. **Early Maturing (90-120 days)**
   - Suitable for areas with short, unreliable rainfall
   - Lower yield potential but harvest before drought stress
   - Examples: KH500-21A, DK777

2. **Medium Maturing (120-150 days)**
   - Most popular for Nakuru highland areas
   - Good balance of yield and risk
   - Examples: H614, H516, DK8031

3. **Late Maturing (150-180 days)**
   - Highest yield potential
   - Requires reliable rainfall throughout season
   - Examples: H625, H628, DK8053

### Recommended Varieties for Nakuru Zones

**Highland Areas (Above 2,000m) - Molo, Elburgon, Njoro**
- H614D - The classic highland variety, drought-tolerant, 150 days
- H516 - High yielding, resistant to lodging, 140 days
- WH507 - Good for cooler areas, 145 days

**Mid-Altitude Areas (1,500-2,000m) - Nakuru Town, Naivasha, Gilgil**
- DK8031 - Very popular, high yield, 130 days
- H513 - Drought tolerant, 125 days
- Pioneer PHB varieties - High performance

**Transitional Zones - Subukia, Rongai**
- KH500-22A - Versatile, disease-resistant
- SC Duma series - Good standability

### What to Look for When Buying Seed

Always purchase certified seed from reputable sources. In Nakuru, buy from:
- Kenya Seed Company depot in town
- Registered agro-dealers (check KEPHIS certification)
- KALRO for new released varieties

**Signs of Quality Seed:**
- Intact, sealed packaging with KEPHIS label
- Clear expiry date (within current season)
- Variety name and lot number visible
- No signs of moisture damage or pests
- Germination rate stated (should be above 90%)

### Calculating Seed Requirements

For one acre of maize:
- Row spacing: 75 cm between rows
- Plant spacing: 25-30 cm between plants
- Plants per acre: approximately 17,000-21,000
- Seed requirement: 8-10 kg per acre

**Formula:** Seed (kg) = (Plants needed × 100) ÷ (Germination rate × Seeds per kg)

### Tips for Nakuru Farmers

- Buy seed early (December for long rains, July for short rains) to ensure availability of preferred variety
- Store seed in cool, dry place if not planting immediately
- Never save hybrid seed for replanting - yields drop by 30-40%
- Try 2-3 varieties on different portions of your farm to compare performance
- Attend Kenya Seed Company field days at their Nakuru demonstration plots

### Common Mistakes to Avoid

- Buying cheap, uncertified seed from markets
- Choosing varieties based only on neighbor recommendation without considering your specific conditions
- Planting late-maturing varieties in areas with unreliable rainfall
- Using seed stored from previous seasons
- Not matching variety to your altitude and rainfall

### Summary

Select maize varieties based on your specific location in Nakuru, altitude, and rainfall patterns. Always buy certified seed from reputable dealers, calculate your seed needs accurately, and consider trying new improved varieties alongside your traditional choices. The right variety, well-suited to your conditions, can increase yields by 30-50% compared to poorly matched varieties.
$$,
'MAIZE LESSON 3: Seed Selection

For Nakuru highlands (Molo, Njoro, Elburgon):
- H614D - 150 days, drought-tolerant
- H516 - 140 days, high yield

For mid-altitude (Nakuru town, Naivasha):
- DK8031 - 130 days, popular choice
- H513 - 125 days, drought-tolerant

Seed needed: 8-10 kg per acre
Buy certified seed with KEPHIS label only!

Reply NEXT for planting techniques.');

-- Module 2: Crop Management
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('11111111-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111111', 2,
'Crop Management', 'Usimamizi wa Mazao',
'Learn essential crop management practices including fertilization, weed control, and pest management.');

-- Lesson 2.1: Planting Techniques
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111004', '11111111-1111-1111-1111-111111111102', 1,
'Proper Planting Techniques', 'Mbinu Sahihi za Kupanda', 'text', 20,
$$## Proper Planting Techniques for Maize

The way you plant your maize determines how well your crop establishes and ultimately how much you harvest. Good planting ensures uniform germination, proper plant population, and efficient use of inputs. Let us learn the best practices for planting maize in Nakuru conditions.

### Optimal Planting Time in Nakuru

Timing is everything in maize farming. Plant when:

**Long Rains Season:**
- Start: Mid-March to early April
- Best indicator: When soil has received 25-30mm of rain over 3-4 days
- Latest safe planting: End of April

**Short Rains Season:**
- Start: Mid-October to early November
- More risky in Nakuru - rainfall less reliable
- Consider early-maturing varieties

### Planting Methods

**1. Manual Planting (Small Farms)**
Using a jembe or planting stick:
1. Make holes 5-7 cm deep
2. Space holes 25-30 cm apart in the row
3. Drop 2 seeds per hole
4. Cover lightly with soil
5. Press soil gently to ensure seed-soil contact

**2. Ox-Drawn Planter**
Common in Njoro and Molo areas:
- Calibrate planter before use
- Adjust seed plate for your variety
- Check depth setting (5-7 cm)
- Maintain steady speed for uniform spacing

**3. Tractor-Drawn Planter**
For larger farms:
- Ensure planter is properly calibrated
- Use correct seed plates for variety
- Check fertilizer placement settings
- Verify row and plant spacing

### Correct Spacing

Standard spacing for Nakuru conditions:
- **Row spacing:** 75 cm (allows for easy weeding and sufficient light)
- **Plant spacing:** 25-30 cm within rows
- **Target population:** 53,000-70,000 plants per hectare (21,000-28,000 per acre)

For higher fertility areas or with irrigation, you can increase population slightly. For drier areas like Gilgil, use wider spacing.

### Planting with Fertilizer

Apply DAP (Di-Ammonium Phosphate) or planting fertilizer at planting:

1. Make furrow or hole 5-7 cm deep
2. Place fertilizer at bottom (about 1 teaspoon per hole or continuous band)
3. Cover fertilizer with thin layer of soil (2 cm)
4. Place seeds on top of this soil layer
5. Cover seeds with remaining soil

**Important:** Seeds should never touch fertilizer directly - this causes fertilizer burn and poor germination.

**Rate:** 50 kg DAP per acre (125 kg per hectare) is standard for Nakuru soils.

### Tips for Nakuru Farmers

- Plant in the morning or evening when soil is cool and moist
- If planting late, reduce plant population slightly to match available moisture
- In areas prone to waterlogging (parts of Njoro), plant on ridges
- Mark your planting date - you will need it for fertilizer timing
- Keep some seed for replanting gaps (check germination after 7-10 days)

### Step-by-Step Planting Guide

1. Ensure soil has adequate moisture (squeeze test - soil should form ball)
2. Mark rows using string, 75 cm apart
3. Apply fertilizer in furrow or holes
4. Cover fertilizer with 2 cm soil
5. Plant 2 seeds per station, 25-30 cm apart
6. Cover seeds with 3-5 cm soil
7. Press soil gently over seeds
8. Check germination after 7-10 days
9. Thin to one plant per station at 2-leaf stage
10. Fill gaps with extra seedlings

### Common Mistakes to Avoid

- Planting too deep (more than 7 cm) - delayed emergence
- Planting too shallow (less than 3 cm) - poor germination, bird damage
- Seeds touching fertilizer - fertilizer burn
- Planting into dry soil hoping for rain - uneven germination
- Not thinning - competition reduces yields

### Summary

Success starts with proper planting. Time your planting with reliable rainfall, use correct spacing for your conditions, apply fertilizer safely, and ensure good seed-soil contact. A well-planted crop is halfway to a good harvest.
$$,
'MAIZE LESSON 4: Planting Techniques

When to plant in Nakuru:
- Long rains: Mid-March to early April
- Short rains: Mid-October (more risky)

Spacing:
- Rows: 75 cm apart
- Plants: 25-30 cm apart
- 2 seeds per hole, thin to 1 plant

With fertilizer (DAP):
1. Dig 5-7 cm deep
2. Put fertilizer at bottom
3. Cover with 2 cm soil
4. Place seed, cover with 3-5 cm soil

NEVER let seed touch fertilizer!

Reply NEXT for fertilizer management.');

-- Lesson 2.2: Fertilizer Application
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111005', '11111111-1111-1111-1111-111111111102', 2,
'Fertilizer Application and Management', 'Uwekaji na Usimamizi wa Mbolea', 'text', 30,
$$## Fertilizer Application and Management for Maize

Maize is a heavy feeder that requires significant nutrients to produce good yields. In Nakuru County, most soils need fertilizer supplementation, especially nitrogen and phosphorus. Understanding when and how to apply fertilizers is key to maximizing your investment in inputs.

### Understanding Nutrient Needs

Maize requires three primary nutrients:

**Nitrogen (N)** - For leaf growth, green color, and overall plant vigor
- Deficiency signs: Yellowing of older leaves starting from tip
- Most needed during vegetative growth

**Phosphorus (P)** - For root development, energy transfer, and early growth
- Deficiency signs: Purple coloring on leaves, stunted growth
- Most critical at planting and early stages

**Potassium (K)** - For disease resistance, water regulation, and grain filling
- Deficiency signs: Brown leaf edges, weak stalks
- Important throughout growth cycle

### Recommended Fertilizer Program for Nakuru

**At Planting:**
- Apply DAP (18-46-0) at 50 kg per acre
- Or NPK 23:23:0 at 50 kg per acre
- Place below and to the side of seed

**First Top Dressing (3-4 weeks after emergence):**
- Apply CAN (26% N) at 50 kg per acre
- Or Urea (46% N) at 25 kg per acre
- Place 5-10 cm away from plant stem

**Second Top Dressing (6-8 weeks, at knee height):**
- Apply CAN at 50 kg per acre
- This is the most critical application
- Coincides with rapid growth phase

### Application Methods

**1. Basal Application (At Planting)**
- Band placement: Apply in continuous band 5 cm below and 5 cm to side of seed row
- Hole placement: Put fertilizer at bottom of planting hole, cover with soil before placing seed

**2. Side Dressing (Top Dressing)**
- Make small holes or furrow 5-10 cm from plant base
- Apply fertilizer and cover with soil
- Or broadcast between rows and incorporate with light cultivation

**3. Foliar Application (Supplementary)**
- Use for micronutrient deficiencies
- Apply early morning or late evening
- Common products: zinc sulfate, boron

### Calculating Fertilizer Needs

For one acre in Nakuru (medium fertility soils):

| Stage | Fertilizer | Amount | Cost (approx) |
|-------|-----------|--------|---------------|
| Planting | DAP | 50 kg | KES 3,500 |
| 1st TD | CAN | 50 kg | KES 2,500 |
| 2nd TD | CAN | 50 kg | KES 2,500 |
| **Total** | | **150 kg** | **KES 8,500** |

Adjust based on soil test results - some fields may need more or less.

### Tips for Nakuru Farmers

- Buy fertilizer early when prices are lower (usually December-January)
- Store in dry place, off the ground, away from walls
- Apply top dressing when soil is moist for best uptake
- Consider government subsidized fertilizer programs when available
- Mix animal manure with inorganic fertilizer for better results
- Apply 2-3 tons of well-rotted manure per acre before planting

### Timing is Critical

The timing of top dressing significantly affects yield:

- **Too early:** Nitrogen washes away before plant needs it
- **Too late:** Plant cannot use nutrients for grain filling
- **Optimal:** 3-4 weeks and 6-8 weeks after emergence

Missing the second top dressing (at knee height) can reduce yields by 30-40%.

### Common Mistakes to Avoid

- Applying fertilizer on dry soil (wastage, poor uptake)
- Broadcasting without incorporation (nitrogen loss)
- Applying urea on hot, sunny days (volatilization losses)
- Placing fertilizer too close to stem (root burn)
- Using wrong fertilizer type (e.g., CAN at planting instead of DAP)
- Not applying second top dressing due to cost concerns

### Summary

Fertilizer management is an investment that pays significant returns when done correctly. Follow the recommended program of basal application plus two top dressings, time applications with plant growth stages, and always apply when soil is moist. Proper fertilization can double or triple your yields compared to unfertilized crops.
$$,
'MAIZE LESSON 5: Fertilizer Management

Recommended program per acre:
1. At planting: 50kg DAP (~KES 3,500)
2. Week 3-4: 50kg CAN (~KES 2,500)
3. Week 6-8: 50kg CAN (~KES 2,500)

Total: 150kg fertilizer, ~KES 8,500/acre

Application tips:
- Apply when soil is moist
- Place 5-10 cm from plant stem
- Cover with soil after application
- NEVER apply on dry soil

Missing 2nd top dressing = 30-40% yield loss!

Reply NEXT for weed control methods.');

-- Lesson 2.3: Weed Management
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111006', '11111111-1111-1111-1111-111111111102', 3,
'Weed Management Strategies', 'Mikakati ya Kudhibiti Magugu', 'text', 25,
$$## Weed Management Strategies for Maize

Weeds are one of the greatest threats to maize yields in Nakuru. They compete with your crop for water, nutrients, and light. Uncontrolled weeds can reduce yields by 50-80%. Effective weed management is essential for profitable maize farming.

### Critical Period for Weed Control

The most important time to control weeds is the first 6-8 weeks after planting. During this period, maize establishes its root system and enters rapid vegetative growth. Weeds during this time cause the most yield loss.

**Key Timing:**
- Week 1-2: Weeds begin to emerge
- Week 2-3: FIRST WEEDING (most critical)
- Week 5-6: SECOND WEEDING
- After week 8: Maize canopy closes, fewer weeds establish

### Common Weeds in Nakuru Maize Fields

**Broadleaf Weeds:**
- Blackjack (Bidens pilosa) - very common
- Mexican marigold (Tagetes minuta) - strong smell
- Gallant soldier (Galinsoga parviflora)
- Amaranthus species (pigweed)

**Grass Weeds:**
- Couch grass (Digitaria scalarum) - persistent
- Star grass
- Crab grass

**Perennial Weeds (most difficult):**
- Bermuda grass (Cynodon dactylon)
- Nut sedge (Cyperus rotundus) - in wet areas

### Weed Control Methods

**1. Cultural Control**
Prevention is better than cure:
- Use clean, certified seed (no weed seeds)
- Clean equipment between fields
- Practice crop rotation
- Plant at recommended density (closes canopy faster)
- Apply mulch where feasible

**2. Manual Weeding**
Most common method for smallholders:
- Use jembe for row cultivation
- Hand-pull weeds close to maize plants
- Weed when soil is moist for easier removal
- Remove entire weed including roots

Timing: First weeding 2-3 weeks after planting, second at 5-6 weeks

**3. Mechanical Cultivation**
For larger farms:
- Ox-drawn cultivator between rows
- Tractor-mounted cultivator
- Set shallow (5-7 cm) to avoid root damage

**4. Chemical Control (Herbicides)**

**Pre-emergence herbicides** (applied before weeds emerge):
- Atrazine + Metolachlor (Primagram, Dual Gold)
- Apply within 3 days of planting
- Requires moist soil for activation
- Rate: As per label instructions

**Post-emergence herbicides** (applied to growing weeds):
- 2,4-D for broadleaf weeds
- Apply when maize is 15-20 cm tall
- Do not apply after maize reaches knee height
- Avoid drift to other crops

**5. Integrated Weed Management**
Combine methods for best results:
1. Pre-emergence herbicide at planting
2. One manual weeding at 4-5 weeks
3. Cultivation between rows

This reduces labor while ensuring effective control.

### Herbicide Application Tips

1. Calibrate sprayer before use
2. Use correct water volume (200-300 L/ha)
3. Apply in early morning or late evening
4. Do not spray in windy conditions
5. Wear protective clothing
6. Clean sprayer thoroughly after use
7. Keep records of products used

### Tips for Nakuru Farmers

- First weeding is most important - never delay
- Weeding also serves as soil loosening - improves aeration
- Pile weeded material between rows as mulch
- In high-rainfall areas (Molo, Elburgon), may need three weedings
- Consider herbicide for labor savings on larger farms
- Join farmer groups to share weeding labor

### Common Mistakes to Avoid

- Waiting too long for first weeding (yield loss is permanent)
- Weeding only once (second flush of weeds still causes damage)
- Applying herbicide at wrong rate (too much damages crop, too little does not control weeds)
- Deep cultivation that damages maize roots
- Leaving perennial weed roots in soil

### Summary

Effective weed management requires timeliness and consistency. The first 6-8 weeks are critical - keep your field weed-free during this period. Combine cultural, manual, and chemical methods as appropriate for your farm size and resources. Remember, every shilling spent on weed control returns multiple shillings in increased yield.
$$,
'MAIZE LESSON 6: Weed Control

Critical period: First 6-8 weeks after planting

Weeding schedule:
- Week 2-3: FIRST weeding (most important!)
- Week 5-6: SECOND weeding

Methods:
1. Manual (jembe) - weed when soil is moist
2. Ox-cultivator - between rows only
3. Herbicides - Atrazine pre-emergence or 2,4-D post-emergence

Warning: Uncontrolled weeds = 50-80% yield loss!

Never delay first weeding - yield loss is permanent.

Reply NEXT for pest and disease control.');

-- Module 3: Harvest and Post-Harvest
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111111', 3,
'Harvest and Post-Harvest Handling', 'Uvunaji na Utunzaji Baada ya Mavuno',
'Learn proper harvesting techniques, drying, storage, and marketing of your maize crop.');

-- Lesson 3.1: Pest and Disease Management
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111007', '11111111-1111-1111-1111-111111111103', 1,
'Pest and Disease Management', 'Udhibiti wa Wadudu na Magonjwa', 'text', 30,
$$## Pest and Disease Management in Maize

Maize in Nakuru faces various pest and disease challenges that can significantly reduce yields if not managed properly. Understanding the common problems and their solutions helps you protect your investment and ensure good harvests.

### Common Maize Pests in Nakuru

**1. Stalk Borer (Busseola fusca)**
The most damaging pest in highland Nakuru areas.

*Identification:*
- Young larvae bore into stem, causing "dead heart"
- Older larvae tunnel through stalks
- Plants show wilting and may fall over
- Check for sawdust-like frass at entry holes

*Control:*
- Early planting to escape peak populations
- Remove and destroy affected plants
- Apply Bulldock (Beta-cyfluthrin) into leaf whorls at 3-4 weeks
- Use resistant varieties when available

**2. Fall Armyworm (Spodoptera frugiperda)**
Relatively new pest but now widespread in Kenya.

*Identification:*
- Caterpillars with inverted Y on head
- Feed on leaves and in whorls
- Ragged holes in leaves
- Frass in leaf whorl

*Control:*
- Scout fields weekly
- Hand-pick when populations are low
- Apply neem-based pesticides early
- Use Ampligo or Belt for heavy infestations
- Encourage natural enemies (wasps, birds)

**3. Cutworms**
Common in Nakuru, especially after plowing grass fields.

*Identification:*
- Plants cut at soil level
- Caterpillars hide in soil during day
- Most active at night

*Control:*
- Clean cultivation before planting
- Apply insecticide to soil at planting
- Flood irrigation exposes them to predators

**4. Aphids and Leafhoppers**
Vectors for maize streak virus.

*Control:*
- Use resistant varieties
- Control with Duduthrin or similar pyrethroid
- Remove infected plants promptly

### Common Maize Diseases in Nakuru

**1. Maize Streak Virus (MSV)**
Serious disease spread by leafhoppers.

*Symptoms:*
- Narrow yellow streaks on leaves
- Stunted plants
- Poor cob development

*Management:*
- Plant resistant varieties (most modern hybrids have resistance)
- Control leafhopper vectors
- Remove and destroy infected plants
- Avoid planting near grass hosts

**2. Grey Leaf Spot (GLS)**
Important disease in highland areas of Nakuru.

*Symptoms:*
- Rectangular grey-tan lesions on leaves
- Lesions run parallel to leaf veins
- Severe infection kills leaves

*Management:*
- Crop rotation (2-3 years without maize)
- Destroy infected crop residues
- Plant resistant varieties (H513, H516)
- Fungicide sprays for severe cases

**3. Northern Leaf Blight (NLB)**
Common in cool, humid conditions.

*Symptoms:*
- Long, cigar-shaped grey-green lesions
- Can cover entire leaf in severe cases

*Management:*
- Resistant varieties
- Crop rotation
- Good field sanitation

**4. Ear Rots and Aflatoxin**
Serious post-harvest issue affecting grain quality.

*Causes:*
- Aspergillus and Fusarium fungi
- Favored by drought stress followed by rain
- Insect damage creates entry points

*Prevention:*
- Timely harvest
- Proper drying to below 13% moisture
- Good storage practices
- Sort and remove damaged ears

### Integrated Pest Management (IPM) Approach

1. **Prevention** - Use resistant varieties, proper spacing, early planting
2. **Monitoring** - Scout fields weekly, identify problems early
3. **Cultural Control** - Crop rotation, sanitation, trap crops
4. **Biological Control** - Encourage natural enemies
5. **Chemical Control** - Use pesticides as last resort, follow labels

### Pesticide Application Safety

- Always read and follow label instructions
- Wear protective clothing (overalls, gloves, mask)
- Apply in early morning or evening
- Do not spray in windy conditions
- Store pesticides safely away from food and children
- Observe pre-harvest intervals
- Dispose of containers properly

### Tips for Nakuru Farmers

- Scout your field every week - early detection saves money
- Stalk borer is most serious in Molo/Elburgon - prioritize control
- Fall armyworm worse in warmer areas near Nakuru town
- Buy genuine pesticides from registered agro-dealers
- Keep records of pest outbreaks and control measures
- Consult KALRO or county extension officers for identification

### Common Mistakes to Avoid

- Waiting until damage is severe before acting
- Using wrong pesticide for the pest
- Under-dosing (ineffective) or over-dosing (wasteful, dangerous)
- Ignoring resistance - rotate pesticide classes
- Neglecting safety precautions

### Summary

Pest and disease management is essential for protecting your maize yield. Focus on prevention through resistant varieties and good agronomic practices. Scout regularly to catch problems early. When chemical control is needed, apply products correctly and safely. Remember, healthy, well-fertilized crops are more resistant to pest and disease damage.
$$,
'MAIZE LESSON 7: Pests & Diseases

Top threats in Nakuru:
1. STALK BORER - most serious highland pest
   - Look for dead heart, holes in stalk
   - Apply Bulldock to leaf whorl at week 3-4

2. FALL ARMYWORM - check whorl for caterpillars
   - Use neem or Ampligo

3. MAIZE STREAK VIRUS - yellow streaks on leaves
   - Use resistant varieties
   - Remove infected plants

Prevention tips:
- Scout field weekly
- Early planting
- Resistant varieties
- Crop rotation

Reply NEXT for harvesting guidelines.');

-- Lesson 3.2: Harvesting
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111008', '11111111-1111-1111-1111-111111111103', 2,
'Harvesting Your Maize', 'Kuvuna Mahindi Yako', 'text', 20,
$$## Harvesting Your Maize Crop

After months of hard work, the harvest is the moment of truth. Proper harvesting ensures you capture the maximum value from your crop. Harvesting at the right time and in the right way prevents losses and maintains grain quality.

### Signs of Maturity - When to Harvest

Maize is ready for harvest when it reaches **physiological maturity**. Look for these signs:

**1. Black Layer Formation**
- Remove a kernel and check the base (where it attaches to cob)
- A black layer indicates the kernel has stopped receiving nutrients from plant
- This is the most reliable maturity indicator

**2. Kernel Moisture Content**
- At physiological maturity: 30-35% moisture
- Safe for shelling: 20-23% moisture
- Safe for storage: 12-13% moisture

**3. Visual Indicators**
- Husks have dried and turned brown
- Kernels are hard and cannot be dented with fingernail
- Cob shank has dried
- Most leaves have turned yellow/brown

### Optimal Harvest Timing for Nakuru

**Long Rains Crop:**
- Planting: March-April
- Harvest: August-September
- Allow 140-160 days depending on variety

**Short Rains Crop:**
- Planting: October
- Harvest: February-March

### Harvesting Methods

**1. Manual Harvesting (Most Common)**
Step-by-step process:
1. Enter field when dew has dried
2. Grasp ear firmly and snap downward
3. Pull husk back to check kernel quality
4. Place good ears in collection bag or basket
5. Set aside damaged or diseased ears
6. Collect 60-80 kg per person per day

**2. Stooking (Drying in Field)**
Traditional practice in Nakuru highlands:
- Bend stalks at mid-height
- Leave ears attached to dry for 2-4 weeks
- Reduces field moisture content
- Protects from rain and ground moisture

**3. Mechanical Harvesting**
For large farms:
- Combine harvesters available for hire
- Requires uniform maturity
- Higher throughput but higher cost
- Grain must be properly dried after harvest

### Field Drying vs Immediate Harvest

**Field Drying Advantages:**
- Natural drying reduces moisture
- Lower labor at peak times
- Ears protected from soil contamination

**Field Drying Risks:**
- Extended exposure to pests and diseases
- Rain damage if weather changes
- Theft risk
- Aflatoxin development possible

**Recommendation for Nakuru:**
In the highland areas (Molo, Njoro), the September dry period allows safe field drying. In warmer, unpredictable areas, harvest promptly and dry at homestead.

### Sorting and Quality Control

During harvest, sort maize into categories:

**Grade 1 (Best Quality):**
- Well-formed, full ears
- Clean, undamaged kernels
- No mold or insect damage
- Store for later sale when prices rise

**Grade 2:**
- Smaller ears
- Minor imperfections
- Good for immediate use or sale

**Reject:**
- Moldy ears
- Heavily damaged by insects
- Ears with rat damage
- Process separately or discard (aflatoxin risk)

### Calculating Your Yield

Expected yields in Nakuru (under good management):
- Highland areas: 25-40 bags (90kg) per acre
- Medium potential: 15-25 bags per acre
- Marginal areas: 10-15 bags per acre

**Yield Calculation:**
- Count and weigh representative sample of ears
- Multiply by total ears harvested
- Or weigh total harvest directly

### Tips for Nakuru Farmers

- Harvest early in dry season before unexpected rains
- Never harvest during or immediately after rain
- Check ears for aflatoxin-related damage
- Keep harvest records for comparison year to year
- Consider community harvesting groups to share labor
- Store good harvesting baskets/bags for reuse

### Common Mistakes to Avoid

- Harvesting too early (low yields, high moisture)
- Harvesting too late (field losses, pest damage)
- Mixing diseased and healthy ears
- Harvesting wet crop (promotes mold)
- Not sorting during harvest
- Piling harvested maize on bare ground

### Summary

Harvest your maize at the right time - when kernels show black layer and husks are dry. Use appropriate methods for your farm size, sort during harvest to separate quality grades, and handle the crop carefully to prevent damage. Good harvesting practices are the first step to good storage and profitable marketing.
$$,
'MAIZE LESSON 8: Harvesting

When to harvest:
- Check for BLACK LAYER at kernel base
- Husks dry and brown
- Kernels hard (fingernail test)
- 140-160 days after planting

Harvesting steps:
1. Wait for dew to dry
2. Snap ears downward
3. Sort: good vs damaged ears
4. Never mix moldy ears with good ones

Expected yield in Nakuru:
- Good management: 25-40 bags/acre
- Average: 15-25 bags/acre

Reply NEXT for storage and marketing.');

-- Lesson 3.3: Storage and Marketing
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('11111111-1111-1111-1111-111111111009', '11111111-1111-1111-1111-111111111103', 3,
'Storage and Marketing', 'Uhifadhi na Masoko', 'text', 25,
$$## Post-Harvest Storage and Marketing

Proper storage and smart marketing can make the difference between a profitable season and a disappointing one. In Nakuru, where maize is the primary staple, understanding storage and market dynamics helps you maximize returns from your hard work.

### Drying Your Maize

**Target Moisture Content:** 12-13% for safe long-term storage

**Drying Methods:**

**1. Sun Drying**
Most common method:
- Spread shelled maize on clean tarpaulin or concrete
- Layer should be 5-10 cm thick
- Turn regularly (every 2-3 hours)
- Bring inside or cover at night and during rain
- Takes 3-7 days depending on weather

**2. Crib Drying**
For ear maize:
- Build raised platform with air circulation
- Can hold entire harvest
- Takes 4-8 weeks to reach safe moisture
- Traditional cribs need improvement for pest control

**3. Mechanical Drying**
For larger volumes:
- Grain dryers available at NCPB and some cooperatives
- Faster but costs money (KES 50-100 per bag)
- More reliable, especially during wet weather

### Testing Moisture Content

**Salt Method (Field Test):**
1. Put handful of dry salt in bottle
2. Add handful of maize kernels
3. Shake for 2-3 minutes
4. If salt sticks to bottle, maize is too wet (above 15%)
5. If salt remains loose, maize is dry enough

**Bite Test:**
- Dry maize cracks when bitten, sounds like glass
- Wet maize dents or feels soft

**Moisture Meter:** Most accurate, available at agro-dealers (KES 2,000-5,000)

### Storage Options in Nakuru

**1. Hermetic (Airtight) Bags**
Modern, effective solution:
- PICS bags, AgroZ bags, GrainPro bags
- Kills insects through oxygen deprivation
- No chemicals needed
- Cost: KES 150-250 per bag
- Can store for 12+ months

**2. Traditional Granaries**
Improved design:
- Raise off ground (at least 60 cm)
- Line with metal sheets to prevent rodents
- Apply storage pesticide (Actellic Super)
- Keep dry and ventilated

**3. Metal Silos**
For larger farmers:
- Excellent protection from pests
- High initial cost but long lifespan
- Available through various programs in Nakuru

**4. Rented Warehouse Storage**
- NCPB depots available in Nakuru
- Some cooperatives offer storage
- Cost: KES 20-50 per bag per month
- Issues with accessing stored grain

### Pest Control in Storage

**Main Storage Pests:**
- Larger grain borer (most destructive)
- Maize weevil
- Lesser grain borer

**Control Methods:**
1. **Hermetic storage** - most effective, chemical-free
2. **Actellic Super** - dust at 50g per 90kg bag
3. **Proper drying** - dry grain resistant to pests
4. **Good hygiene** - clean store before new grain

### Marketing Your Maize

**Marketing Channels in Nakuru:**

**1. NCPB (National Cereals and Produce Board)**
- Fixed prices, often above market
- Located in Nakuru town
- Must meet quality standards
- Payment can be delayed

**2. Local Markets**
- Nakuru main market
- Njoro, Molo, Naivasha markets
- More flexible on quality
- Cash payment

**3. Traders/Middlemen**
- Come to farm gate
- Convenient but lower prices
- Good for quick sales

**4. Millers**
- Direct sales to maize millers
- Better prices for large volumes
- Must meet quality specifications

**5. Aggregation Centers**
- Farmer groups can aggregate and sell together
- Better prices through volume
- Reduces individual transaction costs

### Market Timing Strategy

Maize prices in Nakuru follow predictable patterns:
- **Low prices:** July-October (harvest season)
- **High prices:** December-March (planting season)
- **Price difference:** Can be 30-50% higher

**Storage for Price Strategy:**
If you can store safely:
1. Sell enough at harvest to cover immediate needs
2. Store remainder for 3-4 months
3. Sell when prices rise

### Record Keeping

Keep records of:
- Total harvest (bags)
- Amount sold, when, to whom, at what price
- Amount stored
- Storage costs (bags, chemicals)
- Quality grades

### Tips for Nakuru Farmers

- Join farmer cooperatives for better market access
- Know your production costs before setting price targets
- Check NCPB and market prices regularly
- Invest in good storage - prevents 20-30% loss
- Consider contract farming arrangements
- Use mobile phone price information services

### Common Mistakes to Avoid

- Selling all maize at harvest when prices are lowest
- Storing maize above 13% moisture (mold, pests)
- Not treating stored grain against pests
- Accepting first offer without checking alternatives
- Mixing different quality grades
- Poor record keeping

### Summary

Post-harvest management is crucial for maize profitability. Dry your grain properly to below 13% moisture, invest in good storage (hermetic bags are excellent), and develop a marketing strategy that takes advantage of price seasonality. Good storage can add 30-50% to your profit through better timing of sales and reduced losses.
$$,
'MAIZE LESSON 9: Storage & Marketing

Drying target: 12-13% moisture
- Sun dry 3-7 days on tarpaulin
- Test: salt method or bite test

Best storage options:
1. PICS/hermetic bags (KES 150-250) - no chemicals needed
2. Metal silos - best long-term
3. Treated granaries - use Actellic Super

Marketing strategy:
- Harvest time (Jul-Oct): LOW prices
- Planting time (Dec-Mar): HIGH prices
- Store safely and sell later for 30-50% more profit!

Markets: NCPB, local markets, millers, trader groups

Congratulations! You completed Maize Farming Mastery!');

-- Quiz for Maize Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('11111111-1111-1111-1111-111111111901', '11111111-1111-1111-1111-111111111009', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('11111111-1111-1111-1111-111111111901', 1,
'What is the ideal soil pH range for maize cultivation?',
'["3.0-4.5", "5.5-7.0", "7.5-9.0", "9.0-11.0"]',
1, 'Maize thrives best in slightly acidic to neutral soils with pH between 5.5 and 7.0.'),

('11111111-1111-1111-1111-111111111901', 2,
'When should the first top dressing of CAN fertilizer be applied?',
'["At planting time", "3-4 weeks after emergence", "At harvest time", "Only when plants show yellowing"]',
1, 'First top dressing should be applied 3-4 weeks after emergence when the maize is establishing.'),

('11111111-1111-1111-1111-111111111901', 3,
'What is the correct spacing between maize rows?',
'["25 cm", "50 cm", "75 cm", "100 cm"]',
2, 'Standard row spacing is 75 cm which allows for easy weeding and sufficient light penetration.'),

('11111111-1111-1111-1111-111111111901', 4,
'What moisture content is safe for long-term maize storage?',
'["20-25%", "15-18%", "12-13%", "8-10%"]',
2, 'Maize should be dried to 12-13% moisture content for safe long-term storage without mold or pest issues.');

-- =====================================================
-- COURSE 2: DAIRY FARMING ESSENTIALS
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('22222222-2222-2222-2222-222222222222', 'dairy-farming-essentials',
'Dairy Farming Essentials', 'Misingi ya Ufugaji wa Ng''ombe wa Maziwa',
'Master the fundamentals of dairy farming in Kenya. Learn about breed selection, feeding, health management, and milk production to build a profitable dairy enterprise in Nakuru County.',
'Jifunze misingi ya ufugaji wa ng''ombe wa maziwa nchini Kenya. Jifunze kuhusu uchaguzi wa kizazi, ulishaji, usimamizi wa afya, na uzalishaji wa maziwa kujenga biashara yenye faida katika Kaunti ya Nakuru.',
'beginner', 'livestock', 15, 15,
ARRAY['dairy', 'cattle', 'milk production', 'livestock'],
ARRAY[]::TEXT[]);

-- Module 1: Getting Started with Dairy
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('22222222-2222-2222-2222-222222222201', '22222222-2222-2222-2222-222222222222', 1,
'Getting Started with Dairy Farming', 'Kuanza Ufugaji wa Maziwa',
'Learn the basics of starting a dairy farming enterprise including breed selection and housing.');

-- Lesson 2.1.1: Introduction to Dairy Farming
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222001', '22222222-2222-2222-2222-222222222201', 1,
'Introduction to Dairy Farming in Kenya', 'Utangulizi wa Ufugaji wa Maziwa nchini Kenya', 'text', 25,
$$## Introduction to Dairy Farming in Kenya

Dairy farming is one of the most rewarding agricultural enterprises in Kenya, particularly in Nakuru County where conditions are ideal for milk production. The cool highland climate, availability of fodder crops, and strong market demand make this region a dairy farming hub. This course will guide you through building a successful dairy enterprise.

### Why Dairy Farming in Nakuru?

Nakuru County offers exceptional advantages for dairy farming:

**Climate Advantages:**
- Cool temperatures (15-25°C) ideal for exotic dairy breeds
- Adequate rainfall for pasture and fodder production
- Reduced heat stress on animals means higher milk production
- Lower disease pressure compared to hot, humid areas

**Market Advantages:**
- Strong local demand for milk and dairy products
- Presence of major processors (New KCC, Brookside)
- Well-established milk collection infrastructure
- Growing urban population in Nakuru town

**Infrastructure:**
- Good road network for milk transport
- Veterinary services available
- AI (Artificial Insemination) services accessible
- Agro-dealers and feed suppliers present

### Understanding the Dairy Business

Before starting, understand what dairy farming requires:

**1. Initial Investment**
- Good quality cow: KES 80,000-150,000 for in-calf heifer
- Housing: KES 50,000-200,000 depending on design
- Equipment: Milking buckets, feeds troughs, water systems
- Working capital for feeds and veterinary care

**2. Operational Requirements**
- Daily feeding and watering (twice daily minimum)
- Milking twice daily at consistent times
- Regular health monitoring and veterinary care
- Record keeping for each animal
- Labor (one person can manage 3-5 cows with good facilities)

**3. Income Potential**
A well-managed dairy cow in Nakuru can produce:
- Average: 15-25 liters per day during peak lactation
- Price: KES 35-50 per liter depending on market
- Monthly income per cow: KES 10,000-25,000 (after costs)

### Key Success Factors

**1. Quality Animals**
- Start with good genetic foundation
- Buy from reputable farms with production records
- Health status is critical - test before purchase

**2. Proper Nutrition**
- Dairy cows need quality feeds year-round
- Plan for dry season feeding
- Balance between forages and concentrates

**3. Good Housing**
- Clean, dry, well-ventilated shelter
- Adequate space per animal
- Protection from weather extremes

**4. Health Management**
- Preventive care is cheaper than treatment
- Regular deworming and vaccination
- Quick response to illness

**5. Breeding Management**
- Timely heat detection and service
- Quality genetics through AI
- Target calving interval of 12-14 months

### Types of Dairy Systems

**1. Zero Grazing (Recommended for Nakuru smallholders)**
- Animals confined, feeds brought to them
- Higher production per animal
- Requires consistent fodder supply
- Better manure collection

**2. Semi-Zero Grazing**
- Partial grazing with supplementary feeding
- More flexible than pure zero grazing
- Good for farms with some pasture

**3. Pastoral/Extensive**
- Animals graze freely
- Lower production but lower costs
- Suitable for indigenous breeds

### Tips for Nakuru Farmers

- Start small (1-2 cows) and learn before expanding
- Join a dairy cooperative for better milk prices and services
- Visit successful dairy farms in your area to learn
- Establish fodder production before buying cows
- Keep detailed records from day one
- Build relationships with veterinarians and AI providers

### Common Mistakes to Avoid

- Buying cheap, poor-quality animals
- Starting without adequate fodder preparation
- Underestimating feed requirements
- Neglecting regular health management
- Poor record keeping
- Irregular milking times

### Summary

Dairy farming in Nakuru offers excellent potential for income generation. Success requires commitment to daily management, investment in quality animals and facilities, and continuous learning. Start with proper planning, quality animals, and good management practices to build a profitable dairy enterprise.
$$,
'DAIRY LESSON 1: Getting Started

Why Nakuru is great for dairy:
- Cool climate (15-25°C) - less heat stress
- Good rainfall for fodder
- Strong milk market (KCC, Brookside)

What you need to start:
- In-calf heifer: KES 80,000-150,000
- Housing: KES 50,000-200,000
- Feed and vet money

Income potential:
- 15-25 liters/day per cow
- KES 35-50 per liter
- Monthly: KES 10,000-25,000 profit/cow

Tip: Start with 1-2 cows and learn!

Reply NEXT for breed selection.');

-- Lesson 2.1.2: Breed Selection
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222002', '22222222-2222-2222-2222-222222222201', 2,
'Choosing the Right Dairy Breed', 'Kuchagua Kizazi Sahihi cha Maziwa', 'text', 30,
$$## Choosing the Right Dairy Breed

Selecting the right breed is one of the most important decisions in dairy farming. Different breeds have different strengths, and your choice should match your farming conditions, management capacity, and market needs. In Nakuru County, several dairy breeds perform exceptionally well.

### Major Dairy Breeds in Kenya

**1. Friesian (Holstein-Friesian)**

*Characteristics:*
- Large body size (500-700 kg mature weight)
- Black and white or red and white coloring
- Highest milk production potential
- Produces milk with lower butterfat (3.2-3.5%)

*Performance in Nakuru:*
- Can produce 25-40 liters/day under good management
- Average lactation: 5,000-8,000 liters
- Thrives in cool highland areas like Molo, Elburgon

*Best For:*
- Farmers with good feed resources
- Zero-grazing systems
- High-volume milk production

*Challenges:*
- Higher feed requirements
- More susceptible to diseases
- Needs good management

**2. Ayrshire**

*Characteristics:*
- Medium-sized (450-550 kg)
- Red/mahogany and white coloring
- Hardy and adaptable
- Good butterfat content (3.8-4.2%)

*Performance in Nakuru:*
- Produces 15-25 liters/day
- Average lactation: 4,000-6,000 liters
- Excellent for Nakuru highland conditions

*Best For:*
- Small-scale farmers
- Areas with variable feed supply
- Cheese and yogurt production

*Advantages:*
- More disease resistant than Friesian
- Better forager
- Good longevity

**3. Jersey**

*Characteristics:*
- Smallest dairy breed (350-450 kg)
- Fawn/brown color, often with dark face
- Docile temperament
- Highest butterfat content (4.5-5.5%)

*Performance in Nakuru:*
- Produces 12-20 liters/day
- Average lactation: 3,500-5,000 liters
- Efficient feed converter

*Best For:*
- Limited land/feed situations
- Value-added dairy products
- Farmers preferring gentle animals

*Advantages:*
- Easy calving
- Lower feed requirements per liter produced
- Long productive life

**4. Guernsey**

*Characteristics:*
- Medium-sized
- Fawn and white coloring
- High butterfat (4.0-4.5%)
- Golden-colored milk

*Performance:*
- Similar to Ayrshire in production
- Less common but gaining popularity
- Good for Nakuru conditions

**5. Crossbreeds**

Many Nakuru farmers use crossbreeds:
- Friesian x Ayrshire - balances production and hardiness
- Friesian x Sahiwal - adapts to varied conditions
- Upgrade crosses from local zebu

### How to Choose Your Breed

Consider these factors:

**1. Your Feed Resources**
- High feeds available? Consider Friesian
- Limited feeds? Consider Jersey or Ayrshire
- Variable supply? Ayrshire or crossbreeds

**2. Management Intensity**
- High management capacity? Friesian
- Moderate management? Ayrshire
- Basic management? Crossbreeds

**3. Your Market**
- Selling raw milk by volume? Friesian
- Making cheese/yogurt? Jersey or Guernsey
- Mixed products? Ayrshire

**4. Climate in Your Location**
- Cool highlands (Molo, Elburgon)? Any breed
- Warmer areas (Gilgil, Naivasha)? Crossbreeds or Ayrshire

### Where to Buy Quality Animals

**Reputable Sources in Nakuru Region:**
- ADC (Agricultural Development Corporation) farms
- KALRO Naivasha dairy unit
- Established private dairy farms
- Dairy cooperatives (member referrals)

**What to Check When Buying:**

1. **Health Certificate** - Must have TB and Brucellosis test (negative)
2. **Production Records** - Dam and sire records if available
3. **Physical Examination:**
   - Alert, bright eyes
   - Smooth, shiny coat
   - Four functional teats, properly placed
   - Good udder attachment
   - Strong legs and hooves
   - No signs of lameness

4. **Age and Status:**
   - In-calf heifers: 2-3 years old, 5-7 months pregnant
   - Lactating cows: Check current production

### Tips for Nakuru Farmers

- Start with Ayrshire if you are new to dairy - more forgiving
- Buy from known farms with records rather than markets
- One excellent cow is better than three poor ones
- Consider upgrading local cattle through AI over time
- Join farmer groups to learn from experienced members
- Visit the animal at least twice before purchase

### Common Mistakes to Avoid

- Buying based on price alone
- Not verifying health status
- Choosing Friesian without adequate resources
- Buying from unknown sources/markets
- Not quarantining new animals

### Summary

Choose your dairy breed based on your specific conditions - feed resources, management capacity, and market needs. For most Nakuru smallholders, Ayrshire or Friesian-Ayrshire crosses offer a good balance of production and hardiness. Always buy from reputable sources and verify health status before purchase.
$$,
'DAIRY LESSON 2: Breed Selection

Top breeds for Nakuru:

1. FRIESIAN - Highest milk (25-40 L/day)
   - Needs good feeds and management
   - Best for: Zero-grazing, serious farmers

2. AYRSHIRE - Medium milk (15-25 L/day)
   - Hardy, disease-resistant
   - Best for: Beginners, variable conditions

3. JERSEY - Smaller (12-20 L/day)
   - Highest butterfat for yogurt/cheese
   - Best for: Limited land/feeds

Buying tips:
- Get TB & Brucellosis test certificate
- Check production records
- Inspect teats and udder
- Buy from known farms, not markets

Reply NEXT for housing requirements.');

-- Lesson 2.1.3: Housing Requirements
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222003', '22222222-2222-2222-2222-222222222201', 3,
'Dairy Cow Housing Requirements', 'Mahitaji ya Makazi ya Ng''ombe wa Maziwa', 'text', 25,
$$## Dairy Cow Housing Requirements

Proper housing is essential for dairy cow health, comfort, and productivity. A well-designed cow shed protects animals from harsh weather, reduces stress, and makes management easier. In Nakuru, where nights can be cold and rains heavy, good housing significantly impacts milk production.

### Basic Housing Principles

**1. Protection from Elements**
- Shelter from rain, wind, and extreme temperatures
- Nakuru highlands can drop to 10°C at night
- Rain protection prevents pneumonia

**2. Adequate Space**
Each adult cow needs:
- Resting area: 8-10 square meters
- Feeding area: 75-90 cm feed trough space
- Exercise area: 10-15 square meters (if zero-grazing)

**3. Good Ventilation**
- Fresh air prevents respiratory diseases
- Removes ammonia from urine/manure
- Reduces humidity and dampness

**4. Easy Cleaning**
- Smooth, sloped floors for drainage
- Accessible for manure removal
- Prevents accumulation of waste

### Types of Dairy Housing

**1. Simple Open-Sided Shed (Recommended for Beginners)**
- Three-sided structure with roof
- Open side faces away from prevailing wind
- Low cost: KES 30,000-50,000 for 2-3 cows
- Good ventilation
- Easy to build with local materials

**2. Enclosed Shed with Windows**
- Fully enclosed with ventilation openings
- Better protection in very cold areas (Molo, Elburgon)
- Higher cost: KES 80,000-150,000
- Requires proper ventilation design

**3. Free Stall/Cubicle Housing**
- Individual resting spaces
- Common lying area with separate cubicles
- Suitable for larger herds (5+ cows)
- More efficient use of space

### Construction Specifications

**Floor:**
- Concrete is best (prevents foot problems, easy to clean)
- Slope: 2-3% toward drainage channel
- Rough texture to prevent slipping
- Alternative: Compacted murram with bedding

**Walls:**
- Lower 1 meter: Solid (concrete blocks, stone)
- Upper section: Open or timber/iron sheet
- Height: Minimum 2.5 meters at sides

**Roof:**
- Iron sheets or thatch
- Overhang of 60-100 cm to protect from rain
- Slope for water runoff
- Ridge ventilation in enclosed sheds

**Feeding Trough:**
- Width: 60-80 cm
- Depth: 30-40 cm
- Height: 40-50 cm from floor
- Allow 75 cm per cow

**Water Trough:**
- Constant supply of clean water
- Minimum 50 liters capacity per cow
- Protected from contamination
- Easy to clean

### Zero-Grazing Unit Layout

A complete zero-grazing unit includes:

1. **Resting/Sleeping Area**
   - Under roof, with bedding
   - Clean and dry

2. **Feeding Area**
   - Feed troughs along one side
   - Water trough at end

3. **Exercise/Loafing Area**
   - Partially shaded
   - For movement and exercise

4. **Manure Storage**
   - Pit or heap away from housing
   - Easy access for collection
   - Away from water sources

5. **Calf Pen**
   - Separate area for calves
   - Protected and warm

6. **Milking Area**
   - Clean, covered space
   - Good lighting
   - Can be in main shed or separate

### Bedding Materials

Good bedding improves comfort and hygiene:
- Wheat/barley straw (common in Nakuru)
- Maize stover (chopped)
- Wood shavings
- Sawdust

**Management:**
- Replace when wet or soiled
- Collect used bedding for composting
- Deep litter system: add layers, clean periodically

### Tips for Nakuru Farmers

- Orient shed with long axis east-west for even light
- Open side should face north or east (away from rain)
- In cold areas (Molo), add windbreaks on open side during cold season
- Concrete floor is worth the investment - pays back through cow health
- Include space for expansion in initial design
- Plan manure management from the start
- Keep milking area very clean

### Common Mistakes to Avoid

- Building too small (cows need space)
- Poor drainage (causes hoof problems, mastitis)
- Inadequate ventilation (respiratory disease)
- No exercise area (health and reproduction issues)
- Feeding and water troughs too high or too low
- Not planning for manure management

### Cost Estimates for Nakuru

| Item | Basic Shed (2 cows) | Standard (3-4 cows) |
|------|---------------------|---------------------|
| Foundation | KES 10,000 | KES 20,000 |
| Floor (concrete) | KES 15,000 | KES 30,000 |
| Walls | KES 10,000 | KES 25,000 |
| Roof | KES 15,000 | KES 35,000 |
| Troughs | KES 5,000 | KES 10,000 |
| **Total** | **KES 55,000** | **KES 120,000** |

### Summary

Invest in proper housing for your dairy cows. Good housing protects animal health, improves production, and makes management easier. Start with a simple but well-designed structure that can be expanded later. Key features are adequate space, good drainage, proper ventilation, and easy access for cleaning and feeding.
$$,
'DAIRY LESSON 3: Housing

Space needed per cow:
- Resting: 8-10 sq meters
- Feeding: 75-90 cm trough space
- Exercise: 10-15 sq meters

Key features:
- Concrete floor (sloped 2-3% for drainage)
- Roof overhang 60-100 cm
- Good ventilation
- Clean water trough

Costs (2-3 cows):
- Basic shed: KES 50,000-80,000
- Standard: KES 100,000-150,000

Tips:
- Open side faces away from rain
- Concrete floor prevents diseases
- Plan for manure storage

Reply NEXT for feeding management.');

-- Module 2: Feeding and Nutrition
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('22222222-2222-2222-2222-222222222202', '22222222-2222-2222-2222-222222222222', 2,
'Feeding and Nutrition', 'Ulishaji na Lishe',
'Master dairy cow nutrition including fodder production, concentrate feeding, and ration formulation.');

-- Lesson 2.2.1: Dairy Nutrition Basics
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222004', '22222222-2222-2222-2222-222222222202', 1,
'Understanding Dairy Cow Nutrition', 'Kuelewa Lishe ya Ng''ombe wa Maziwa', 'text', 30,
$$## Understanding Dairy Cow Nutrition

Nutrition is the most critical factor in dairy cow productivity. Feed accounts for 60-70% of production costs, and feeding mistakes directly impact milk yield and cow health. Understanding what your cow needs and how to provide it efficiently is essential for profitable dairy farming.

### Nutritional Requirements of Dairy Cows

Dairy cows need six essential nutrient groups:

**1. Water**
- Most critical nutrient - needed constantly
- A lactating cow drinks 70-120 liters per day
- Milk is 87% water
- Clean, fresh water must be available at all times
- Shortage immediately reduces milk production

**2. Energy**
- Powers body functions and milk production
- Sources: Grains (maize, wheat), molasses, fodder
- Deficiency causes: Low milk, weight loss, poor reproduction
- Excess causes: Obesity, metabolic problems

**3. Protein**
- Builds muscle, produces milk protein
- Sources: Dairy meal, cotton seed cake, sunflower cake, legume fodder
- Requirement: 16-18% of diet for lactating cows
- Critical for high milk production

**4. Minerals**
- Calcium and phosphorus for bones, milk
- Salt (sodium chloride) for body functions
- Trace minerals: zinc, copper, selenium, iodine
- Deficiency causes: Milk fever, weak bones, poor reproduction

**5. Vitamins**
- Vitamin A: Vision, immunity (from green fodder)
- Vitamin D: Calcium absorption (from sunlight)
- Vitamin E: Reproduction, immunity
- Most supplied through quality feeds

**6. Fiber**
- Essential for rumen function
- Maintains butterfat in milk
- Sources: Hay, straw, fodder stems
- Minimum 18-20% of diet

### Types of Feeds

**Roughages (Forages)**
Low in energy, high in fiber. Form the bulk of diet.

*Green fodder:*
- Napier grass (most common in Nakuru)
- Rhodes grass
- Kikuyu grass
- Lucerne (alfalfa)
- Desmodium

*Conserved fodder:*
- Hay (dried grass)
- Silage (fermented fodder)
- Straw (low quality, needs supplementation)

**Concentrates**
High in energy and/or protein. Supplement roughages.

*Energy concentrates:*
- Maize germ/bran
- Wheat bran/pollard
- Molasses

*Protein concentrates:*
- Cotton seed cake
- Sunflower cake
- Soybean meal
- Fish meal

*Commercial dairy meal:*
- Pre-mixed, balanced feed
- Convenient but more expensive
- 16% or 18% protein common types

### Basic Feeding Guidelines

**Maintenance Requirement:**
What the cow needs just to stay alive:
- 2-3 kg hay equivalent per 100 kg body weight
- About 10-15 kg fodder for average cow

**Production Requirement:**
Additional feed for each liter of milk:
- 0.4-0.5 kg concentrate per liter of milk
- Or equivalent in high-quality fodder

**Example Daily Ration (Cow producing 15 liters):**
- Napier grass: 40-50 kg (fresh, chopped)
- Dairy meal: 6-7 kg
- Mineral lick: Free access
- Water: 70-100 liters
- Salt: 50g

### Feeding Schedule

Establish consistent feeding times:

**Morning (6:00 AM):**
- Fresh water check
- 3-4 kg dairy meal
- 20-25 kg Napier grass

**Afternoon (2:00 PM):**
- Fresh fodder top-up
- Water check

**Evening (5:00 PM):**
- 3-4 kg dairy meal
- 20-25 kg Napier grass
- Night hay (2-3 kg)

### Tips for Nakuru Farmers

- Grow enough Napier grass (0.25 acres per cow minimum)
- Establish fodder bank before getting cows
- Conserve excess fodder as hay or silage for dry season
- Mix legumes (Desmodium, Lucerne) with grass for protein
- Introduce new feeds gradually over 2 weeks
- Feed after milking, not before (prevents flavor in milk)

### Common Mistakes to Avoid

- Feeding insufficient amounts (underfed cows cannot produce well)
- Sudden feed changes (causes digestive upsets)
- Ignoring water supply (major cause of low production)
- Not providing minerals (causes deficiency diseases)
- Overfeeding concentrates (causes acidosis, laminitis)
- Feeding moldy or spoiled feeds

### Summary

Good nutrition is the foundation of profitable dairy farming. Provide clean water always, adequate quality roughage, and balanced concentrate supplements based on milk production. Plan your fodder production carefully and conserve excess for dry seasons. Remember, you cannot milk out what you do not feed in.
$$,
'DAIRY LESSON 4: Nutrition Basics

A lactating cow needs daily:
- Water: 70-120 liters (ALWAYS available)
- Fodder: 40-50 kg fresh Napier grass
- Dairy meal: 0.5 kg per liter of milk
- Minerals: Free-choice lick

Example for 15L/day cow:
- 50 kg Napier grass
- 6-7 kg dairy meal
- Mineral lick
- 70-100 L water

Feed schedule:
- Morning: Dairy meal + fodder after milking
- Afternoon: Fresh fodder
- Evening: Dairy meal + fodder + hay

Rule: You cannot milk out what you do not feed in!

Reply NEXT for fodder production.');

-- Lesson 2.2.2: Fodder Production
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222005', '22222222-2222-2222-2222-222222222202', 2,
'Fodder Production and Conservation', 'Uzalishaji na Uhifadhi wa Malisho', 'text', 30,
$$## Fodder Production and Conservation

Reliable fodder supply is the backbone of successful dairy farming. In Nakuru County, where land is often limited, efficient fodder production can make the difference between profit and loss. This lesson covers establishing and managing fodder crops, plus conservation methods for year-round feeding.

### Napier Grass - The King of Fodder

Napier grass (Pennisetum purpureum) is the most important fodder crop for Nakuru dairy farmers.

**Why Napier Grass:**
- Highest yields (150-250 tons/ha/year under good management)
- Easy to establish and manage
- Nutritious when harvested correctly
- Adapted to Nakuru climate
- Multiple harvests per year

**Varieties for Nakuru:**
- Kakamega 1 & 2 - High yielding, disease resistant
- South Africa - Popular, good quality
- French Cameroon - Large stems, high biomass

**Establishment:**
1. Land preparation: Plough and harrow to fine tilth
2. Planting material: Root splits or stem cuttings (3 nodes)
3. Spacing: 90 cm x 60 cm (18,500 plants/hectare)
4. Planting: In furrows or holes, at 45° angle
5. Time: Beginning of long rains (March-April)
6. Fertilizer: 50 kg DAP per acre at planting
7. First harvest: 4-6 months after planting

**Management:**
- Top dress with CAN (50 kg/acre) after each harvest
- Apply manure slurry regularly
- Weed during establishment
- Irrigate during dry spells if possible

**Harvesting:**
- First harvest when 1-1.5 meters tall
- Cut 5-10 cm above ground
- Harvest every 6-8 weeks during rains
- Every 10-12 weeks during dry season
- Chop to 2-3 cm pieces before feeding

### Other Fodder Options

**Rhodes Grass**
- Good for hay making
- Tolerates drier conditions
- 4-6 harvests per year
- Can be grazed or cut

**Lucerne (Alfalfa)**
- Highest protein fodder (18-22%)
- Excellent for milk production
- Needs well-drained soil
- More management intensive

**Desmodium**
- Legume companion to Napier
- Fixes nitrogen in soil
- Improves Napier nutrition
- Controls striga weed

**Fodder Trees**
- Calliandra, Leucaena, Sesbania
- Protein-rich leaves
- Plant along boundaries
- Feed leaves only (not seeds of Leucaena)

### Land Requirement for Fodder

General guide for Nakuru (with irrigation or good rainfall):
- **0.25 acres** Napier grass per cow (minimum)
- **0.4 acres** per cow (comfortable year-round supply)
- **0.5 acres** if making silage for dry season

For 3 cows: Plan for 1-1.5 acres dedicated fodder

### Fodder Conservation - Hay Making

Hay allows you to store excess fodder for dry season.

**Best Fodder for Hay:**
- Rhodes grass (best for Nakuru)
- Napier grass (possible but challenging)
- Natural pasture grasses

**Hay Making Steps:**
1. Cut grass when flowering begins (highest nutrition)
2. Spread evenly in thin layer
3. Turn regularly (2-3 times daily)
4. Dry until stems break cleanly (about 15% moisture)
5. Bale or bundle
6. Store in dry place off ground

**Quality Indicators:**
- Green color retained
- Sweet smell (no mold)
- Stems break, don't bend
- Leaves attached

### Fodder Conservation - Silage Making

Silage is fermented fodder - excellent for dry season.

**Why Silage:**
- Preserves nutrition better than hay
- Works even in rainy weather
- Higher intake by cows
- Stores for 2+ years if sealed

**Silage Making Steps:**
1. Harvest Napier at 1 meter height
2. Wilt for 4-6 hours (reduce moisture)
3. Chop to 2-3 cm pieces
4. Pack tightly in pit, bags, or tube
5. Add molasses (1-2 kg per 100 kg fodder) optional
6. Compress to remove air
7. Seal completely (plastic, soil, polythene)
8. Ready to feed in 3-4 weeks

**Storage Options:**
- Pit silage: Dug pit lined with plastic
- Bag silage: Large polythene bags
- Tube silage: Commercial silage tubes
- Above-ground: Heaped and covered

### Tips for Nakuru Farmers

- Start fodder production 6 months before getting cows
- Interplant Napier with Desmodium for better nutrition
- Make silage during peak growth (May-August)
- Store 3-4 months feed as hay/silage for dry season
- Apply slurry from biogas or cattle pen to boost growth
- Join farmer groups to share machinery for hay/silage

### Common Mistakes to Avoid

- Underestimating land needed for fodder
- Harvesting Napier too late (becomes woody)
- Not fertilizing after harvest
- Making hay in wet weather (mold)
- Poor sealing of silage (spoilage)
- Not having dry season feed reserve

### Summary

Plan and establish sufficient fodder before acquiring dairy cows. Napier grass is your primary fodder crop - manage it well with proper fertilization and timely harvesting. Conserve excess fodder as hay or silage for dry season. A reliable fodder supply is the foundation of profitable dairy farming.
$$,
'DAIRY LESSON 5: Fodder Production

NAPIER GRASS basics:
- Land needed: 0.25-0.4 acres per cow
- Spacing: 90 cm x 60 cm
- First harvest: 4-6 months after planting
- Cut at 1-1.5 meters height
- Harvest every 6-8 weeks

After each harvest:
- Apply 50 kg CAN per acre
- Apply manure/slurry

For dry season:
- Make HAY from Rhodes grass
- Make SILAGE from Napier

Silage steps:
1. Cut Napier at 1 meter
2. Wilt 4-6 hours
3. Chop small
4. Pack tight, seal with plastic
5. Ready in 3-4 weeks

Plan: Start fodder 6 months before getting cows!

Reply NEXT for milking techniques.');

-- Lesson 2.2.3: Milking Techniques
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222006', '22222222-2222-2222-2222-222222222202', 3,
'Proper Milking Techniques', 'Mbinu Sahihi za Kukamua', 'text', 25,
$$## Proper Milking Techniques

Milking is the daily activity that generates income from your dairy enterprise. Proper milking technique ensures maximum milk let-down, maintains udder health, and produces clean, quality milk. Poor milking practices lead to mastitis, reduced production, and milk spoilage.

### Understanding Milk Let-Down

Milk let-down is a hormonal process that releases milk from the udder:

1. **Stimulation** - When you touch/wash the udder, the cow's brain releases oxytocin hormone
2. **Let-down** - Oxytocin causes muscles around milk glands to contract, pushing milk into teats
3. **Duration** - Let-down lasts only 5-7 minutes
4. **Opportunity** - You must complete milking within this window

**Critical Points:**
- Stress blocks oxytocin release (no let-down)
- Keep cow calm and comfortable
- Maintain consistent routine
- Complete milking quickly and efficiently

### Preparing for Milking

**Equipment Needed:**
- Clean milking bucket (seamless, stainless steel preferred)
- Clean cloth or towel for each cow
- Warm water for washing
- Teat dip solution (iodine-based)
- Strip cup for checking milk
- Hobbles (if needed for kicking cows)

**Before Milking:**
- Wash hands thoroughly with soap
- Wear clean clothes
- Ensure milking area is clean
- Tie cow in comfortable position
- Offer some feed to keep cow calm

### Step-by-Step Milking Process

**1. Pre-Milking Preparation (1-2 minutes)**
- Approach cow calmly from the side
- Wash udder with warm water and cloth
- Dry thoroughly with clean towel
- Massage udder gently to stimulate let-down

**2. Strip Test (30 seconds)**
- Draw 2-3 squirts from each teat into strip cup
- Check for clots, blood, or abnormal milk
- Abnormalities indicate mastitis - do not mix with good milk
- This also stimulates let-down

**3. Milking (4-6 minutes)**
- Start milking within 1 minute of washing
- Use full-hand grip around teat
- Squeeze from top to bottom in smooth motion
- Alternate hands, milk two teats at a time
- Keep steady rhythm
- Milk out completely

**4. Post-Milking Care**
- Dip each teat in teat dip solution
- Teat dip seals teat opening against bacteria
- Do not wash off - let it dry
- Release cow to feeding area
- Do not allow cow to lie down for 30 minutes (teats still open)

### Milking Schedule

**Consistent Timing is Critical:**
- Morning: 5:00-6:00 AM
- Evening: 5:00-6:00 PM
- Maintain 12-hour interval
- Never skip or delay milking

**Effects of Inconsistent Milking:**
- Reduced milk production
- Increased mastitis risk
- Udder discomfort for cow
- Permanent production loss

### Milking Hygiene

**Clean Milk Requirements:**
- Wash hands before each cow
- Use individual towel per cow
- Milk into covered bucket
- Strain milk immediately after milking
- Cool milk as quickly as possible
- Deliver to collection within 2 hours (or refrigerate)

**Common Contamination Sources:**
- Dirty hands
- Unclean udder
- Dirty equipment
- Flies and dust
- Mixing with old milk

### Signs of Mastitis

Check every milking for:
- Clots or flakes in milk
- Watery or discolored milk
- Blood in milk
- Swollen, hot, or painful udder quarter
- Reduced milk from one quarter

**Action:** Separate milk from affected quarter, call veterinarian.

### Milk Handling After Milking

1. **Strain immediately** through clean cloth or strainer
2. **Cool quickly** - place in cold water bath or refrigerator
3. **Keep covered** to prevent contamination
4. **Deliver promptly** to collection center
5. **Clean equipment** immediately with hot water and detergent

### Tips for Nakuru Farmers

- Start milking at same time every day
- Milk in clean, fly-free area
- Train heifers to milking before first calving
- Use name/gentle voice - keeps cow calm
- Wet milking (lubricant on hands) can spread infection - avoid
- Complete milking within 6 minutes per cow
- Join cooperative for better milk prices

### Common Mistakes to Avoid

- Irregular milking times
- Incomplete milking (leaves milk, causes mastitis)
- Not checking for mastitis daily
- Dirty milking equipment
- Allowing cow to lie immediately after milking
- Mixing milk from sick cows with healthy cows
- Delayed cooling/delivery

### Summary

Proper milking technique protects udder health and milk quality. Follow consistent timing, maintain strict hygiene, complete milking quickly and fully, and apply teat dip after every milking. Quality milk starts with good milking practices.
$$,
'DAIRY LESSON 6: Milking Techniques

Milking schedule:
- Morning: 5-6 AM
- Evening: 5-6 PM
- Keep 12-hour interval ALWAYS

Milking steps:
1. Wash udder with warm water
2. Dry with clean towel
3. Strip test (check for mastitis)
4. Milk completely (5-6 minutes)
5. Apply teat dip after milking

Key hygiene rules:
- Wash hands before each cow
- Use clean equipment
- Strain milk immediately
- Cool milk quickly

Mastitis signs:
- Clots/flakes in milk
- Watery or bloody milk
- Hot/swollen udder

Keep cow standing 30 min after milking!

Reply NEXT for health management.');

-- Module 3: Health and Reproduction
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('22222222-2222-2222-2222-222222222203', '22222222-2222-2222-2222-222222222222', 3,
'Health and Reproduction', 'Afya na Uzazi',
'Learn to maintain dairy cow health, prevent diseases, and manage breeding for optimal productivity.');

-- Lesson 2.3.1: Common Diseases
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222007', '22222222-2222-2222-2222-222222222203', 1,
'Common Dairy Cattle Diseases', 'Magonjwa ya Kawaida ya Ng''ombe wa Maziwa', 'text', 30,
$$## Common Dairy Cattle Diseases

Disease prevention and early detection are essential skills for dairy farmers. Sick cows produce less milk, require expensive treatment, and may die or have reduced productive life. Understanding common diseases helps you protect your investment and maintain profitable production.

### Mastitis - The Most Important Disease

Mastitis is infection of the udder - the most economically damaging dairy disease.

**Types:**
- **Clinical mastitis:** Visible signs (clots, swelling, abnormal milk)
- **Subclinical mastitis:** No visible signs but reduced production and quality

**Causes:**
- Bacteria entering teat canal
- Poor milking hygiene
- Teat injury
- Dirty housing

**Signs:**
- Clots, flakes, or blood in milk
- Watery or discolored milk
- Hot, swollen, painful udder quarter
- Reduced milk from one quarter
- Sometimes fever and loss of appetite

**Prevention:**
- Clean milking hygiene (see milking lesson)
- Teat dipping after every milking
- Treat teat injuries promptly
- Clean, dry bedding
- Cull chronic cases

**Treatment:**
- Isolate cow and milk separately
- Call veterinarian for antibiotic treatment
- Follow milk withdrawal period
- Dry cow therapy at drying off

### East Coast Fever (ECF)

Tick-borne disease - very serious for exotic breeds in Nakuru.

**Cause:** Parasite (Theileria parva) spread by brown ear tick

**Signs:**
- High fever (over 40°C)
- Swollen lymph nodes (especially behind ear)
- Reduced appetite and milk production
- Watery eyes and nose
- Difficulty breathing in advanced stages
- Death within 2-3 weeks if untreated

**Prevention:**
- Regular tick control (dipping or spraying)
- Dip every 5-7 days during tick season
- ECF immunization (contact veterinarian)
- Quarantine new animals

**Treatment:**
- Must be treated EARLY to save animal
- Buparvaquone injection (Butalex)
- Supportive care (fluids, vitamins)
- Very expensive if advanced

### Anaplasmosis (Gallsickness)

Another tick-borne disease common in Nakuru.

**Signs:**
- Fever
- Pale mucous membranes (anemia)
- Weakness
- Reduced milk production
- May see yellow coloring of mucous membranes

**Prevention:** Tick control

**Treatment:** Oxytetracycline injection, blood transfusion in severe cases

### Foot Rot

Common in wet conditions, especially during Nakuru rainy season.

**Cause:** Bacteria entering damaged skin between toes

**Signs:**
- Lameness (cow limping)
- Swelling between toes
- Foul smell from foot
- Reluctance to walk or stand

**Prevention:**
- Dry, clean housing
- Good drainage in exercise area
- Regular hoof trimming
- Footbath with copper sulfate

**Treatment:**
- Clean and trim affected area
- Antibiotic injection
- Keep in dry area during recovery

### Bloat

Dangerous condition - can kill within hours.

**Cause:** Trapped gas in rumen from eating excessive legumes, wet young fodder, or concentrate without roughage

**Signs:**
- Swelling on left side of abdomen
- Difficulty breathing
- Restlessness, kicking at belly
- May collapse and die if severe

**Prevention:**
- Feed hay before lush pasture
- Do not feed excessive legumes
- Wilt fresh lucerne before feeding
- Gradual diet changes

**Treatment:**
- Drench with vegetable oil (500ml)
- Walk the cow gently
- In emergency: trocar and cannula (call vet immediately)

### Milk Fever

Occurs around calving in high-producing cows.

**Cause:** Low blood calcium after calving

**Signs:**
- Occurs within 48 hours of calving
- Muscle tremors, weakness
- Cannot stand
- Cold ears
- Low body temperature

**Prevention:**
- Do not overfeed during dry period
- Calcium supplementation around calving
- Exercise for dry cows

**Treatment:**
- Calcium injection IV/SC - call veterinarian immediately
- Usually responds quickly to treatment

### Preventive Health Program

**Routine Program for Nakuru Dairy Cows:**

| Activity | Frequency |
|----------|-----------|
| Tick control | Every 5-7 days (spray/dip) |
| Deworming | Every 3 months |
| FMD vaccination | Every 6 months |
| ECF immunization | Once (immunity lasts years) |
| Brucellosis test | Before breeding |
| Mastitis check | Every milking |
| Hoof trimming | Every 6 months |

### Tips for Nakuru Farmers

- Build relationship with a reliable veterinarian
- Keep basic medicines at home (wound spray, dewormer)
- Act quickly when you notice illness - early treatment saves money
- Maintain complete health records
- Quarantine new animals for 3-4 weeks
- Regular tick control is non-negotiable

### When to Call the Veterinarian

**Immediately:**
- Cannot stand
- Severe bloat
- Fever over 40°C
- Not eating for more than 24 hours
- Difficult calving
- Retained placenta

**Within 24 hours:**
- Mastitis not responding to treatment
- Limping
- Diarrhea continuing over 24 hours

### Summary

Disease prevention is cheaper than treatment. Maintain strict tick control, follow vaccination and deworming schedules, and practice good milking hygiene. Learn to recognize early signs of common diseases and act quickly. A healthy cow is a productive cow.
$$,
'DAIRY LESSON 7: Common Diseases

Top diseases in Nakuru:

1. MASTITIS - check every milking
   - Signs: clots in milk, swollen udder
   - Prevention: clean milking, teat dip

2. EAST COAST FEVER - tick-borne
   - Signs: fever, swollen lymph nodes
   - Prevention: dip/spray every 5-7 days!

3. FOOT ROT - wet conditions
   - Signs: lameness, foul smell
   - Prevention: dry housing, foot trimming

4. BLOAT - emergency!
   - Signs: swollen left side, difficulty breathing
   - Prevention: hay before lush pasture

Prevention schedule:
- Tick control: Every 5-7 days
- Deworming: Every 3 months
- Vaccination: As per vet advice

Rule: Early treatment saves money!

Reply NEXT for breeding management.');

-- Lesson 2.3.2: Breeding Management
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222008', '22222222-2222-2222-2222-222222222203', 2,
'Breeding and Reproduction Management', 'Usimamizi wa Uzazi', 'text', 30,
$$## Breeding and Reproduction Management

Successful reproduction is essential for dairy profitability. A cow must calve regularly to maintain milk production. Poor reproductive management leads to long dry periods, fewer calves, and reduced lifetime milk production. This lesson covers heat detection, breeding decisions, and pregnancy management.

### Understanding the Reproductive Cycle

**Key Terms:**
- **Heat (Estrus):** When the cow is ready and willing to mate
- **Heat cycle:** Repeats every 18-24 days (average 21 days)
- **Gestation:** Pregnancy length - approximately 280 days (9 months)
- **Calving interval:** Time between calvings - target 12-14 months

**Breeding Targets:**
- First breeding: 15 months of age (or 300-350 kg body weight)
- Breeding after calving: Wait 60-90 days post-calving
- Target conception by: 120 days post-calving

### Heat Detection - Critical Skill

Missing heat is the biggest cause of poor reproduction. Cows show heat for only 12-18 hours.

**Signs of Heat:**

**Primary Signs:**
- Standing to be mounted (most reliable sign)
- Allowing other cows to mount her

**Secondary Signs:**
- Restlessness, walking fence lines
- Mounting other cows
- Bellowing/vocalization
- Reduced appetite
- Reduced milk production
- Clear mucus discharge from vulva
- Swollen, red vulva
- Tail raised

**When to Observe:**
- Early morning (5-6 AM) for 15-20 minutes
- Late evening (5-6 PM) for 15-20 minutes
- Cows often show heat at night

**Heat Detection Aids:**
- Keep records of expected heat dates
- Tail paint or chalk (rubbed off when mounted)
- Heat detection patches (Kamar, etc.)
- Teaser bull (vasectomized)

### Artificial Insemination (AI)

AI is recommended for Nakuru dairy farmers for several reasons:
- Access to superior genetics
- Disease prevention
- Choice of breed/characteristics
- Often cheaper than keeping bull

**Timing of AI - The AM/PM Rule:**
- Heat observed in morning → AI in afternoon/evening
- Heat observed in evening → AI next morning
- Best: 12-18 hours after standing heat begins

**AI Service Providers in Nakuru:**
- KAGRC (Kenya Animal Genetic Resources Centre) - government
- Private AI service providers
- Some veterinarians offer AI services
- Dairy cooperatives may have AI technicians

**Cost:** KES 500-1,500 per service depending on semen type

**Semen Selection:**
Consider:
- Production records of sire
- Calving ease (especially for heifers)
- Udder characteristics
- Fertility
- Match to your cow''s weaknesses

### Natural Service

If using a bull:
- Must be tested for diseases (Brucellosis, TB)
- One bull for 25-30 cows maximum
- Keep breeding records
- Replace bull every 2-3 years (avoid inbreeding)

### Pregnancy Diagnosis

Confirm pregnancy to avoid wasted time:
- Rectal examination by vet at 45-60 days
- Ultrasound at 28-35 days
- Natural signs: No return to heat after 21 days (not fully reliable)

**Benefits of Early Diagnosis:**
- Rebred quickly if not pregnant
- Plan for calving date
- Adjust feeding for pregnant cow
- Plan dry-off date

### Managing the Pregnant Cow

**First 6 Months:**
- Normal feeding and management
- Continue milking as normal
- Monitor body condition

**Month 7 (Dry-Off):**
- Stop milking to allow udder rest and regeneration
- Dry cow therapy (antibiotic in each quarter) - consult vet
- Reduce concentrates before drying off
- Abrupt cessation of milking is best

**Month 8-9 (Dry Period):**
- Maintain good body condition (not too fat)
- Provide quality roughage
- Moderate mineral supplementation
- Watch for swelling (edema) of udder
- Prepare calving area

**Around Calving:**
- Watch for signs: Relaxed vulva, udder filling, mucus discharge
- Move to clean, private calving area
- Have calving supplies ready
- Know how to assist or when to call vet

### Record Keeping for Reproduction

Track for each cow:
- All heat dates observed
- Service dates and semen/bull used
- Pregnancy confirmation date
- Expected calving date
- Actual calving date
- Any problems

Calculate:
- Days to first service (target: 60-90 days)
- Services per conception
- Calving interval

### Tips for Nakuru Farmers

- Observe for heat at least twice daily
- Record every heat even if you do not serve
- Plan services 60-90 days after calving
- Use AI for better genetics and disease control
- Confirm pregnancy early to catch problems
- Dry off cow 60 days before calving
- Body condition affects fertility - not too thin or fat

### Common Mistakes to Avoid

- Poor heat detection (missing heats)
- Breeding too early after calving (before 60 days)
- Not confirming pregnancy
- No dry period (exhausts cow)
- Ignoring body condition
- Not keeping breeding records

### Summary

Good reproductive management is critical for dairy profitability. Master heat detection, time insemination correctly, confirm pregnancy, and manage the dry period properly. Target a 12-14 month calving interval for optimal production and profitability.
$$,
'DAIRY LESSON 8: Breeding Management

Heat detection (observe 2x daily):
- Standing to be mounted (key sign!)
- Restlessness, mounting others
- Clear mucus discharge
- Reduced milk/appetite

AI timing (AM/PM rule):
- Heat in morning → AI evening
- Heat in evening → AI next morning

Breeding targets:
- First breeding: 15 months old
- After calving: Wait 60-90 days
- Calving interval: 12-14 months

Pregnancy check: 45-60 days by vet

Dry period:
- Stop milking 60 days before calving
- Dry cow therapy (antibiotic)

AI cost: KES 500-1,500 per service

Reply NEXT for calf rearing.');

-- Lesson 2.3.3: Calf Rearing
INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('22222222-2222-2222-2222-222222222009', '22222222-2222-2222-2222-222222222203', 3,
'Calf Rearing and Management', 'Ufugaji na Usimamizi wa Ndama', 'text', 25,
$$## Calf Rearing and Management

Calves are the future of your dairy herd. How you raise them in the first months of life determines their productive potential as adults. Good calf rearing produces healthy, well-grown replacement heifers and can also generate income through bull calf sales.

### Immediately After Birth

The first 24 hours are critical:

**1. Ensure Calf is Breathing**
- Clear mucus from nose and mouth
- Stimulate by rubbing with dry towel
- If not breathing, hold briefly upside down to drain fluids

**2. Disinfect Navel**
- Apply iodine or gentian violet to navel stump
- Repeat 2-3 times in first 48 hours
- Prevents navel ill (infection)

**3. Colostrum Feeding - CRITICAL**
Colostrum is the first milk, produced for 3-4 days after calving.

**Why Colostrum is Essential:**
- Contains antibodies for disease protection
- Calf is born with no immunity
- Antibodies only absorbed in first 24 hours
- Without colostrum, calves often die or grow poorly

**Colostrum Feeding Rules:**
- First feeding: Within 2 hours of birth (sooner is better)
- Amount: 2 liters in first feeding
- Second feeding: 2 more liters within 6-12 hours
- Total first day: 4-6 liters
- Continue colostrum feeding for 3-4 days

### Milk Feeding (Week 1 to Weaning)

**Whole Milk Feeding:**
- 4-5 liters per day (10% of body weight)
- Divide into 2-3 feedings daily
- Use clean bucket with nipple, or train to drink from bucket
- Milk should be fresh and warm (body temperature)

**Milk Replacer Option:**
- If selling all milk, use quality milk replacer
- Follow manufacturer mixing instructions
- More economical but requires proper preparation

**Feeding Schedule Example:**

| Age | Amount per Day | Feedings |
|-----|----------------|----------|
| 0-4 days | 4L colostrum | 2 times |
| 5-14 days | 4-5L milk | 2 times |
| 2-4 weeks | 5-6L milk | 2 times |
| 1-2 months | 5-6L milk | 2 times |
| 2-3 months | 4L milk + starter | 2 times |
| 3-4 months | 2L milk + starter | 1-2 times |
| 4+ months | Weaned | - |

### Introducing Solid Feeds

**Calf Starter (Concentrate):**
- Offer from 1 week of age
- Leave small amounts in clean trough
- Increase as calf eats more
- Target 1-2 kg per day by 2 months

**Quality Hay:**
- Offer from 2 weeks of age
- Stimulates rumen development
- Fresh, leafy hay preferred

**Water:**
- Fresh, clean water available from 1 week
- Separate from milk - do not mix

### Weaning

Target weaning at 3-4 months when calf:
- Eats 1.5-2 kg starter per day consistently
- Has developed rumen function
- Weighs at least 2.5 times birth weight

**Weaning Process:**
1. Reduce milk gradually over 1-2 weeks
2. Ensure solid feed intake is good
3. Monitor for stress signs
4. Keep in familiar environment

### Health Management for Calves

**Common Calf Health Problems:**

**1. Diarrhea (Scours)**
Most common cause of calf death.
- Causes: Bacteria, viruses, poor hygiene, overfeeding
- Signs: Loose or watery feces, weakness, dehydration
- Prevention: Colostrum, hygiene, proper feeding
- Treatment: Oral rehydration, reduce milk, call vet if severe

**2. Pneumonia**
Common in cold, damp conditions.
- Signs: Coughing, nasal discharge, fever, rapid breathing
- Prevention: Dry housing, good ventilation, avoid drafts
- Treatment: Antibiotics from veterinarian

**3. Navel Ill**
Infection through navel cord.
- Signs: Swollen, hot navel, weakness, fever
- Prevention: Disinfect navel at birth
- Treatment: Antibiotics, call vet

**Routine Health Care:**
- Deworming at 2, 4, and 6 months
- Vaccinations as per vet advice
- Regular observation for illness

### Housing for Calves

- Individual pen for first 2-4 weeks (prevents disease spread)
- Clean, dry bedding (straw or grass)
- Protection from rain and wind
- Good ventilation but no drafts
- Group housing after weaning

### Record Keeping

For each calf record:
- Birth date and birth weight
- Dam (mother) and sire (father)
- Colostrum intake
- Vaccinations and treatments
- Weight at key ages
- Weaning date

### Tips for Nakuru Farmers

- Colostrum is life-saving - never skip it
- Keep milk-feeding equipment very clean
- House calves separately from adults
- Watch for diarrhea - treat immediately
- Weigh calves monthly to track growth
- Keep heifer calves as replacements
- Sell bull calves at good age for best price

### Common Mistakes to Avoid

- Delayed or insufficient colostrum
- Dirty milk-feeding equipment
- Overfeeding milk (causes scours)
- Cold milk (causes digestive problems)
- Drafty or damp housing
- Delayed treatment of illness
- No record keeping

### Summary

Good calf rearing starts with immediate colostrum feeding and continues with proper milk feeding, gradual introduction of solid feeds, and careful health management. Invest time and care in your calves - they are the future of your dairy herd.
$$,
'DAIRY LESSON 9: Calf Rearing

First 24 hours CRITICAL:
1. Clear nose/mouth, ensure breathing
2. Disinfect navel with iodine
3. COLOSTRUM: 2 liters within 2 hours!
4. Another 2 liters within 12 hours

Colostrum = antibodies = survival

Milk feeding schedule:
- Week 1-2: 4-5 liters/day
- Month 1-2: 5-6 liters/day
- Month 3-4: Reduce, introduce starter
- Month 4+: Wean when eating 1.5-2 kg starter

Common problems:
- Diarrhea: Keep clean, give oral rehydration
- Pneumonia: Dry housing, no drafts

Tips:
- Feed milk warm and fresh
- Clean equipment after every feeding
- Keep calves separate from adults

Congratulations! You completed Dairy Farming Essentials!');

-- Quiz for Dairy Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('22222222-2222-2222-2222-222222222901', '22222222-2222-2222-2222-222222222009', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('22222222-2222-2222-2222-222222222901', 1,
'How much water does a lactating dairy cow need per day?',
'["10-20 liters", "30-50 liters", "70-120 liters", "150-200 liters"]',
2, 'A lactating dairy cow drinks 70-120 liters of water per day. Water is the most critical nutrient.'),

('22222222-2222-2222-2222-222222222901', 2,
'What is the most reliable sign that a cow is in heat?',
'["Bellowing loudly", "Standing to be mounted", "Reduced milk production", "Swollen udder"]',
1, 'Standing to be mounted by other cows is the primary and most reliable sign of heat.'),

('22222222-2222-2222-2222-222222222901', 3,
'When should a calf receive its first colostrum feeding?',
'["Within 2 hours of birth", "Within 24 hours of birth", "After 2 days", "When it starts walking"]',
0, 'Calves must receive colostrum within 2 hours of birth. Antibody absorption decreases rapidly after birth.'),

('22222222-2222-2222-2222-222222222901', 4,
'How often should tick control be done during tick season?',
'["Once a month", "Every 2 weeks", "Every 5-7 days", "Once during the season"]',
2, 'Tick control should be done every 5-7 days during tick season to prevent tick-borne diseases like ECF.');

-- =====================================================
-- COURSE 3: POULTRY BUSINESS SUCCESS
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('33333333-3333-3333-3333-333333333333', 'poultry-business-success',
'Poultry Business Success', 'Mafanikio ya Biashara ya Kuku',
'Build a profitable poultry enterprise in Nakuru. Learn about layers and broilers, housing, feeding, disease prevention, and marketing strategies for success.',
'Jenga biashara yenye faida ya kuku katika Nakuru. Jifunze kuhusu kuku wa mayai na nyama, makazi, ulishaji, kuzuia magonjwa, na mikakati ya masoko.',
'beginner', 'livestock', 12, 12,
ARRAY['poultry', 'layers', 'broilers', 'eggs', 'chicken'],
ARRAY[]::TEXT[]);

-- Module 1: Getting Started with Poultry
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('33333333-3333-3333-3333-333333333301', '33333333-3333-3333-3333-333333333333', 1,
'Getting Started with Poultry', 'Kuanza Ufugaji wa Kuku',
'Learn the basics of poultry farming including choosing between layers and broilers.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333001', '33333333-3333-3333-3333-333333333301', 1,
'Layers vs Broilers', 'Kuku wa Mayai vs Nyama', 'text', 20,
$$## Layers vs Broilers - Making Your Choice

**LAYERS (Egg Production):**
- 18-20 weeks to first egg
- 280-320 eggs per hen per year
- Steady daily income
- Higher initial investment
- 2-year commitment

**BROILERS (Meat):**
- 6-8 weeks to market (2-3 kg)
- Quick returns
- 5-6 batches per year possible
- Lower startup per batch

**Choose Layers if:** You want steady income, have capital to wait 5 months for returns.
**Choose Broilers if:** You want quick turnover, have market connections.

Nakuru prices: Eggs KES 350-450/tray, Broilers KES 450-700/kg live.
$$,
'POULTRY: Layers give 280-320 eggs/year, steady income but 5-month wait. Broilers ready in 6-8 weeks, quick cash. Start with 200-500 birds to learn!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333002', '33333333-3333-3333-3333-333333333301', 2,
'Poultry Housing Essentials', 'Misingi ya Makazi ya Kuku', 'text', 25,
$$## Poultry Housing Essentials

### Space Requirements
- **Layers:** 4-5 birds per sq meter
- **Broilers:** 8-10 birds per sq meter (finishing)
- **Nest boxes:** 1 per 4-5 hens

### Key Features
1. **Floor:** Concrete (easy cleaning), with 5-10cm litter
2. **Walls:** 1m solid, above wire mesh (predator-proof)
3. **Ventilation:** Good airflow, no ammonia smell
4. **Lighting:** Timer for 14-16 hours (layers need this!)

### Biosecurity
- Fence around poultry area
- Footbath with disinfectant
- No visitors in poultry house
- Clean between batches

**Cost estimate (500 layers):** KES 265,000-410,000 for complete house.
$$,
'HOUSING: Layers need 4-5 birds/sqm, broilers 8-10/sqm. Concrete floor, wire mesh walls, good ventilation. Footbath at entrance for biosecurity!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333003', '33333333-3333-3333-3333-333333333301', 3,
'Poultry Feeding Programs', 'Programu za Ulishaji wa Kuku', 'text', 25,
$$## Poultry Feeding Programs

### Layer Feeding
| Phase | Age | Protein |
|-------|-----|---------|
| Chick Starter | 0-8 wks | 20-22% |
| Grower | 8-18 wks | 16-18% |
| Layer | 20+ wks | 16-18% + HIGH calcium |

Daily consumption: 100-120g per layer

### Broiler Feeding
| Phase | Age | Protein |
|-------|-----|---------|
| Starter | 0-14 days | 22-24% |
| Grower | 14-28 days | 20-22% |
| Finisher | 28+ days | 18-20% |

Total feed per broiler: 5-6 kg to market weight

### Golden Rules
- Clean water ALWAYS available
- Never let feeders go empty
- Store feed dry, use within 3 weeks
- Change feeds gradually (3-5 days)

Feed = 65-75% of production cost!
$$,
'FEEDING: Layers eat 100-120g/day. Broilers need 5-6kg total to market. Water always available. Feed is 65-75% of cost - quality matters!');

-- Module 2: Health and Production
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('33333333-3333-3333-3333-333333333302', '33333333-3333-3333-3333-333333333333', 2,
'Health and Production', 'Afya na Uzalishaji',
'Disease prevention, vaccination schedules, and production optimization.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333004', '33333333-3333-3333-3333-333333333302', 1,
'Vaccination and Disease Prevention', 'Chanjo na Kuzuia Magonjwa', 'text', 30,
$$## Vaccination and Disease Prevention

### Essential Vaccines
| Age | Vaccine | Route |
|-----|---------|-------|
| Day 7 | Newcastle + IB | Eye drop |
| Day 14 | Gumboro | Drinking water |
| Day 21 | Newcastle | Drinking water |
| Week 6 | Fowl Pox | Wing web |
| Every 3 months | Newcastle (layers) | Water |

### Top Diseases to Watch
1. **Newcastle:** Twisted neck, sudden death - VACCINATE!
2. **Gumboro:** White diarrhea in chicks - Vaccinate day 14
3. **Coccidiosis:** Bloody diarrhea - Use coccidiostat in feed
4. **Fowl Pox:** Scabs on head - Wing web vaccine

### Biosecurity Musts
- Footbath at entrance (change daily)
- Change clothes before entering
- No visitors in poultry house
- Quarantine new birds 2-3 weeks
- Clean and disinfect between batches

**NEVER skip vaccinations - disease wipes out entire flocks!**
$$,
'VACCINES: Day 7 Newcastle, Day 14 Gumboro, Day 21 Newcastle, Week 6 Fowl Pox. Then Newcastle every 3 months for layers. Footbath at entrance!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333005', '33333333-3333-3333-3333-333333333302', 2,
'Maximizing Egg Production', 'Kuongeza Uzalishaji wa Mayai', 'text', 25,
$$## Maximizing Egg Production

### Production Cycle
- Week 18-20: First eggs
- Week 25-30: PEAK (90-95%)
- Week 30-50: Sustained (85-90%)
- Week 50-72: Decline (75-85%)

### Key Factors for High Production

**1. Lighting (CRITICAL)**
- 14-16 hours daily light
- Use timer for consistency
- Never reduce light during production

**2. Calcium**
- 3.5-4% in layer feed
- Offer oyster shell free-choice
- Prevents soft shells

**3. Temperature**
- 18-24°C optimal (Nakuru ideal!)
- Heat stress reduces production

**4. Stress-Free Environment**
- Consistent routine
- No disturbances
- Clean nest boxes

### Daily Tasks
- Collect eggs 3-4 times daily
- Check feed and water
- Observe bird behavior
- Record: eggs, deaths, feed used

Calculate: (Eggs ÷ Hens) × 100 = Production %
$$,
'EGG PRODUCTION: 14-16 hours light daily (use timer!). Collect eggs 3-4x daily. Peak at weeks 25-30. Target 85%+ production. Record everything!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333006', '33333333-3333-3333-3333-333333333302', 3,
'Broiler Production Success', 'Mafanikio ya Kuku wa Nyama', 'text', 25,
$$## Broiler Production Success

### Brooding (Week 1-3) - CRITICAL
| Age | Temperature |
|-----|-------------|
| Day 1-3 | 33-35°C |
| Week 1 | 31-33°C |
| Week 2 | 28-30°C |
| Week 3 | 25-28°C |
| Week 4+ | 22-25°C |

**Watch chick behavior:**
- Huddling = Too cold
- Panting, wings spread = Too hot
- Evenly spread = Just right

### Target Weights
- Week 4: 1.3-1.5 kg
- Week 5: 1.8-2.1 kg
- Week 6: 2.4-2.7 kg
- Week 7: 2.9-3.2 kg

### Success Factors
- Right temperature (use thermometer!)
- Unlimited feed access
- Clean, fresh water always
- Dry litter (no ammonia smell)
- Weekly weighing

**Target:** <5% mortality, Feed Conversion 1.6-1.8
$$,
'BROILERS: Start at 33-35°C, reduce 3°C weekly. Week 6 target 2.5kg. Keep litter dry, feed unlimited, water clean. Weigh weekly to track progress!');

-- Module 3: Marketing and Profitability
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('33333333-3333-3333-3333-333333333303', '33333333-3333-3333-3333-333333333333', 3,
'Marketing and Profitability', 'Masoko na Faida',
'Market your products effectively and manage finances for profitability.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333007', '33333333-3333-3333-3333-333333333303', 1,
'Marketing Your Poultry Products', 'Kuuza Bidhaa za Kuku', 'text', 25,
$$## Marketing Your Poultry Products

### Egg Markets in Nakuru
1. **Retail:** Shops, kiosks - KES 400-480/tray
2. **Hotels/Restaurants:** Regular orders - negotiate prices
3. **Institutions:** Schools, hospitals - tender/contracts
4. **Direct consumers:** Roadside, home delivery

### Broiler Markets
1. **Live sales:** Markets, individuals - KES 450-700/kg
2. **Hotels/butcheries:** Dressed birds - higher margin
3. **Events:** Weddings, holidays - plan ahead
4. **Contract farming:** Guaranteed market, lower price

### Marketing Tips
- Build regular customer base
- Deliver on time, every time
- Maintain quality consistency
- Use WhatsApp for orders
- Holiday planning (Christmas, Easter, Ramadan)
- Brand your trays/packaging

### Pricing Strategy
Know your costs:
- Feed cost per egg or per kg meat
- Other costs (chicks, vaccines, labor)
- Add 15-25% profit margin
- Compare with market prices
$$,
'MARKETING: Eggs to shops KES 400-480/tray. Broilers to hotels/butcheries for better prices. Build regular customers. Deliver quality on time!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('33333333-3333-3333-3333-333333333008', '33333333-3333-3333-3333-333333333303', 2,
'Poultry Farm Profitability', 'Faida ya Shamba la Kuku', 'text', 30,
$$## Poultry Farm Profitability Analysis

### Layer Enterprise (500 birds, 1 year)

**Costs:**
- Day-old chicks: 500 × KES 120 = KES 60,000
- Feed (rearing + production): ~KES 400,000
- Vaccines/medicine: ~KES 25,000
- Housing depreciation: ~KES 40,000
- Labor, utilities: ~KES 60,000
- **Total Cost:** ~KES 585,000

**Income:**
- Eggs: 450 hens × 280 eggs × KES 13 = ~KES 1,638,000
- Cull hens: 450 × KES 500 = KES 225,000
- **Total Income:** ~KES 1,863,000

**Net Profit:** ~KES 1,278,000/year (after recovering startup)

### Broiler Enterprise (500 birds per batch)

**Costs per batch:**
- Chicks: 500 × KES 100 = KES 50,000
- Feed: ~KES 175,000
- Vaccines/medicine: ~KES 10,000
- Labor, utilities: ~KES 15,000
- **Total:** ~KES 250,000

**Income:**
- 475 birds × 2.5kg × KES 500/kg = KES 593,750

**Net Profit:** ~KES 343,750 per batch
**Yearly (5 batches):** ~KES 1,700,000

### Keys to Profitability
1. Keep mortality below 5%
2. Achieve good feed conversion
3. Negotiate bulk feed prices
4. Secure reliable markets
5. Keep detailed records
$$,
'PROFIT: 500 layers can give KES 1.2M+ yearly profit. 500 broilers give KES 300,000+ per batch. Keys: low mortality, good feed conversion, secure market!');

-- Quiz for Poultry Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('33333333-3333-3333-3333-333333333901', '33333333-3333-3333-3333-333333333008', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('33333333-3333-3333-3333-333333333901', 1,
'How many hours of light do layers need daily for optimal production?',
'["8-10 hours", "10-12 hours", "14-16 hours", "20-24 hours"]',
2, 'Layers need 14-16 hours of light daily to maintain optimal egg production.'),

('33333333-3333-3333-3333-333333333901', 2,
'What is the ideal brooding temperature for day-old chicks?',
'["25-28°C", "28-30°C", "33-35°C", "38-40°C"]',
2, 'Day-old chicks need 33-35°C brooding temperature as they cannot regulate their own body temperature.'),

('33333333-3333-3333-3333-333333333901', 3,
'Which vaccine should be given on day 14 of a chicks life?',
'["Newcastle", "Gumboro", "Fowl Pox", "Marek"]',
1, 'Gumboro vaccine is given on day 14 to protect against Infectious Bursal Disease.'),

('33333333-3333-3333-3333-333333333901', 4,
'What is a good target feed conversion ratio (FCR) for broilers?',
'["0.5-0.8", "1.6-1.8", "2.5-3.0", "3.5-4.0"]',
1, 'A good FCR for modern broilers is 1.6-1.8 kg feed per kg weight gain.');

-- =====================================================
-- COURSE 4: VEGETABLE GREENHOUSE FARMING
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('44444444-4444-4444-4444-444444444444', 'vegetable-greenhouse-farming',
'Vegetable Greenhouse Farming', 'Kilimo cha Mboga kwenye Greenhouse',
'Master greenhouse vegetable production for consistent, high-quality harvests. Learn about greenhouse setup, tomato and capsicum production, irrigation, and pest management.',
'Jifunze uzalishaji wa mboga kwenye greenhouse kwa mavuno bora na ya kudumu. Jifunze kuhusu kuanzisha greenhouse, uzalishaji wa nyanya na pilipili hoho, umwagiliaji, na udhibiti wa wadudu.',
'intermediate', 'crop_production', 18, 18,
ARRAY['greenhouse', 'tomatoes', 'capsicum', 'vegetables', 'irrigation'],
ARRAY['tomatoes', 'capsicum', 'cucumber']);

-- Module 1: Greenhouse Setup
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('44444444-4444-4444-4444-444444444401', '44444444-4444-4444-4444-444444444444', 1,
'Greenhouse Setup and Management', 'Kuanzisha na Kusimamia Greenhouse',
'Learn to select, construct, and manage a greenhouse for vegetable production.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444001', '44444444-4444-4444-4444-444444444401', 1,
'Introduction to Greenhouse Farming', 'Utangulizi wa Kilimo cha Greenhouse', 'text', 25,
$$## Introduction to Greenhouse Farming

Greenhouse farming allows you to control the growing environment for higher yields and better quality produce. In Nakuru, greenhouses protect crops from unpredictable rainfall, extend growing seasons, and enable production of high-value crops year-round.

### Why Greenhouse Farming?

**Advantages:**
- **Weather protection:** No rain damage, controlled humidity
- **Higher yields:** 3-5x more than open field
- **Year-round production:** Not dependent on seasons
- **Quality produce:** Cleaner, uniform crops
- **Water efficiency:** 50-70% less water than field
- **Reduced pesticides:** Less pest/disease pressure

**Challenges:**
- High initial investment
- Requires technical knowledge
- Daily management essential
- Market access important

### Types of Greenhouses for Nakuru

**1. Wooden Frame Greenhouse (Budget Option)**
- Cost: KES 150,000-250,000 (8m × 15m)
- Lifespan: 3-5 years
- Suitable for beginners
- UV-treated polythene cover

**2. Metal Frame Greenhouse (Standard)**
- Cost: KES 400,000-600,000 (8m × 24m)
- Lifespan: 10-15 years
- More durable, better ventilation
- Common for commercial production

**3. Tunnel Greenhouse**
- Cost: KES 200,000-350,000
- Good for areas with high winds
- Lower profile

### Choosing a Location

Consider:
- **Sunlight:** Minimum 6 hours direct sun
- **Water access:** Close to reliable water source
- **Drainage:** Avoid waterlogged areas
- **Wind:** Some shelter from strong winds
- **Access:** Easy for inputs and harvests
- **Security:** Protection from theft

### Size Recommendations

For Nakuru smallholders:
- Starter: 8m × 15m (120 sq m) = ~KES 200,000
- Standard: 8m × 24m (192 sq m) = ~KES 350,000
- Commercial: 8m × 30m (240 sq m) = ~KES 500,000

One 8m × 24m greenhouse can produce:
- Tomatoes: 15,000-25,000 kg per year
- Capsicum: 10,000-15,000 kg per year
$$,
'GREENHOUSE: 3-5x more yield than open field! Protects from weather, saves water, year-round production. Cost: 8x24m greenhouse KES 350,000-600,000. Can produce 15,000+ kg tomatoes/year!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444002', '44444444-4444-4444-4444-444444444401', 2,
'Greenhouse Construction and Equipment', 'Ujenzi na Vifaa vya Greenhouse', 'text', 30,
$$## Greenhouse Construction and Equipment

### Essential Components

**1. Frame**
- Galvanized steel (recommended) or treated wood
- Height: 3-4 meters at center, 2-2.5m at sides
- Strong enough for covering and loads

**2. Covering**
- UV-stabilized polythene (200 microns)
- Lasts 3-4 years with UV treatment
- Clear or diffused (diffused better for Nakuru)

**3. Ventilation**
- Side vents (roll-up sides)
- Roof vents or openings
- Critical for temperature control

**4. Doors**
- Double door system (prevents pest entry)
- Screen on doors

**5. Insect Nets**
- 40-50 mesh for major pests
- On all openings

### Essential Equipment

**Irrigation System:**
- Drip irrigation (most efficient)
- Tank/reservoir (5,000-10,000 liters)
- Pump if not gravity-fed
- Filters
- Drip lines and emitters
- Cost: KES 50,000-100,000

**Growing System:**
- Beds or containers
- Growing media (soil, coco peat, or perlite mix)
- Support strings/stakes for plants
- Mulching material

**Climate Control:**
- Thermometer (minimum and maximum)
- Shade net (35-50%) for hot periods
- Evaporative cooling (optional for Nakuru)

### Greenhouse Layout

**Bed Arrangement:**
- Bed width: 0.9-1.0 m
- Path width: 0.5-0.6 m
- Bed length: Length of greenhouse

**For 8m × 24m greenhouse:**
- 6 beds of 0.9m width
- 5 paths of 0.5m
- Approximately 450 plants (tomatoes) or 650 plants (capsicum)

### Preparing for Planting

1. **Soil Preparation:**
   - Test soil pH (6.0-6.8 ideal)
   - Add well-rotted manure (10-15 kg per sq m)
   - Add DAP and lime if needed
   - Deep dig and level beds

2. **Irrigation Setup:**
   - Install main lines
   - Lay drip lines on beds
   - Test for leaks
   - Calculate water requirements

3. **Support System:**
   - Install overhead wires or poles
   - Have strings ready for training plants
$$,
'GREENHOUSE SETUP: Need frame, UV polythene cover, ventilation, drip irrigation. Budget KES 50,000-100,000 for irrigation. 8x24m fits ~450 tomato plants. Test soil pH first (6.0-6.8 ideal).');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444003', '44444444-4444-4444-4444-444444444401', 3,
'Climate Control in Greenhouses', 'Udhibiti wa Hali ya Hewa', 'text', 25,
$$## Climate Control in Greenhouses

Managing temperature, humidity, and ventilation is crucial for greenhouse success. Even in Nakuru''s favorable climate, greenhouses can get too hot or humid without proper management.

### Temperature Management

**Optimal Temperatures:**
- Tomatoes: 18-28°C (max 32°C)
- Capsicum: 18-30°C
- Night temperature: Not below 12°C

**Cooling Methods:**

1. **Ventilation**
   - Open side vents when temperature exceeds 25°C
   - Open roof vents for hot air escape
   - Morning: Open early (7-8 AM)
   - Evening: Close before temperature drops (5-6 PM)

2. **Shade Nets**
   - Apply 35-50% shade net during hot season
   - External shading is most effective
   - Remove during cloudy periods

3. **Evaporative Cooling**
   - Wet walls or pads
   - Misting systems
   - Increases humidity - watch for disease

### Humidity Control

**Target Humidity:** 60-80%

**High Humidity Problems:**
- Fungal diseases (Botrytis, mildew)
- Poor pollination
- Weak plant growth

**Reducing Humidity:**
- Increase ventilation
- Water in morning (not evening)
- Remove lower leaves for airflow
- Avoid wetting foliage

**Low Humidity Problems:**
- Blossom end rot
- Flower drop
- Spider mites

### Ventilation Schedule (Nakuru)

| Time | Action |
|------|--------|
| 7:00 AM | Open side vents 25% |
| 9:00 AM | Open to 50% if >25°C |
| 11:00 AM | Full open if >28°C |
| 4:00 PM | Start closing |
| 6:00 PM | Close vents |

Adjust based on actual conditions and season.

### Monitoring Tools

- **Minimum-Maximum Thermometer:** Record daily highs/lows
- **Hygrometer:** Measure humidity
- **Keep a logbook:** Track patterns

### Tips for Nakuru

- December-March can be very hot - shade net essential
- June-August cool nights - close vents early
- Rainy season - watch humidity closely
- Install thermometer at plant level, not roof level
$$,
'CLIMATE CONTROL: Tomatoes need 18-28°C. Open vents when >25°C, add shade net when hot. Close vents by 6PM. Target humidity 60-80%. Morning watering reduces humidity problems.');

-- Module 2: Tomato Production
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('44444444-4444-4444-4444-444444444402', '44444444-4444-4444-4444-444444444444', 2,
'Greenhouse Tomato Production', 'Uzalishaji wa Nyanya kwenye Greenhouse',
'Complete guide to growing tomatoes in a greenhouse environment.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444004', '44444444-4444-4444-4444-444444444402', 1,
'Tomato Varieties and Planting', 'Aina za Nyanya na Upandaji', 'text', 25,
$$## Tomato Varieties and Planting

### Recommended Greenhouse Varieties

**Indeterminate (Tall/Staking) Types - Best for Greenhouse:**

1. **Anna F1**
   - High yielding, disease resistant
   - Round, medium-sized fruits
   - Popular in Kenya

2. **Tylka F1**
   - Resistant to Tomato Yellow Leaf Curl Virus
   - Good for areas with whitefly pressure

3. **Kilele F1**
   - Large fruits, good shelf life
   - Heat tolerant

4. **Prostar F1**
   - Very high yielding
   - Good disease package

5. **Rambo F1**
   - Oval/plum type
   - Excellent firmness and shelf life

### Seedling Production

**Nursery Requirements:**
- Clean trays (seedling trays or improvised)
- Sterile growing media (coco peat, vermiculite mix)
- Protected area (shade net nursery)

**Seedling Procedure:**
1. Fill trays with moist media
2. Sow one seed per cell, 0.5 cm deep
3. Cover lightly, water gently
4. Keep humid until germination (4-7 days)
5. Reduce humidity after germination
6. Harden off before transplanting

**Transplanting:**
- Age: 3-4 weeks after sowing
- When seedlings have 4-5 true leaves
- Transplant in evening or cloudy day
- Water immediately after transplanting

### Planting Layout

**Spacing:**
- Between rows: 0.9-1.0 m
- Between plants: 0.45-0.5 m
- Plants per 8m × 24m greenhouse: ~400-450

**Planting Procedure:**
1. Prepare planting holes
2. Add basal fertilizer (DAP + manure)
3. Mix well with soil
4. Transplant seedling slightly deeper than nursery level
5. Water immediately
6. Mulch around plants

### First Two Weeks After Transplanting

- Water daily until established
- Monitor for transplant shock
- Replace any dead plants within one week
- Begin fertigation after 1-2 weeks
- Install support strings
$$,
'TOMATOES: Use indeterminate varieties (Anna F1, Kilele F1). Transplant at 3-4 weeks old. Space 45-50cm in row, 90-100cm between rows. Water daily first 2 weeks. 8x24m greenhouse fits 400-450 plants.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444005', '44444444-4444-4444-4444-444444444402', 2,
'Tomato Training and Pruning', 'Kusimamia na Kupogolea Nyanya', 'text', 25,
$$## Tomato Training and Pruning

Proper training and pruning are essential for greenhouse tomatoes. They improve air circulation, light penetration, and fruit quality while making management easier.

### Why Train and Prune?

- Maximizes light to fruits
- Improves air circulation (reduces disease)
- Easier harvesting and spraying
- Better fruit size and quality
- Longer productive period

### Support System

**String Training:**
1. Install horizontal wire 2.5-3m above beds
2. Tie string to wire, one per plant
3. Loosely wrap string around main stem
4. Lower plant as it grows (leaning and lowering system)

**Staking:**
- Use 2m stakes if wire system not available
- Tie plant to stake as it grows
- Less efficient than string system

### Pruning Techniques

**Single Stem Pruning (Recommended):**
- Remove ALL side shoots (suckers)
- Keep only the main stem growing
- Maximum fruit production per square meter

**Sucker Removal:**
- Suckers grow between main stem and leaf branch
- Remove when 5-10 cm long
- Pinch out with fingers or use clean blade
- Remove in morning when plants are turgid
- Check every 3-4 days

**Leaf Removal:**
- Remove lower leaves as plant grows
- Remove leaves below lowest fruit truss
- Maximum 2-3 leaves per week
- Improves air circulation
- Reduces disease pressure

### Weekly Training Tasks

| Week | Task |
|------|------|
| 2-3 | Install strings, begin training |
| 3-4 | Remove first suckers |
| 4+ | Weekly sucker removal |
| 6+ | Begin leaf removal |
| 8+ | Remove leaves below ripening fruit |
| 16-20 | Top plant (remove growing point) |

### Topping

- Stop the plant 6-8 weeks before end of crop
- Remove growing point above last flower cluster
- Allows remaining fruits to develop fully
- Usually at 8-10 trusses per plant

### Common Mistakes

- Letting suckers grow too large
- Removing too many leaves at once
- Not training consistently
- Damaging main stem while pruning

### Tips

- Prune in dry conditions
- Disinfect tools between plants (disease prevention)
- Train weekly for best results
- Keep the canopy open and airy
$$,
'TOMATO TRAINING: Remove ALL suckers (side shoots) weekly - keep single stem only. Remove leaves below ripening fruit. Tie to string support. Prune in dry conditions. Top plant at 8-10 trusses.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444006', '44444444-4444-4444-4444-444444444402', 3,
'Tomato Fertigation and Irrigation', 'Umwagiliaji na Mbolea ya Nyanya', 'text', 30,
$$## Tomato Fertigation and Irrigation

### Water Requirements

**Daily Water Needs:**
- Young plants (week 1-4): 0.5-1 L per plant
- Growing (week 4-8): 1-2 L per plant
- Fruiting (week 8+): 2-4 L per plant

**Factors Affecting Water Needs:**
- Temperature (more water in hot weather)
- Plant size
- Fruit load
- Humidity

### Drip Irrigation Management

**System Components:**
- Main tank (5,000-10,000 L)
- Filter system (disc or screen filter)
- Main and sub-main lines
- Drip lines with emitters
- Emitter flow: 2-4 L per hour

**Irrigation Schedule:**
- 2-3 irrigations per day during fruiting
- Morning irrigation most important
- Last irrigation 2-3 hours before sunset
- Reduce irrigation in cloudy weather

### Fertigation Program

**Phase 1: Establishment (Week 1-3)**
- Focus: Root development
- NPK ratio: Higher phosphorus
- Example: 19:19:19 at 2g per plant per week
- Calcium nitrate: 1g per plant per week

**Phase 2: Vegetative Growth (Week 3-6)**
- Focus: Leaf and stem development
- NPK ratio: Higher nitrogen
- Example: CAN + 17:17:17
- Increase weekly as plant grows

**Phase 3: Flowering and Fruiting (Week 6+)**
- Focus: Fruit development
- NPK ratio: Higher potassium
- Example: 15:5:30 or similar
- Calcium critical for blossom end rot prevention

### Sample Weekly Fertigation (Per Plant)

| Stage | CAN | MAP/DAP | Potassium | Calcium |
|-------|-----|---------|-----------|---------|
| Week 1-3 | 1g | 2g | 1g | 1g |
| Week 4-6 | 2g | 2g | 2g | 2g |
| Week 7-10 | 2g | 1g | 4g | 3g |
| Week 11+ | 2g | 1g | 5g | 3g |

### Common Nutritional Problems

**Blossom End Rot:**
- Black, sunken area at fruit bottom
- Cause: Calcium deficiency (often water stress related)
- Solution: Consistent watering, calcium foliar spray

**Yellow Leaves (Lower):**
- Nitrogen deficiency
- Increase CAN or nitrogen source

**Purple Leaves:**
- Phosphorus deficiency
- Increase MAP/DAP

### Tips

- Mix fertilizers in correct sequence (calcium last)
- Never mix calcium with phosphate in concentrate
- Flush system with clean water weekly
- Check EC and pH if possible (EC 2-3, pH 5.5-6.5)
- Observe plants for deficiency signs
$$,
'FERTIGATION: Young tomatoes need 1L water/day, fruiting needs 3-4L. Increase potassium during fruiting (15:5:30). Add calcium to prevent blossom end rot. Water 2-3 times daily during fruiting.');

-- Module 3: Capsicum Production
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('44444444-4444-4444-4444-444444444403', '44444444-4444-4444-4444-444444444444', 3,
'Greenhouse Capsicum Production', 'Uzalishaji wa Pilipili Hoho kwenye Greenhouse',
'Growing sweet peppers (capsicum) for premium markets.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444007', '44444444-4444-4444-4444-444444444403', 1,
'Capsicum Varieties and Production', 'Aina na Uzalishaji wa Pilipili Hoho', 'text', 30,
$$## Capsicum Varieties and Production

Capsicum (sweet pepper) is a high-value greenhouse crop with excellent market potential. It requires more skill than tomatoes but offers higher returns per square meter.

### Recommended Varieties

**Block/Bell Type:**
- **Admiral F1:** Red, thick-walled, high yielding
- **Yolo Wonder:** Large fruits, open-pollinated
- **California Wonder:** Traditional variety, reliable

**Long/Horn Type:**
- **Serenade F1:** Long red type, export quality
- **Inspiration F1:** Yellow, excellent quality

**Color Options:**
- Green (harvested immature - faster)
- Red (most common, full maturity)
- Yellow (specialty market)
- Orange (premium price)

### Production Timeline

| Stage | Duration |
|-------|----------|
| Nursery | 6-8 weeks |
| Transplanting to first flower | 3-4 weeks |
| Flower to first harvest | 8-10 weeks |
| Harvest period | 4-6 months |
| **Total cycle** | **8-12 months** |

### Planting and Spacing

**Spacing:**
- Between rows: 0.9-1.0 m
- Between plants: 0.35-0.4 m
- Plants per 8m × 24m greenhouse: 600-700

**Planting:**
- Transplant when 6-8 weeks old
- 5-6 true leaves
- Handle carefully (capsicum sensitive to transplant shock)
- Plant at same depth as nursery

### Training and Pruning

**Training System:**
- Support with strings like tomatoes
- Train to 2-4 main stems (not single stem)
- V-system or umbrella system

**Pruning:**
- Remove flowers/fruit below first fork
- Remove suckers below first fork
- Thin excess fruits if needed (improves size)

### Fruit Development

- First fruit set: 3-4 weeks after transplanting
- Green to red color change: 3-4 weeks
- Harvest green or wait for full color
- Red fruits take longer but higher price

### Yield Expectations

- Per plant: 3-5 kg over season
- Per 8m × 24m greenhouse: 2,000-3,500 kg
- Higher yield if harvesting green
- Premium markets prefer colored fruits
$$,
'CAPSICUM: 6-8 weeks nursery, 8-10 weeks to first harvest. Space 35-40cm in row. Train to 2-4 stems. Yield 3-5 kg per plant. Colored fruits get premium prices. More skill needed than tomatoes.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444008', '44444444-4444-4444-4444-444444444403', 2,
'Capsicum Nutrition and Harvesting', 'Lishe na Uvunaji wa Pilipili Hoho', 'text', 25,
$$## Capsicum Nutrition and Harvesting

### Nutritional Requirements

Capsicum has specific nutrient needs for optimal production:

**Key Nutrients:**
- **Nitrogen:** Leaf growth, less needed than tomatoes
- **Phosphorus:** Root development, fruit set
- **Potassium:** Fruit quality, color development
- **Calcium:** Critical for preventing blossom end rot
- **Magnesium:** Important for green color

### Fertigation Schedule

| Phase | Focus | Key Fertilizers |
|-------|-------|-----------------|
| Establishment | Roots | MAP, Calcium nitrate |
| Vegetative | Growth | Balanced NPK |
| Flowering | Fruit set | Increase K, continue Ca |
| Fruiting | Quality | High K, maintain Ca |

**Weekly Application (per plant):**
- NPK (17:17:17): 2-4g
- Calcium Nitrate: 2-3g
- Potassium Sulphate: 2-4g (during fruiting)

### Common Problems

**Blossom End Rot:**
- Same as tomatoes
- Consistent watering + calcium

**Sunscald:**
- White/tan patches on fruit
- Maintain good leaf cover

**Flower Drop:**
- Too hot (>35°C) or too cold (<12°C)
- Water stress
- Nitrogen excess

**Cracking:**
- Irregular watering
- Heavy rain after dry period

### Harvesting

**When to Harvest:**
- Green: 60-70 days after transplanting
- Colored: 90-100 days after transplanting

**Harvest Indicators:**
- Green: Full size, firm, glossy
- Colored: 80-100% color change

**Harvest Technique:**
- Use sharp knife or pruners
- Cut stem 2-3 cm from fruit
- Handle carefully (bruise easily)
- Harvest 2-3 times per week

### Post-Harvest Handling

- Grade by size and color
- Remove damaged fruits
- Store at 7-10°C if possible
- Shelf life: 2-3 weeks properly stored
- Package carefully for transport

### Marketing

**Nakuru Markets:**
- Supermarkets: Require grading, good price
- Hotels/restaurants: Regular orders
- Open markets: Lower price but quick sales
- Nairobi: Export quality fetches premium

**Price Guide:**
- Green capsicum: KES 80-150/kg
- Colored capsicum: KES 150-300/kg
$$,
'CAPSICUM HARVEST: Green at 60-70 days, colored at 90-100 days. Cut with 2-3cm stem. Handle carefully! Grade by size and color. Green KES 80-150/kg, colored KES 150-300/kg.');

-- Module 4: Pest and Disease Management
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('44444444-4444-4444-4444-444444444404', '44444444-4444-4444-4444-444444444444', 4,
'Greenhouse Pest and Disease Management', 'Udhibiti wa Wadudu na Magonjwa',
'Protect your greenhouse crops with integrated pest management.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444009', '44444444-4444-4444-4444-444444444403', 1,
'Common Greenhouse Pests', 'Wadudu wa Kawaida kwenye Greenhouse', 'text', 25,
$$## Common Greenhouse Pests

### Major Pests

**1. Whiteflies**
- Small white flying insects
- Found under leaves
- Transmit viruses (TYLCV)
- Leave sticky honeydew

*Control:*
- Yellow sticky traps
- Insect nets on vents
- Biological control (Encarsia)
- Insecticides: Imidacloprid, spiromesifen

**2. Spider Mites (Red Spider Mite)**
- Tiny red/brown mites
- Cause stippling/bronzing of leaves
- Webbing on severe infestation
- Worse in hot, dry conditions

*Control:*
- Maintain humidity >60%
- Biological: Phytoseiulus
- Acaricides: Abamectin, bifenazate

**3. Thrips**
- Tiny slender insects
- Silvery damage on leaves
- Distorted flowers
- Transmit viruses

*Control:*
- Blue sticky traps
- Remove weeds
- Spinosad, abamectin

**4. Aphids**
- Small soft-bodied insects
- Green, yellow, or black
- Cluster on growing tips
- Transmit viruses

*Control:*
- Biological: Ladybirds, parasitic wasps
- Insecticidal soap
- Pyrethroids, imidacloprid

**5. Leaf Miners**
- White winding trails in leaves
- Larvae mine between leaf surfaces

*Control:*
- Remove affected leaves
- Yellow sticky traps
- Cyromazine, abamectin

### Integrated Pest Management

**Prevention:**
- Insect nets on all openings
- Sticky traps for monitoring
- Remove weeds inside and outside
- Quarantine new plants
- Crop rotation between cycles

**Monitoring:**
- Scout twice weekly
- Check under leaves
- Record pest levels
- Use sticky traps to monitor

**Control Threshold:**
- Act before populations explode
- Biological control works best at low levels
- Rotate pesticide classes
$$,
'GREENHOUSE PESTS: Watch for whiteflies (yellow traps), spider mites (keep humidity >60%), thrips (blue traps). Use insect nets on vents! Scout twice weekly. Rotate pesticides to prevent resistance.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444010', '44444444-4444-4444-4444-444444444404', 2,
'Greenhouse Diseases and Control', 'Magonjwa na Udhibiti', 'text', 25,
$$## Greenhouse Diseases and Control

### Fungal Diseases

**1. Powdery Mildew**
- White powdery spots on leaves
- Thrives in dry conditions with cool nights
- Common in Nakuru

*Control:*
- Improve ventilation
- Sulfur sprays
- Fungicides: Azoxystrobin, myclobutanil

**2. Botrytis (Grey Mold)**
- Grey fuzzy mold on stems, fruits
- High humidity problem
- Enters through wounds

*Control:*
- Reduce humidity (<80%)
- Remove affected parts
- Improve ventilation
- Fungicides: Iprodione, fludioxonil

**3. Early and Late Blight**
- Brown spots with rings (early)
- Water-soaked lesions (late)
- Can devastate crop quickly

*Control:*
- Prevent leaf wetness
- Resistant varieties
- Fungicides: Mancozeb, chlorothalonil, metalaxyl

**4. Fusarium Wilt**
- Yellowing, wilting of one side
- Brown discoloration in stem
- Soil-borne disease

*Control:*
- Resistant varieties
- Soil solarization
- Remove affected plants
- Clean tools

### Bacterial Diseases

**Bacterial Wilt**
- Rapid wilting
- Brown vascular tissue
- Ooze from cut stem in water

*Control:*
- No cure - remove plants
- Resistant rootstocks
- Soil solarization

**Bacterial Spot**
- Dark spots on leaves and fruits
- Water-soaked lesions

*Control:*
- Copper sprays (preventive)
- Avoid overhead watering
- Resistant varieties

### Viral Diseases

**Tomato Yellow Leaf Curl Virus (TYLCV)**
- Curled, yellow leaves
- Stunted plants
- Transmitted by whiteflies

*Control:*
- Resistant varieties (Tylka F1)
- Control whiteflies
- Remove infected plants
- Insect nets

### Prevention Strategies

1. Start with clean/treated seed
2. Use sterile growing media
3. Control insect vectors
4. Maintain proper humidity and ventilation
5. Remove plant debris
6. Rotate crops between cycles
7. Disinfect tools and equipment
$$,
'DISEASES: Powdery mildew (sulfur spray), Botrytis (reduce humidity), Blight (mancozeb). TYLCV virus from whiteflies - use resistant varieties! Prevention: clean seed, good ventilation, remove debris.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('44444444-4444-4444-4444-444444444011', '44444444-4444-4444-4444-444444444404', 3,
'Greenhouse Profitability Analysis', 'Uchambuzi wa Faida ya Greenhouse', 'text', 25,
$$## Greenhouse Profitability Analysis

### Investment Costs (8m × 24m Greenhouse)

| Item | Cost (KES) |
|------|------------|
| Greenhouse structure | 350,000-500,000 |
| Drip irrigation system | 60,000-100,000 |
| Water tank (10,000L) | 50,000-80,000 |
| Growing media/soil | 20,000-30,000 |
| **Total Investment** | **480,000-710,000** |

### Annual Operating Costs (Tomatoes)

| Item | Cost (KES) |
|------|------------|
| Seedlings (450 plants × 3 cycles) | 40,000-60,000 |
| Fertilizers | 50,000-80,000 |
| Pesticides | 30,000-50,000 |
| Labor | 80,000-120,000 |
| Water and power | 20,000-30,000 |
| Miscellaneous | 20,000-30,000 |
| **Total Annual Costs** | **240,000-370,000** |

### Expected Revenue (Tomatoes)

**Per Cycle (4-5 months):**
- Plants: 400-450
- Yield per plant: 8-15 kg
- Total yield: 3,200-6,750 kg
- Price: KES 40-80/kg
- Revenue: KES 128,000-540,000

**Annual (2-3 cycles):**
- Total yield: 8,000-15,000 kg
- Revenue: KES 400,000-1,000,000

### Profitability Summary

**Conservative Scenario:**
- Annual revenue: KES 500,000
- Annual costs: KES 300,000
- Net profit: KES 200,000
- ROI: 30-40% (excluding initial investment)

**Optimistic Scenario:**
- Annual revenue: KES 900,000
- Annual costs: KES 350,000
- Net profit: KES 550,000
- ROI: 80-100%

### Keys to Profitability

1. **Yield maximization:** Follow best practices
2. **Quality premium:** Produce Grade A fruits
3. **Market timing:** Sell when prices are high
4. **Cost control:** Efficient use of inputs
5. **Multiple cycles:** 2-3 crops per year
6. **Market contracts:** Secure buyers beforehand

### Payback Period

- Conservative: 2-3 years
- Optimistic: 1-1.5 years
- Depends on management and market access
$$,
'GREENHOUSE PROFIT: 8x24m costs KES 500,000-700,000 to set up. Annual tomato yield 8,000-15,000kg. Revenue KES 400,000-1,000,000/year. Net profit KES 200,000-550,000. Payback 1.5-3 years.');

-- Quiz for Greenhouse Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('44444444-4444-4444-4444-444444444901', '44444444-4444-4444-4444-444444444011', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('44444444-4444-4444-4444-444444444901', 1,
'What is the optimal temperature range for greenhouse tomatoes?',
'["10-15°C", "18-28°C", "30-35°C", "35-40°C"]',
1, 'Greenhouse tomatoes grow best at 18-28°C. Above 32°C causes flower drop and poor fruit set.'),

('44444444-4444-4444-4444-444444444901', 2,
'How should indeterminate tomatoes be trained in a greenhouse?',
'["Allow all suckers to grow", "Single stem - remove all suckers", "No training needed", "Top the plant at 3 weeks"]',
1, 'Indeterminate tomatoes should be trained to a single stem by removing all suckers for maximum yield per square meter.'),

('44444444-4444-4444-4444-444444444901', 3,
'What color sticky traps are used for monitoring whiteflies?',
'["Blue", "Green", "Yellow", "Red"]',
2, 'Yellow sticky traps attract and catch whiteflies, helping monitor their population levels.'),

('44444444-4444-4444-4444-444444444901', 4,
'How many tomato plants can fit in an 8m × 24m greenhouse?',
'["100-150 plants", "200-250 plants", "400-450 plants", "800-900 plants"]',
2, 'An 8m × 24m greenhouse can accommodate 400-450 tomato plants with proper spacing.');

-- =====================================================
-- COURSE 5: CLIMATE-SMART AGRICULTURE
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('55555555-5555-5555-5555-555555555555', 'climate-smart-agriculture',
'Climate-Smart Agriculture', 'Kilimo Kinachostahimili Hali ya Hewa',
'Adapt your farming to climate change with water harvesting, drought-tolerant crops, and conservation agriculture techniques suitable for Nakuru conditions.',
'Badilisha kilimo chako kustahimili mabadiliko ya hali ya hewa kwa uvunaji wa maji, mazao yanayostahimili ukame, na mbinu za kilimo hifadhi zinazofaa kwa hali ya Nakuru.',
'intermediate', 'climate_smart', 12, 12,
ARRAY['climate change', 'water harvesting', 'drought', 'conservation'],
ARRAY['sorghum', 'millet', 'cowpeas', 'drought-tolerant maize']);

-- Module 1: Understanding Climate Change
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('55555555-5555-5555-5555-555555555501', '55555555-5555-5555-5555-555555555555', 1,
'Understanding Climate Change for Farmers', 'Kuelewa Mabadiliko ya Hali ya Hewa',
'Learn how climate change affects farming in Nakuru and how to prepare.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555001', '55555555-5555-5555-5555-555555555501', 1,
'Climate Change and Nakuru Farming', 'Mabadiliko ya Hali ya Hewa na Kilimo Nakuru', 'text', 25,
$$## Climate Change and Nakuru Farming

Climate change is no longer a future threat - it is happening now and affecting farmers across Nakuru County. Understanding these changes helps you adapt your farming practices for continued success.

### What is Changing in Nakuru?

**Rainfall Patterns:**
- Rains starting later than traditional times
- More intense but shorter rainfall events
- Longer dry spells between rains
- Less predictable seasons

**Temperature:**
- Gradual warming trend
- More hot days during dry season
- Some areas seeing frost changes

**Extreme Events:**
- More frequent droughts
- Occasional flooding from intense rains
- Hailstorms in some highland areas

### How This Affects Your Farm

**Crop Production:**
- Traditional planting dates less reliable
- Water stress more common
- Pest and disease patterns changing
- Some crops becoming less suitable

**Livestock:**
- Water scarcity for animals
- Pasture shortages during drought
- Heat stress affecting production
- Disease pattern changes

### Climate-Smart Approach

Climate-smart agriculture (CSA) has three goals:
1. **Increase productivity** despite climate challenges
2. **Build resilience** to weather variability
3. **Reduce emissions** where possible

### What You Can Do

**Immediate Actions:**
- Save more water during rains
- Diversify crops and income sources
- Improve soil health
- Use weather information

**Long-term Strategies:**
- Build water storage
- Plant drought-tolerant varieties
- Establish fodder reserves
- Invest in efficient irrigation
$$,
'CLIMATE CHANGE in Nakuru: Rains more unpredictable, more droughts. Adapt by: saving water, using drought-tolerant crops, improving soil. Climate-smart farming = productivity + resilience!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555002', '55555555-5555-5555-5555-555555555501', 2,
'Weather Information for Farming', 'Taarifa za Hali ya Hewa kwa Kilimo', 'text', 20,
$$## Weather Information for Farming

Using weather information helps you make better farming decisions - when to plant, spray, harvest, or irrigate. In an era of unpredictable weather, this information is increasingly valuable.

### Sources of Weather Information

**1. Kenya Meteorological Department**
- Seasonal forecasts (before planting season)
- Weekly advisories
- Available through radio, TV, online
- County agricultural offices

**2. Mobile Phone Services**
- USSD codes for weather
- SMS-based weather alerts
- Mobile apps (M-Shamba, iShamba)

**3. Traditional Indicators**
- Bird behavior
- Flowering patterns of local trees
- Ant behavior
- Can complement scientific forecasts

### Understanding Seasonal Forecasts

Forecasts describe probability, not certainty:
- "Above normal rainfall" = More likely to have good rains
- "Below normal" = Higher chance of drought
- Use with local knowledge

### Using Weather for Decisions

**Planting:**
- Wait for forecast and soil moisture
- Confirm rains are established (3+ consecutive days)
- Choose varieties based on forecast

**Spraying:**
- Avoid if rain expected within 6 hours
- Best in calm, dry conditions
- Morning applications when possible

**Harvesting:**
- Monitor forecast for dry period
- Accelerate if rains approaching
- Plan drying and storage

### Tips for Nakuru

- Subscribe to KMD alerts
- Listen to local radio weather
- Join farmer WhatsApp groups (share observations)
- Keep rainfall records on your farm
- Note when seasons start/end each year
$$,
'WEATHER INFO: Use Kenya Meteorological forecasts. Mobile apps: M-Shamba, iShamba. Traditional indicators helpful too. Check forecast before planting, spraying, harvesting. Keep farm rainfall records!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555003', '55555555-5555-5555-5555-555555555501', 3,
'Drought-Tolerant Crops', 'Mazao Yanayostahimili Ukame', 'text', 25,
$$## Drought-Tolerant Crops for Nakuru

When rains are unreliable, growing drought-tolerant crops reduces risk of total crop failure. These crops can survive dry spells better and still produce reasonable yields.

### Drought-Tolerant Maize Varieties

**Recommended for Nakuru:**
- **WH403** - Early maturing, good drought tolerance
- **KH500-22A** - Medium maturity, adaptable
- **DK777** - Short duration, escapes late-season drought
- **DTMA varieties** - Specifically bred for drought tolerance

### Alternative Grains

**1. Sorghum**
- Excellent drought tolerance
- Shorter season than maize
- Can be used like maize for food
- Good market for brewing

**2. Millet (Finger Millet)**
- Very hardy
- Nutritious grain
- Traditional crop reviving
- Stores well

**3. Cowpeas**
- Dual purpose (grain + leaves)
- Fixes nitrogen in soil
- Matures quickly
- Drought tolerant

### Root Crops

**Cassava:**
- Very drought tolerant
- Can stay in ground until needed
- Growing demand in Kenya
- Intercrop with other crops

**Sweet Potato:**
- Quick maturing (3-4 months)
- Vines provide livestock feed
- Orange-fleshed types very nutritious

### Diversification Strategy

Do not put all eggs in one basket:
- Plant 60-70% main crop (maize)
- Plant 20-30% drought-tolerant alternatives
- Include legumes for nutrition and soil

### Example Farm Plan (1 Acre)

| Crop | Area | Reason |
|------|------|--------|
| Maize (drought-tolerant) | 0.5 acre | Main staple |
| Sorghum | 0.25 acre | Backup grain |
| Cowpeas | 0.15 acre | Protein + nitrogen |
| Sweet potato | 0.1 acre | Food security |

### Tips for Success

- Source certified seed of improved varieties
- Practice early planting when rains come
- Use water-harvesting techniques
- Apply manure to improve soil water retention
- Consider intercropping for risk spreading
$$,
'DROUGHT-TOLERANT CROPS: Maize varieties WH403, DK777. Also grow sorghum (excellent drought tolerance), cowpeas (dual purpose), sweet potato (quick maturity). Diversify - do not rely on one crop!');

-- Module 2: Water Harvesting
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('55555555-5555-5555-5555-555555555502', '55555555-5555-5555-5555-555555555555', 2,
'Water Harvesting and Conservation', 'Uvunaji na Uhifadhi wa Maji',
'Capture and store rainwater for use during dry periods.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555004', '55555555-5555-5555-5555-555555555502', 1,
'Rainwater Harvesting Systems', 'Mifumo ya Kuvuna Maji ya Mvua', 'text', 30,
$$## Rainwater Harvesting Systems

Every drop of rain that falls on your farm is valuable. Rainwater harvesting captures and stores this water for use when needed - for irrigation, livestock, or domestic use.

### Types of Rainwater Harvesting

**1. Rooftop Harvesting**
Collecting water from building roofs.

*Components:*
- Gutters along roof edge
- Downpipes to direct water
- First flush diverter (removes initial dirty water)
- Storage tank

*Potential:*
- 1mm rain on 100 sq m roof = 100 liters
- Typical roof can collect 40,000-80,000 liters per year

*Cost:*
- Gutters and pipes: KES 15,000-25,000
- Tank (10,000L): KES 50,000-80,000

**2. Surface Runoff Harvesting**

*Road runoff:*
- Channel water from roads to farm
- Use cutoff drains to direct flow
- Store in ponds or tanks

*Farm runoff:*
- Create contour bunds to slow water
- Divert to storage or field

**3. In-Field Water Harvesting**

*Zai pits:*
- Dug pits that capture water
- Plant in pits
- Collect runoff from surrounding area

*Half-moons:*
- Semi-circular bunds facing upslope
- Concentrate water to planted area
- Good for tree planting

### Water Storage Options

**1. Tanks**
- Plastic tanks: 5,000-50,000 liters
- Cost: KES 30,000-200,000
- Long-lasting, clean storage

**2. Ponds/Dams**
- Earth dams for large storage
- Line with plastic or clay
- Evaporation loss a challenge

**3. Underground Tanks**
- Built with masonry or concrete
- Reduce evaporation
- Higher construction cost

### First Flush System

First rains wash dirt, bird droppings off roof. Divert first 10-20 liters away from tank:
- Simple manual valve
- Automatic floating ball diverter
- Improves water quality

### Calculating Storage Needs

**For irrigation:**
- 1 acre vegetables needs ~40,000 liters per month
- Store enough for 2-3 dry months minimum

**For livestock:**
- Dairy cow: 100 liters/day
- 3 cows for 60 dry days = 18,000 liters

**For domestic:**
- Family of 5: ~100 liters/day
- 60 dry days = 6,000 liters
$$,
'RAINWATER HARVESTING: Roof (100 sqm) can collect 100L per 1mm rain = 40,000-80,000L yearly! Install gutters + tank. Cost: Gutters KES 15,000, 10,000L tank KES 50,000-80,000. Use first-flush to keep water clean.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555005', '55555555-5555-5555-5555-555555555502', 2,
'Soil and Water Conservation', 'Uhifadhi wa Udongo na Maji', 'text', 25,
$$## Soil and Water Conservation

Keeping water and soil on your farm prevents erosion and increases water available to crops. These techniques are especially important on sloped land common in Nakuru.

### Why Soil Conservation?

**Erosion losses:**
- Fertile topsoil washes away
- Gullies form and expand
- Soil ends up in rivers
- Land becomes unproductive

**Benefits of conservation:**
- Water infiltrates instead of running off
- Soil stays on farm
- Crop yields improve
- Land value maintained

### Conservation Structures

**1. Terraces**
Step-like structures on slopes.

*Types:*
- Fanya juu (throw uphill) - soil placed upslope
- Fanya chini (throw downhill) - soil placed downslope
- Bench terraces - flat platforms

*Spacing:* Depends on slope (steeper = closer)

**2. Grass Strips**
Permanent grass barriers along contour.
- Use Napier grass or vetiver
- 1-2 meter wide strips
- Every 10-15 meters on moderate slopes
- Reduces runoff, traps sediment

**3. Contour Farming**
Planting along contours, not up-down.
- Simple to implement
- Reduces runoff by 50%
- Use A-frame to mark contours

**4. Check Dams**
Small barriers in waterways/gullies.
- Slows water flow
- Traps sediment
- Use stones, logs, sandbags
- Prevents gully expansion

### Making an A-Frame (Contour Tool)

Simple tool to mark contours:
1. Three poles: 2 long (2m), 1 short (1m)
2. Tie in A shape
3. Hang stone from top on string
4. Calibrate on level ground
5. Walk across slope, marking level points

### Cover Crops and Mulching

**Cover crops:**
- Plant between seasons
- Protect soil from rain
- Add organic matter
- Examples: lablab, mucuna, cowpeas

**Mulching:**
- Cover soil with plant material
- Reduces evaporation
- Prevents splash erosion
- Improves soil biology
$$,
'SOIL CONSERVATION: Use terraces, grass strips (Napier every 10-15m), contour farming. Make A-frame to mark contours. Mulch to reduce evaporation. These keep water and soil on your farm!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555006', '55555555-5555-5555-5555-555555555502', 3,
'Efficient Irrigation Methods', 'Njia Bora za Umwagiliaji', 'text', 25,
$$## Efficient Irrigation Methods

When water is scarce, using it efficiently is crucial. Different irrigation methods have very different efficiencies.

### Irrigation Efficiency Comparison

| Method | Efficiency | Water Use |
|--------|-----------|-----------|
| Flood irrigation | 40-50% | Very high |
| Furrow irrigation | 50-60% | High |
| Sprinkler | 70-80% | Medium |
| Drip irrigation | 90-95% | Low |

### Drip Irrigation

Most water-efficient method.

**How it works:**
- Water delivered directly to plant roots
- Through emitters in plastic tubes
- Low pressure, slow release
- Minimal evaporation loss

**Components:**
- Water source/tank (elevated)
- Filter system
- Main and sub-main lines
- Drip lines with emitters

**Costs:**
- Basic system (0.25 acre): KES 25,000-40,000
- Full system (1 acre): KES 80,000-150,000

**Best for:**
- Vegetables
- Fruits/trees
- Greenhouse crops
- High-value crops

### Low-Cost Drip Options

**Bucket drip kit:**
- 20-liter bucket with drip lines
- Waters 20-30 plants
- Cost: KES 2,000-3,000
- Good for kitchen gardens

**Drum kit:**
- 200-liter drum with lines
- Larger area coverage
- Cost: KES 8,000-15,000

### Improving Furrow Irrigation

If you use furrows:
- Make shorter furrows (less loss at end)
- Use alternate furrow irrigation
- Irrigate in evening (less evaporation)
- Level land for even water spread

### Scheduling Irrigation

**When to irrigate:**
- Check soil moisture (feel test)
- Early morning best (less evaporation)
- Adjust for weather (less if rain expected)

**How much:**
- Based on crop needs
- Check soil is wet to root zone
- Avoid over-irrigation (wastes water, causes problems)

### Tips for Nakuru Farmers

- Invest in drip for vegetables
- Use mulch with any irrigation (50% less evaporation)
- Group high-water crops together
- Irrigate less frequently but more deeply
- Consider deficit irrigation for some crops
$$,
'EFFICIENT IRRIGATION: Drip is 90-95% efficient vs flood at 40-50%. Bucket drip kit KES 2,000-3,000 for 20-30 plants. Irrigate in morning, use mulch. Check soil before watering - feel test!');

-- Module 3: Conservation Agriculture
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('55555555-5555-5555-5555-555555555503', '55555555-5555-5555-5555-555555555555', 3,
'Conservation Agriculture Practices', 'Mazoea ya Kilimo Hifadhi',
'Build soil health and resilience through conservation agriculture.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555007', '55555555-5555-5555-5555-555555555503', 1,
'Principles of Conservation Agriculture', 'Kanuni za Kilimo Hifadhi', 'text', 25,
$$## Principles of Conservation Agriculture

Conservation Agriculture (CA) is a farming approach that protects and improves soil while maintaining productivity. It is based on three core principles.

### The Three Principles

**1. Minimum Soil Disturbance**
- Reduce or eliminate tillage
- Use direct planting into untilled soil
- Disturb only where seeds are placed

*Benefits:*
- Protects soil structure
- Reduces erosion
- Saves labor and fuel
- Preserves soil organisms

**2. Permanent Soil Cover**
- Keep soil covered with crop residues or cover crops
- Never leave soil bare
- At least 30% coverage recommended

*Benefits:*
- Reduces evaporation
- Controls weeds
- Prevents erosion
- Moderates soil temperature

**3. Crop Rotation/Diversification**
- Rotate different crop types
- Include legumes in rotation
- Avoid mono-cropping

*Benefits:*
- Breaks pest/disease cycles
- Improves soil fertility (legumes)
- Reduces risk

### Transition to Conservation Agriculture

**Year 1-2:**
- Reduce tillage intensity
- Keep crop residues in field
- Include legume in rotation
- Learn weed management

**Year 3+:**
- Full no-till where possible
- Soil improvements become visible
- Reduced input costs
- Better drought tolerance

### Challenges and Solutions

**Weed management:**
- Initially may be harder
- Use herbicides strategically
- Maintain good soil cover
- Hand weed if needed

**Residue management:**
- Keep residues on field
- May need to chop for planting
- Protect from burning and grazing

**Mindset change:**
- Feels wrong not to plough
- Results take 2-3 years
- Start on part of farm
$$,
'CONSERVATION AGRICULTURE: 3 principles - (1) Minimum tillage, (2) Keep soil covered, (3) Rotate crops. Benefits: less erosion, better water retention, lower costs. Takes 2-3 years to see full results.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555008', '55555555-5555-5555-5555-555555555503', 2,
'Building Soil Health', 'Kujenga Afya ya Udongo', 'text', 25,
$$## Building Soil Health

Healthy soil is the foundation of climate-resilient farming. Good soil holds more water, provides nutrients, and supports better crop growth even in difficult conditions.

### What is Healthy Soil?

**Indicators of healthy soil:**
- Dark color (organic matter)
- Crumbly structure (good aggregation)
- Earthy smell
- Earthworms and soil life present
- Water infiltrates quickly
- Roots penetrate easily

### Organic Matter - Key to Soil Health

Organic matter improves:
- Water holding capacity
- Nutrient availability
- Soil structure
- Biological activity

**How to increase organic matter:**

1. **Add compost**
   - Make from crop residues, manure, kitchen waste
   - Apply 2-5 tons per acre yearly
   - Improves soil over time

2. **Apply manure**
   - Well-rotted manure is best
   - 5-10 tons per acre
   - Combines with compost

3. **Keep residues**
   - Do not burn crop stalks
   - Leave on soil surface or incorporate
   - Gradually decompose into organic matter

4. **Grow cover crops**
   - Between main crops
   - Legumes add nitrogen
   - Roots improve soil structure

### Composting Basics

**Materials needed:**
- Brown (carbon): Dry stalks, leaves, straw
- Green (nitrogen): Fresh plants, manure
- Ratio: 3 parts brown to 1 part green

**Process:**
1. Layer materials in pile (1.5m × 1.5m × 1.5m)
2. Keep moist (squeeze test)
3. Turn every 2-3 weeks
4. Ready in 2-3 months

### Soil Testing

Test your soil to understand its needs:
- pH (acidity)
- Nutrient levels (N, P, K)
- Organic matter content

**Where to test:**
- KALRO Njoro
- County agricultural office
- Private laboratories

**Cost:** KES 1,000-3,000 per sample

### Tips for Nakuru

- Start composting now
- Save all organic materials
- Do not burn residues
- Test soil before major investment
- Add lime if pH is too low
- Combine organic and inorganic fertilizers
$$,
'SOIL HEALTH: Add compost (2-5 tons/acre), keep crop residues, grow cover crops. Healthy soil = dark color, earthworms, crumbly structure. Test soil at KALRO (KES 1,000-3,000). Do not burn residues!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('55555555-5555-5555-5555-555555555009', '55555555-5555-5555-5555-555555555503', 3,
'Agroforestry for Climate Resilience', 'Kilimo Mseto kwa Kustahimili Hali ya Hewa', 'text', 25,
$$## Agroforestry for Climate Resilience

Agroforestry - integrating trees with crops and livestock - provides multiple benefits for climate adaptation. Trees provide shade, improve soil, offer products, and store carbon.

### Types of Agroforestry

**1. Boundary Planting**
Trees planted along farm boundaries.
- Wind protection
- Fodder, timber, fruit
- Property marking
- Species: Grevillea, Cypress, fruit trees

**2. Alley Cropping**
Rows of trees with crops between.
- Fodder trees provide mulch
- Nitrogen fixation (legume trees)
- Microclimate modification
- Species: Leucaena, Calliandra, Sesbania

**3. Scattered Trees**
Trees spread through crop field.
- Partial shade for crops
- Deep nutrient retrieval
- Diverse products
- Traditional parkland system

**4. Woodlots**
Block of trees for timber/fuel.
- Fuel security
- Timber for construction
- Income from sales
- Carbon storage

### Recommended Trees for Nakuru

**Fodder Trees:**
- Calliandra - High protein fodder
- Leucaena - Multi-purpose, fast growing
- Sesbania - Very fast, good for coppicing

**Fruit Trees:**
- Avocado - Good income, shade
- Macadamia - High value
- Tree tomato - Quick returns

**Timber/Fuel:**
- Grevillea - Fast growing, good timber
- Eucalyptus - Very fast, use carefully
- Cypress - Construction timber

**Nitrogen-Fixing:**
- Sesbania, Leucaena, Calliandra
- Improve soil fertility
- Combine with annual crops

### Benefits for Climate Resilience

- **Shade:** Reduces heat stress
- **Wind protection:** Reduces evaporation
- **Soil improvement:** Leaf litter, nitrogen fixation
- **Water:** Trees improve infiltration
- **Income diversification:** Fruits, timber, fodder
- **Carbon storage:** Climate mitigation

### Starting with Agroforestry

1. Start with boundary planting
2. Add fodder trees for livestock
3. Include fruit trees for income
4. Consider woodlot for fuel security
5. Progress to alley cropping if space allows

### Tips for Nakuru

- Plant during long rains (March-May)
- Protect young trees from animals
- Combine quick (Sesbania) and slow (Grevillea)
- Prune regularly for fodder/light
- Consider tree nursery as enterprise
$$,
'AGROFORESTRY: Plant trees for fodder (Calliandra), fruit (avocado), timber (Grevillea). Benefits: shade, wind protection, soil improvement, income. Start with boundary trees. Plant during long rains.');

-- Quiz for Climate-Smart Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('55555555-5555-5555-5555-555555555901', '55555555-5555-5555-5555-555555555009', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('55555555-5555-5555-5555-555555555901', 1,
'What is the efficiency of drip irrigation compared to flood irrigation?',
'["Drip is 40-50% efficient, flood is 90%", "Both are about 70% efficient", "Drip is 90-95% efficient, flood is 40-50%", "Efficiency depends only on crop type"]',
2, 'Drip irrigation is 90-95% efficient while flood irrigation is only 40-50% efficient, making drip much more water-saving.'),

('55555555-5555-5555-5555-555555555901', 2,
'What are the three principles of Conservation Agriculture?',
'["Deep ploughing, burning residues, monoculture", "Minimum tillage, soil cover, crop rotation", "Heavy irrigation, high fertilizer, pesticides", "Maximum tillage, bare soil, single crop"]',
1, 'Conservation Agriculture is based on minimum soil disturbance, permanent soil cover, and crop rotation/diversification.'),

('55555555-5555-5555-5555-555555555901', 3,
'How much water can a 100 square meter roof collect from 1mm of rainfall?',
'["10 liters", "50 liters", "100 liters", "500 liters"]',
2, 'A 100 square meter roof can collect approximately 100 liters from 1mm of rainfall (1mm × 100 sqm = 100 liters).'),

('55555555-5555-5555-5555-555555555901', 4,
'Which crop is known for excellent drought tolerance as an alternative to maize?',
'["Rice", "Wheat", "Sorghum", "Irish potatoes"]',
2, 'Sorghum has excellent drought tolerance and can be used as an alternative grain crop to maize in dry conditions.');

-- =====================================================
-- COURSE 6: INTEGRATED PEST MANAGEMENT
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('66666666-6666-6666-6666-666666666666', 'integrated-pest-management',
'Integrated Pest Management', 'Usimamizi Jumuishi wa Wadudu',
'Learn to manage pests effectively while reducing pesticide use. Covers pest identification, biological control, organic options, and safe pesticide use.',
'Jifunze kudhibiti wadudu kwa ufanisi huku ukipunguza matumizi ya dawa. Inashughulikia utambuzi wa wadudu, udhibiti wa kibiolojia, chaguzi za kikaboni, na matumizi salama ya dawa.',
'intermediate', 'pest_management', 12, 12,
ARRAY['pest control', 'organic farming', 'biological control', 'pesticides'],
ARRAY['vegetables', 'maize', 'beans', 'fruits']);

-- Module 1: IPM Fundamentals
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('66666666-6666-6666-6666-666666666601', '66666666-6666-6666-6666-666666666666', 1,
'IPM Fundamentals', 'Misingi ya IPM',
'Understanding integrated pest management principles.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666001', '66666666-6666-6666-6666-666666666601', 1,
'What is Integrated Pest Management?', 'IPM ni Nini?', 'text', 25,
$$## What is Integrated Pest Management?

Integrated Pest Management (IPM) is a smart approach to pest control that combines multiple methods to manage pests effectively while minimizing risks to people, the environment, and beneficial organisms.

### The IPM Approach

IPM is not about eliminating all pests - it is about managing them to prevent economic damage while:
- Reducing pesticide use and costs
- Protecting beneficial insects
- Minimizing environmental impact
- Preventing pesticide resistance

### The IPM Pyramid

Think of pest control as a pyramid with the safest methods at the base:

**Base: Prevention**
- Healthy soil and plants
- Resistant varieties
- Crop rotation
- Good sanitation

**Second Level: Cultural Controls**
- Timing of planting
- Spacing and pruning
- Water and nutrient management
- Trap crops

**Third Level: Biological Control**
- Natural enemies
- Beneficial insects
- Microbial pesticides

**Top: Chemical Control**
- Use only when needed
- Choose least toxic option
- Apply correctly
- Rotate products

### When to Take Action

Not every pest requires action. Use **Economic Threshold** concept:
- Monitor pest levels regularly
- Act when pests reach damaging levels
- A few pests may not need treatment
- Some natural control may occur

### Scouting and Monitoring

Regular field inspection:
- Walk through field weekly
- Check different areas
- Look under leaves, in stems
- Count pests in sample areas
- Record findings
- Compare to thresholds

### Benefits of IPM

**Economic:**
- Lower pesticide costs
- Higher yields (healthier plants)
- Better prices (less residue)
- Sustainable production

**Environmental:**
- Less pollution
- Protects pollinators
- Preserves natural enemies
- Safer for water sources

**Health:**
- Safer for farmer
- Safer for consumer
- Less residue in food
$$,
'IPM: Manage pests with multiple methods, not just chemicals. Pyramid: Prevention first, then cultural control, biological control, chemicals last. Scout fields weekly. Not every pest needs spraying!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666002', '66666666-6666-6666-6666-666666666601', 2,
'Pest Identification', 'Utambuzi wa Wadudu', 'text', 30,
$$## Pest Identification

Correct identification is essential - you need to know what you are fighting. Different pests require different control methods, and misidentification leads to wasted money and effort.

### Major Pest Categories

**1. Insects**
- Aphids, whiteflies, thrips
- Caterpillars (armyworm, bollworm)
- Borers (stem borers, fruit borers)
- Beetles (weevils, leaf beetles)

**2. Mites**
- Spider mites (tiny, cause stippling)
- Not insects - 8 legs vs 6
- Often missed until damage severe

**3. Nematodes**
- Microscopic worms in soil
- Root knot nematodes common
- Cause root galls, stunting

**4. Diseases**
- Fungal (mildew, blight, rust)
- Bacterial (wilts, spots)
- Viral (mosaic, curl viruses)

**5. Weeds**
- Compete for resources
- May host pests and diseases

### Identifying by Damage

**Chewing damage:**
- Holes in leaves
- Caterpillars, beetles, grasshoppers
- Look for the pest nearby

**Sucking damage:**
- Yellowing, curling
- Stippling (tiny dots)
- Aphids, whiteflies, mites, thrips

**Boring damage:**
- Holes in stems/fruits
- Frass (sawdust-like material)
- Borers inside

**Root damage:**
- Wilting despite water
- Stunted growth
- Check roots for pests/galls

### Common Nakuru Pests

**Maize:**
- Fall armyworm
- Stem borers
- Aphids

**Beans:**
- Aphids
- Bean fly
- Pod borers

**Vegetables:**
- Aphids, whiteflies
- Diamondback moth (cabbage)
- Cutworms

**Tomatoes:**
- Tuta absoluta
- Whiteflies (virus vectors)
- Spider mites

### Getting Help with Identification

- Take photos for reference
- Collect specimens in container
- Consult county extension officer
- Use pest identification apps
- Join farmer learning groups
$$,
'PEST ID: Know your pest before treating! Chewing = caterpillars/beetles. Sucking = aphids/mites (yellowing). Boring = holes with frass. Take photos, consult extension officer. Common: Fall armyworm, Tuta absoluta, aphids.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666003', '66666666-6666-6666-6666-666666666601', 3,
'Cultural and Physical Controls', 'Udhibiti wa Kitamaduni na Kimwili', 'text', 25,
$$## Cultural and Physical Controls

These methods manage pests through farming practices and physical barriers - often the cheapest and safest approaches.

### Cultural Controls

**1. Crop Rotation**
- Change crop family each season
- Breaks pest life cycles
- Starves soil-borne pests
- Example: Maize → Beans → Cabbage

**2. Resistant Varieties**
- Plant varieties bred for pest resistance
- Reduces need for pesticides
- Ask about resistance when buying seed
- Examples: TYLCV-resistant tomatoes, stem borer resistant maize

**3. Planting Time**
- Early planting escapes some pests
- Avoid peak pest populations
- Synchronized planting in community
- Late-season crops may face more pressure

**4. Crop Sanitation**
- Remove crop residues after harvest
- Destroy infected plant material
- Remove volunteer plants
- Control alternate hosts

**5. Healthy Plants**
- Well-fertilized plants resist pests better
- Proper watering reduces stress
- Avoid overcrowding

**6. Intercropping**
- Mixed crops confuse pests
- Some plants repel pests
- Example: Onions with cabbage
- Push-pull system for maize

### Physical Controls

**1. Handpicking**
- Remove visible pests by hand
- Effective for large caterpillars
- Drop in soapy water
- Best for small plots

**2. Traps**
- Yellow sticky traps (aphids, whiteflies)
- Pheromone traps (moths)
- Light traps
- Beer traps (slugs/snails)

**3. Barriers**
- Insect nets
- Row covers
- Mulch (reduces soil pests)
- Sticky bands on trees

**4. Biological Baits**
- Attract and kill
- Examples: Fall armyworm bait (maize flour + insecticide)

### Push-Pull System

Successful for maize pest control:
- **Push:** Desmodium between maize repels stem borers
- **Pull:** Napier grass around field attracts borers away
- Also controls Striga weed
- Developed by ICIPE

### Tips

- Combine multiple cultural practices
- Prevention is cheaper than cure
- Physical controls work for small areas
- Document what works on your farm
$$,
'CULTURAL CONTROL: Rotate crops, use resistant varieties, plant early, remove crop residues. PHYSICAL: Handpick large pests, use sticky traps, insect nets. Push-pull system works for maize borers!');

-- Module 2: Biological and Organic Control
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('66666666-6666-6666-6666-666666666602', '66666666-6666-6666-6666-666666666666', 2,
'Biological and Organic Control', 'Udhibiti wa Kibiolojia na Kikaboni',
'Using nature and organic products to control pests.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666004', '66666666-6666-6666-6666-666666666602', 1,
'Natural Enemies and Biological Control', 'Maadui wa Asili na Udhibiti wa Kibiolojia', 'text', 25,
$$## Natural Enemies and Biological Control

Many pests have natural enemies that control their populations. Encouraging these beneficial organisms reduces the need for pesticides.

### Types of Natural Enemies

**1. Predators**
Eat many pest individuals:
- Ladybird beetles (eat aphids)
- Lacewings (eat aphids, small caterpillars)
- Spiders (eat many insects)
- Praying mantis (general predator)
- Ground beetles (eat soil pests)

**2. Parasitoids**
Lay eggs in/on pests:
- Tiny wasps (parasitize caterpillars, aphids)
- Tachinid flies (parasitize caterpillars)
- One parasitoid controls one pest

**3. Pathogens**
Diseases that kill pests:
- Bacillus thuringiensis (Bt) - kills caterpillars
- Beauveria - fungus killing various insects
- Metarhizium - fungus for soil pests

### Protecting Natural Enemies

**Practices that help:**
- Reduce broad-spectrum pesticide use
- Spray only when necessary
- Use selective products
- Provide habitat (flowering plants, hedges)
- Maintain some weedy margins

**Practices that harm:**
- Calendar spraying
- Broad-spectrum insecticides
- Eliminating all non-crop plants
- Over-tillage

### Commercial Biocontrol Products

**Bacillus thuringiensis (Bt):**
- Kills caterpillars only
- Safe for beneficials
- Products: Dipel, Thuricide
- Must be eaten by pest

**Trichoderma:**
- Beneficial fungus
- Controls soil diseases
- Apply to soil or seed treatment

**Beauveria bassiana:**
- Fungus killing insects
- Whiteflies, aphids, thrips
- Needs humidity to work

### Conservation Biological Control

Encourage natural enemies already present:
- Reduce pesticide use
- Plant flowering strips
- Maintain hedgerows
- Leave some weeds at field margins
- Do not burn crop residues

### Example: Ladybird Beetles

One ladybird can eat 50+ aphids per day!
- Do not kill them with pesticides
- Provide flowering plants for adults
- Larvae look different (like tiny alligators)
- Both adults and larvae eat pests
$$,
'BIOLOGICAL CONTROL: Ladybirds eat 50+ aphids/day! Protect beneficials: reduce pesticides, plant flowers. Use Bt for caterpillars (Dipel). Encourage natural enemies - they work for free!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666005', '66666666-6666-6666-6666-666666666602', 2,
'Organic Pest Control Methods', 'Njia za Kikaboni za Kudhibiti Wadudu', 'text', 25,
$$## Organic Pest Control Methods

Organic pest control uses natural products to manage pests. These methods are safer for farmers, consumers, and the environment.

### Homemade Organic Sprays

**1. Neem Extract**
Most widely used organic insecticide.
- Controls many insects and mites
- Antifeedant and growth disruptor
- Low toxicity to humans

*Preparation:*
- Crush 500g neem seeds
- Soak in 10 liters water overnight
- Strain through cloth
- Add small amount of soap
- Spray on plants

**2. Chili-Garlic Spray**
Repels and kills soft-bodied insects.

*Recipe:*
- 100g hot chilies
- 100g garlic
- Blend with 1 liter water
- Strain and dilute 1:10
- Add soap for spreading

**3. Wood Ash**
For soft-bodied pests and as dusting.
- Dust on leaves (aphids, beetles)
- Circle around plants (slugs)
- Free if you have firewood

**4. Soap Spray**
Simple and effective for soft insects.
- 20g bar soap per liter water
- Do not use detergent
- Spray directly on pests
- Rinse plants after few hours if sunny

### Commercial Organic Products

**Pyrethrum:**
- Extracted from chrysanthemum flowers
- Fast knockdown
- Breaks down quickly in sun
- Products available at agrovets

**Neem products:**
- Azadirachtin-based
- More concentrated than homemade
- Various formulations

**Spinosad:**
- Derived from soil bacteria
- Controls caterpillars and thrips
- Acceptable in organic farming

### Using Organic Methods Effectively

**Tips:**
- Apply in early morning or evening
- Cover leaf undersides
- Repeat every 3-7 days
- Store extracts for short time only
- Test on few plants first

**Limitations:**
- May need more frequent application
- Less immediately visible effect
- Some pests harder to control
- Weather affects performance

### Integration with Other Methods

Organic methods work best combined:
- Cultural practices (foundation)
- Biological control (ongoing)
- Organic sprays (when needed)
- Physical controls (barriers, traps)
$$,
'ORGANIC CONTROL: Neem spray (soak 500g seeds in 10L overnight), chili-garlic spray, soap spray. Apply evening/morning. Repeat every 3-7 days. Commercial: Pyrethrum, Spinosad. Combine with cultural control!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666006', '66666666-6666-6666-6666-666666666602', 3,
'Safe Pesticide Use', 'Matumizi Salama ya Dawa', 'text', 30,
$$## Safe Pesticide Use

When pesticides are necessary, using them correctly protects your health, maximizes effectiveness, and prevents resistance.

### Reading the Label

**Always read and follow the label:**
- Active ingredient(s)
- Pests controlled
- Dosage rate
- Mixing instructions
- Safety precautions
- Pre-harvest interval (PHI)
- Re-entry interval

### Personal Protective Equipment (PPE)

**Minimum protection:**
- Long-sleeved shirt and pants
- Rubber gloves
- Boots (not sandals)
- Face mask/respirator
- Eye protection if required

**After spraying:**
- Wash hands and face
- Shower and change clothes
- Wash spraying clothes separately

### Mixing and Application

**Mixing:**
1. Read label for correct rate
2. Measure carefully (do not guess)
3. Mix in well-ventilated area
4. Add to half-filled tank, then add water
5. Do not mix different products unless compatible

**Application:**
- Calibrate sprayer
- Apply in early morning or evening
- Avoid windy conditions
- Do not spray if rain expected
- Cover all plant surfaces
- Walk upwind when spraying

### Pre-Harvest Interval (PHI)

Days to wait between last spray and harvest:
- Varies by product (1 to 21+ days)
- Critical for food safety
- Shorter PHI for quick-harvest crops
- Follow label exactly

### Preventing Resistance

**Rotate pesticide classes:**
- Pests develop resistance to overused products
- Use different mode-of-action groups
- Do not spray same product repeatedly
- Follow label rates (under-dosing promotes resistance)

### Storage and Disposal

**Storage:**
- Locked cabinet away from food
- Away from children and animals
- Original containers with labels
- Cool, dry location

**Disposal:**
- Triple rinse empty containers
- Puncture to prevent reuse
- Never reuse containers for food/water
- Dispose at designated sites

### When NOT to Spray

- Pest level below threshold
- Wrong product for pest
- Natural enemies controlling pest
- Windy or rainy conditions
- Just before harvest (PHI)
- Without proper PPE
$$,
'SAFE PESTICIDE USE: Read label! Wear PPE (gloves, boots, mask). Spray morning/evening, not windy. Follow Pre-Harvest Interval. Rotate products to prevent resistance. Store locked away from food!');

-- Module 3: IPM for Specific Crops
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('66666666-6666-6666-6666-666666666603', '66666666-6666-6666-6666-666666666666', 3,
'IPM for Specific Crops', 'IPM kwa Mazao Maalum',
'Apply IPM to major crops grown in Nakuru.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666007', '66666666-6666-6666-6666-666666666603', 1,
'IPM for Maize', 'IPM kwa Mahindi', 'text', 25,
$$## IPM for Maize

Maize faces several key pests in Nakuru. An IPM approach can reduce pesticide costs while maintaining yields.

### Major Maize Pests

**1. Fall Armyworm (FAW)**
Now the most destructive pest.
- Caterpillar with inverted Y on head
- Feeds in whorl, on leaves and ears
- Multiple generations per season

**IPM for FAW:**
- Scout weekly, check 50 plants
- Threshold: 30% plants infested with live larvae
- Cultural: Early planting, destroy residues
- Biological: Encourage natural enemies
- Organic: Neem, Bt (early stages)
- Chemical: When threshold exceeded (specific products)

**2. Stem Borers**
Several species attack maize.
- Larvae bore into stems
- Cause dead heart in young plants
- Tunnel damage in older plants

**IPM for Stem Borers:**
- Push-pull technology (highly effective)
- Early planting
- Destroy crop residues
- Biological control (parasitic wasps)
- Insecticides in whorl if severe

**3. Aphids**
Usually secondary pests.
- Cluster on leaves and tassels
- Transmit maize streak virus
- Usually controlled by natural enemies

**IPM for Aphids:**
- Monitor for natural enemy presence
- Spray only if severe and no predators
- Use selective products

### FAW Management Calendar

| Stage | Action |
|-------|--------|
| Before planting | Destroy crop residues |
| Planting | Early planting if possible |
| Week 2-3 | Begin scouting |
| Week 3-6 | Critical monitoring period |
| If threshold exceeded | Apply appropriate control |
| Harvest | Remove and destroy residues |

### Key Points

- Scout do not spray blindly
- Target young caterpillars (easier to control)
- Combine methods for best results
- Push-pull is proven effective
- Healthy plants tolerate more damage
$$,
'MAIZE IPM: Scout weekly for Fall Armyworm. Check 50 plants - treat if 30% have live larvae. Push-pull controls stem borers. Target young caterpillars. Early planting helps. Destroy crop residues after harvest.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666008', '66666666-6666-6666-6666-666666666603', 2,
'IPM for Vegetables', 'IPM kwa Mboga', 'text', 25,
$$## IPM for Vegetables

Vegetables face diverse pests and have short seasons, requiring careful IPM implementation.

### Key Vegetable Pests

**1. Aphids**
- Found on most vegetables
- Cluster on young growth
- Transmit viruses
- Attract ants (honeydew)

**IPM:**
- Inspect plants twice weekly
- Use reflective mulch
- Encourage ladybirds
- Soap spray for early infestations
- Neem or selective insecticide if severe

**2. Diamondback Moth (Cabbage Family)**
- Small green caterpillars
- Make windowpane holes
- Can devastate brassicas

**IPM:**
- Crop rotation (critical)
- Destroy crop residues
- Bt products very effective
- Parasitic wasps important
- Rotate insecticides

**3. Cutworms**
- Cut young seedlings at soil level
- Night feeders, hide in soil by day

**IPM:**
- Cultivate before planting
- Hand pick at night
- Barriers around seedlings
- Bait with bran + insecticide

**4. Whiteflies**
- Transmit viruses
- Sticky honeydew
- Common in tomatoes, capsicum

**IPM:**
- Yellow sticky traps
- Reflective mulch
- Remove infested leaves
- Biological control (Encarsia)
- Rotate products if spraying

**5. Tuta absoluta (Tomatoes)**
- Mines leaves and fruits
- Very destructive
- Difficult to control

**IPM:**
- Pheromone traps for monitoring
- Insect-proof nets
- Remove infested parts
- Biological control where available
- Rotate effective products

### General Vegetable IPM

**Cultural practices:**
- Healthy seedlings
- Proper spacing (air circulation)
- Clean seed and transplants
- Crop rotation
- Weed management

**Monitoring:**
- Check twice weekly minimum
- Look under leaves
- Act on early signs
- Keep records

### Quick Reference

| Pest | First Response |
|------|---------------|
| Aphids | Soap spray, ladybirds |
| Diamondback | Bt products |
| Cutworms | Bait, handpick at night |
| Whiteflies | Yellow traps, remove leaves |
| Tuta absoluta | Pheromone trap, nets |
$$,
'VEGETABLE IPM: Scout twice weekly. Aphids - soap spray/ladybirds. Diamondback moth - Bt (Dipel). Cutworms - bait or handpick at night. Whiteflies - yellow traps. Rotate insecticides. Crop rotation essential!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('66666666-6666-6666-6666-666666666009', '66666666-6666-6666-6666-666666666603', 3,
'Developing Your IPM Plan', 'Kuunda Mpango Wako wa IPM', 'text', 25,
$$## Developing Your IPM Plan

Every farm is different. Create an IPM plan tailored to your crops, pests, and resources.

### Steps to Your IPM Plan

**Step 1: Know Your Pests**
- List main pests for each crop
- Understand their life cycles
- Know when they appear
- Learn damage symptoms

**Step 2: Set Monitoring Schedule**
- When to scout each crop
- What to look for
- How many plants to check
- How to record findings

**Step 3: Establish Thresholds**
- At what level to take action
- Economic threshold concept
- May differ by crop stage

**Step 4: Plan Control Options**
- Cultural practices (before planting)
- Physical controls available
- Biological controls to encourage
- Products to have ready

**Step 5: Evaluate and Adjust**
- What worked?
- What did not?
- Costs and benefits
- Adjust for next season

### Sample IPM Plan: Tomato

**Before Planting:**
- Clean field of debris
- Prepare healthy seedlings
- Set up yellow sticky traps
- Install drip irrigation

**At Transplanting:**
- Apply Trichoderma to soil
- Mulch with black plastic
- Set up support system

**Weekly Monitoring:**
- Check 10% of plants
- Look for aphids, whiteflies, Tuta
- Check sticky trap catches
- Record findings

**Action Thresholds:**
- Aphids: 5+ per leaf + no ladybirds
- Whiteflies: 3+ adults per leaf
- Tuta: Any live larvae

**Control Actions:**
- First: Cultural/physical/biological
- Second: Organic options
- Third: Selective pesticides
- Record all actions

### Record Keeping

Keep simple records:
- Date
- Pest observed
- Severity (low/medium/high)
- Action taken
- Result
- Cost

### Your Action Items

1. List your main crops
2. Identify key pests for each
3. Set up weekly scouting routine
4. Learn to identify 3 beneficial insects
5. Try one organic control method
6. Start keeping pest records

### Resources

- County extension officers
- KALRO pest identification
- Online resources (iCow, PlantVillage)
- Farmer field schools
- WhatsApp groups
$$,
'YOUR IPM PLAN: 1) Know your pests, 2) Scout weekly, 3) Set action thresholds, 4) Have control options ready, 5) Record and adjust. Start simple - focus on main pests. Keep records!');

-- Quiz for IPM Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('66666666-6666-6666-6666-666666666901', '66666666-6666-6666-6666-666666666009', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('66666666-6666-6666-6666-666666666901', 1,
'What is the first level of the IPM pyramid (most important)?',
'["Chemical control", "Biological control", "Prevention and cultural practices", "Physical control"]',
2, 'Prevention and cultural practices form the base of the IPM pyramid - they are the foundation of pest management.'),

('66666666-6666-6666-6666-666666666901', 2,
'What natural enemy is known for eating approximately 50 aphids per day?',
'["Praying mantis", "Ladybird beetle", "Spider", "Earthworm"]',
1, 'Ladybird beetles (both adults and larvae) are voracious aphid predators, eating 50 or more per day.'),

('66666666-6666-6666-6666-666666666901', 3,
'What is the recommended action threshold for Fall Armyworm in maize?',
'["Any presence of larvae", "10% of plants infested", "30% of plants with live larvae", "50% of plants damaged"]',
2, 'The recommended threshold is 30% of plants infested with live larvae before chemical intervention is needed.'),

('66666666-6666-6666-6666-666666666901', 4,
'What does PHI stand for on pesticide labels?',
'["Pest Hazard Index", "Pre-Harvest Interval", "Pesticide Health Information", "Plant Health Indicator"]',
1, 'PHI stands for Pre-Harvest Interval - the number of days between last application and safe harvest.');

-- =====================================================
-- COURSE 7: AGRIBUSINESS AND MARKETING
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('77777777-7777-7777-7777-777777777777', 'agribusiness-marketing',
'Agribusiness and Marketing', 'Biashara ya Kilimo na Masoko',
'Transform your farm into a profitable business. Learn record keeping, pricing, market access, and value addition for higher income.',
'Badilisha shamba lako kuwa biashara yenye faida. Jifunze kutunza rekodi, bei, upatikanaji wa masoko, na kuongeza thamani kwa mapato zaidi.',
'intermediate', 'agribusiness', 12, 12,
ARRAY['marketing', 'business', 'value addition', 'pricing', 'records'],
ARRAY[]::TEXT[]);

-- Module 1: Farm Business Management
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('77777777-7777-7777-7777-777777777701', '77777777-7777-7777-7777-777777777777', 1,
'Farm Business Management', 'Usimamizi wa Biashara ya Shamba',
'Run your farm as a profitable business with proper planning and records.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777001', '77777777-7777-7777-7777-777777777701', 1,
'Farming as a Business', 'Kilimo kama Biashara', 'text', 25,
$$## Farming as a Business

Many farmers work hard but remain poor because they do not treat farming as a business. Successful farmers think like business people - they plan, calculate costs, seek markets, and manage money carefully.

### Farmer vs Business Farmer

| Farmer | Business Farmer |
|--------|-----------------|
| Grows what neighbors grow | Analyzes market demand |
| Uses any available inputs | Calculates input costs |
| Sells when harvest comes | Plans marketing before planting |
| Does not track expenses | Keeps detailed records |
| Uses profit for consumption | Reinvests in farm growth |

### Business Mindset

**1. Plan Before Planting**
- What will you grow?
- What are input costs?
- Where will you sell?
- What price do you expect?
- Is there profit potential?

**2. Track Everything**
- All money spent
- All money received
- Labor used
- Yields achieved
- Problems encountered

**3. Seek Markets Actively**
- Do not wait for buyers
- Build customer relationships
- Explore multiple channels
- Negotiate prices

**4. Manage Cash Flow**
- Know when money comes in
- Know when money goes out
- Plan for gaps
- Save for reinvestment

### Starting Right

**Enterprise Selection:**
- What do you know how to grow well?
- What is the market demand?
- What resources do you have?
- What are the risks?

**Resource Assessment:**
- Land available
- Water sources
- Capital for inputs
- Labor (family and hired)
- Equipment

### Simple Business Plan

Every enterprise should have a plan:
1. What are you producing?
2. How much will it cost?
3. How much will you produce?
4. Where will you sell?
5. What price will you get?
6. What is the expected profit?
7. What are the risks?

### Tips for Nakuru Farmers

- Separate farm money from household money
- Keep a dedicated farm record book
- Calculate true costs including your own labor
- Compare different enterprise options
- Learn from successful farmers
- Join farmer business groups
$$,
'FARMING AS BUSINESS: Plan before planting. Track all costs and income. Seek markets actively. Separate farm money from household. Compare enterprises - grow what pays best. Successful farmers think like business people!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777002', '77777777-7777-7777-7777-777777777701', 2,
'Farm Record Keeping', 'Utunzaji wa Rekodi za Shamba', 'text', 30,
$$## Farm Record Keeping

Records are the foundation of farm business management. Without records, you are guessing about profitability, unable to make informed decisions, and cannot prove your track record to lenders.

### Why Keep Records?

**For Decision Making:**
- Know which enterprises are profitable
- Identify areas of waste
- Compare seasons and years
- Plan future activities

**For Business:**
- Track money flow
- Calculate profits/losses
- Support loan applications
- Tax documentation

**For Improvement:**
- Learn from successes
- Avoid repeating mistakes
- Set benchmarks
- Measure progress

### Essential Records

**1. Production Records**
For each crop/enterprise:
- Planting dates and areas
- Inputs used (quantities, costs)
- Labor (days, cost)
- Yields obtained
- Problems encountered

**2. Financial Records**
- All income received
- All expenses paid
- Cash on hand
- Debts owed/owing

**3. Sales Records**
- What sold
- Quantity
- Price
- Buyer
- Payment status

**4. Inventory Records**
- Inputs in store
- Produce in store
- Equipment

### Simple Record Systems

**Cash Book:**
| Date | Description | In (KES) | Out (KES) | Balance |
|------|-------------|----------|-----------|---------|
| 1 Mar | Balance | | | 5,000 |
| 2 Mar | Sold eggs | 2,000 | | 7,000 |
| 3 Mar | Bought feed | | 3,500 | 3,500 |

**Production Record:**
| Date | Activity | Details | Cost |
|------|----------|---------|------|
| 1 Mar | Planting | Maize 2 acres | - |
| 1 Mar | Seed | 20kg H614 | 4,000 |
| 1 Mar | DAP | 100kg | 7,000 |

### Tips for Success

- Record daily (easier than remembering)
- Use a dedicated notebook
- Be honest (include ALL costs)
- Include your labor value
- Review records monthly
- Calculate profit at end of each cycle

### Calculating Profit

**Gross Margin = Revenue - Variable Costs**

Example for 1 acre maize:
- Revenue: 30 bags × KES 3,000 = KES 90,000
- Seed: KES 4,000
- Fertilizer: KES 12,000
- Labor: KES 15,000
- Total Costs: KES 31,000
- Gross Margin: KES 59,000

### Mobile Apps for Records

- iShamba
- FarmDrive
- M-Shamba
- Simple spreadsheet apps
$$,
'RECORDS: Keep cash book (all in/out), production record (inputs, yields), sales record. Record DAILY. Calculate: Revenue - Costs = Profit. Simple notebook works! Review monthly. Apps: iShamba, FarmDrive.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777003', '77777777-7777-7777-7777-777777777701', 3,
'Costing and Pricing', 'Gharama na Bei', 'text', 25,
$$## Costing and Pricing

To price your products profitably, you must know your true costs. Many farmers underestimate costs and end up selling at a loss.

### Calculating True Costs

**Variable Costs (change with scale):**
- Seeds/seedlings
- Fertilizers
- Pesticides
- Casual labor
- Fuel
- Packaging

**Fixed Costs (incurred regardless of scale):**
- Equipment depreciation
- Permanent labor
- Land rent/opportunity cost
- Interest on loans
- Maintenance

**Hidden Costs Often Forgotten:**
- Your own labor (value it!)
- Transport
- Storage losses
- Loan interest
- Marketing costs

### Cost Per Unit

Calculate cost to produce one unit:
- Total Costs ÷ Total Units = Cost per Unit

**Example - Eggs (500 layers, monthly):**
- Feed: KES 80,000
- Vaccines/meds: KES 5,000
- Labor: KES 10,000
- Depreciation: KES 5,000
- Total: KES 100,000
- Eggs produced: 12,000
- Cost per egg: KES 8.33
- Cost per tray (30): KES 250

### Pricing Strategies

**1. Cost-Plus Pricing**
Cost + Profit Margin = Price
- Calculate your cost
- Add desired profit (15-30%)
- Compare to market price

**2. Market-Based Pricing**
- Research what buyers pay
- Price competitively
- Differentiate for premium

**3. Value-Based Pricing**
- Charge for added value
- Quality, convenience, reliability
- Premium for organic, certified

### Pricing Example

Your maize costs KES 2,400 per bag to produce:
- Option 1: Sell at harvest (KES 2,800) = KES 400 profit
- Option 2: Store 3 months, sell at KES 3,500 = KES 1,100 profit (minus storage costs)
- Option 3: Mill and sell flour for KES 4,000 = KES 1,600 profit (minus milling)

### Breakeven Analysis

The point where revenue equals costs (no profit, no loss):
- Breakeven Point = Fixed Costs ÷ (Price - Variable Cost per Unit)

If fixed costs KES 50,000, price KES 100, variable cost KES 60:
- Breakeven = 50,000 ÷ (100-60) = 1,250 units

You need to sell 1,250 units before making profit.

### Tips

- Never price below your total cost
- Include your labor in costs
- Check competitor prices
- Consider value-added options
- Be ready to negotiate from informed position
$$,
'COSTING: Know ALL costs - inputs, labor (including yours!), transport, storage losses. Cost per unit = Total Costs ÷ Units Produced. Pricing: Cost + 15-30% margin. Never sell below your true cost!');

-- Module 2: Market Access
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('77777777-7777-7777-7777-777777777702', '77777777-7777-7777-7777-777777777777', 2,
'Market Access and Sales', 'Upatikanaji wa Masoko na Mauzo',
'Find and access markets for your products.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777004', '77777777-7777-7777-7777-777777777702', 1,
'Understanding Markets', 'Kuelewa Masoko', 'text', 25,
$$## Understanding Markets

Markets are not just physical places - they are all the opportunities to sell your products. Understanding market dynamics helps you sell better.

### Types of Markets

**1. Spot Markets**
- Physical markets (Nakuru municipal market)
- Sell immediately
- Prices vary daily
- Cash transactions

**2. Contract Markets**
- Agreed prices in advance
- Regular buyers (hotels, schools)
- More stable income
- Requires reliability

**3. Cooperative/Aggregation**
- Sell through farmer groups
- Collective bargaining power
- May get better prices
- Requires organization

**4. Processor Markets**
- Sell to processing companies
- Often contracted
- May provide inputs on credit
- Lower prices but reliable

**5. Export Markets**
- Highest prices
- Strict quality requirements
- Certification often needed
- Through exporters usually

### Market Chain Understanding

From farm to consumer:
Farm → Assembler/Agent → Wholesaler → Retailer → Consumer

At each stage, value is added and price increases.
The closer you sell to consumer, the more you capture.

### Finding Market Information

**Price Information:**
- KACE (Kenya Agricultural Commodity Exchange)
- Radio market reports
- WhatsApp groups
- Visit markets regularly

**Buyer Information:**
- Trade directories
- Agricultural shows
- Networking with farmers
- County agriculture office

### Matching Production to Market

**Market-First Approach:**
1. Identify market need
2. Check if you can produce
3. Determine required quality
4. Plan production to meet demand

**Questions to Ask:**
- Who wants to buy this product?
- What quantity do they need?
- What quality specifications?
- When do they need it?
- What price will they pay?

### Building Market Relationships

- Deliver what you promise
- Maintain consistent quality
- Communicate proactively
- Be reliable
- Build trust over time
$$,
'MARKETS: Spot (daily sales), Contract (regular buyers), Cooperative (group selling), Processor (factories). Market-first: Find buyer, then produce! Get price info from KACE, radio, WhatsApp. Deliver what you promise!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777005', '77777777-7777-7777-7777-777777777702', 2,
'Selling Skills', 'Ujuzi wa Kuuza', 'text', 25,
$$## Selling Skills

Good products do not sell themselves. You need selling skills to get the best prices and reliable buyers.

### Presentation Matters

**Product Quality:**
- Grade and sort products
- Remove damaged items
- Clean and attractive presentation
- Proper packaging

**Personal Presentation:**
- Know your product
- Be confident
- Dress appropriately
- Arrive on time

### Negotiation Skills

**Preparation:**
- Know your minimum acceptable price
- Know market prices
- Know your costs
- Have alternatives (walk away power)

**Negotiation Tips:**
- Let buyer speak first
- Do not accept first offer
- Use silence effectively
- Be willing to compromise
- Build long-term relationships

**Sample Negotiation:**

| Stage | Your Action |
|-------|-------------|
| Opening | Listen to buyer offer |
| Counter | State your price (higher than target) |
| Discussion | Justify your price (quality, costs) |
| Concession | Move slightly, ask for something |
| Agreement | Confirm terms clearly |

### Building Customer Base

**Finding Customers:**
- Visit hotels, restaurants, schools
- Attend agricultural shows
- Join farmer cooperatives
- Network with other farmers
- Use social media/WhatsApp

**Keeping Customers:**
- Deliver as promised
- Maintain quality
- Be reliable
- Respond to complaints quickly
- Communicate changes early

### Sales Channels in Nakuru

| Channel | Products | Pros | Cons |
|---------|----------|------|------|
| Farm gate | All | Convenient | Lower prices |
| Local market | Fresh produce | Cash sales | Price volatility |
| Hotels/restaurants | Vegetables, eggs, meat | Regular orders | Quality demands |
| Supermarkets | Quality produce | Good prices | Paperwork, delays |
| Wholesalers | Bulk produce | Large volumes | Lower margins |
| Cooperatives | Milk, cereals | Reliable | Delayed payment |

### Avoiding Problems

- Get agreements in writing
- Know your buyer
- Cash on delivery when possible
- Start small with new buyers
- Keep delivery records
$$,
'SELLING SKILLS: Present products well - grade, clean, package. Negotiate: know your costs, do not accept first offer. Build customer base: hotels, restaurants, cooperatives. Deliver as promised. Get agreements in writing!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777006', '77777777-7777-7777-7777-777777777702', 3,
'Collective Marketing', 'Masoko ya Pamoja', 'text', 25,
$$## Collective Marketing

Small farmers often lack bargaining power with buyers. By marketing together, you can access better markets and prices.

### Benefits of Group Marketing

**Economies of Scale:**
- Larger volumes attract better buyers
- Transport costs shared
- Access to bigger markets

**Bargaining Power:**
- Negotiate better prices
- Set terms with buyers
- Quality control

**Market Access:**
- Supermarkets need consistent supply
- Exporters need volume
- Processors need reliability

**Services:**
- Shared storage facilities
- Group transport
- Market information
- Training and extension

### Types of Collective Marketing

**1. Informal Groups**
- Simple agreement to sell together
- Flexible, easy to start
- Limited structure

**2. Farmer Cooperatives**
- Registered organization
- Formal governance
- Access to credit, inputs
- Example: Dairy cooperatives

**3. Producer Organizations**
- Organized around specific value chains
- May aggregate, process, market
- Stronger market linkages

**4. Contract Farming Groups**
- Collective agreement with buyer
- Buyer may provide inputs
- Guaranteed market

### Making Groups Work

**Keys to Success:**
- Clear governance structure
- Transparent financial management
- Fair benefit distribution
- Committed membership
- Good leadership
- Regular meetings

**Common Problems:**
- Side-selling (members sell outside group)
- Free-rider problem
- Poor leadership
- Conflict over money
- Quality inconsistency

### Starting or Joining a Group

**If Joining:**
- Understand the rules
- Know your commitments
- Check financial health
- Meet current members

**If Starting:**
- Start with trusted people
- Begin small
- Establish clear rules
- Document everything
- Grow gradually

### Example: Vegetable Marketing Group

15 farmers agree to:
- Pool produce twice weekly
- Grade to common standards
- Transport together to market
- Share costs and negotiate together
- Result: Better prices, lower costs, more buyer interest
$$,
'GROUP MARKETING: Small farmers together = better prices, bigger markets. Join cooperatives or form groups. Keys: clear rules, transparent money, committed members. Avoid side-selling. Start small, grow gradually.');

-- Module 3: Value Addition
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('77777777-7777-7777-7777-777777777703', '77777777-7777-7777-7777-777777777777', 3,
'Value Addition and Diversification', 'Kuongeza Thamani na Kupanua',
'Add value to products for higher income.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777007', '77777777-7777-7777-7777-777777777703', 1,
'Introduction to Value Addition', 'Utangulizi wa Kuongeza Thamani', 'text', 25,
$$## Introduction to Value Addition

Value addition transforms raw farm products into forms that customers prefer and will pay more for. It captures more of the final product value on the farm.

### What is Value Addition?

Any activity that increases the value of a product:
- Processing (milling, drying)
- Packaging (branding, portioning)
- Preservation (extending shelf life)
- Certification (organic, quality marks)
- Convenience (ready-to-cook, cleaned)

### Why Add Value?

**Higher Prices:**
- Customers pay for convenience
- Processed products fetch premiums
- Differentiation from competitors

**Reduced Losses:**
- Fresh produce is perishable
- Processing extends life
- Less waste, more income

**Year-Round Income:**
- Store processed products
- Sell during off-season
- Smooth income flow

### Value Addition Examples

| Product | Raw Price | Value-Added | New Price |
|---------|-----------|-------------|-----------|
| Maize | KES 3,000/bag | Flour | KES 4,500 equivalent |
| Milk | KES 40/L | Yogurt | KES 80-100/L |
| Tomatoes | KES 50/kg | Dried | KES 300/kg |
| Beans | KES 100/kg | Cleaned, packed | KES 150/kg |
| Mangoes | KES 30/kg | Dried | KES 600/kg |

### Simple Value Addition Options

**Cleaning and Sorting:**
- Remove stones, debris
- Sort by size
- Grade by quality
- Minimal investment

**Packaging:**
- Attractive packaging
- Appropriate portions
- Labeling and branding
- Consumer convenience

**Drying:**
- Sun drying or solar dryers
- Preserves vegetables, fruits
- Concentrates value
- Reduces transport costs

**Milling:**
- Grains to flour
- Adds value and convenience
- Can be done by service providers

### Getting Started

1. **Choose Products:**
   - What do you produce abundantly?
   - What has value addition potential?
   - What skills/equipment do you have?

2. **Know Your Market:**
   - Who will buy the processed product?
   - What quality do they expect?
   - What price will they pay?

3. **Start Simple:**
   - Begin with minimal investment
   - Test market response
   - Scale based on success
$$,
'VALUE ADDITION: Transform products for higher prices. Simple: clean/sort, package, dry. Examples: Maize flour 50% more than grain. Dried tomatoes 6x price. Start simple, test market, then scale up.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777008', '77777777-7777-7777-7777-777777777703', 2,
'Value Addition Techniques', 'Mbinu za Kuongeza Thamani', 'text', 30,
$$## Value Addition Techniques

Specific techniques for adding value to common farm products in Nakuru.

### Grain Value Addition

**1. Flour Milling**
- Mill maize, wheat, sorghum
- Posho mills available (KES 2-3/kg)
- Package attractively
- Brand and sell locally

**2. Blending**
- Mix grains for nutrition
- Porridge flour (maize+sorghum+millet)
- Premium pricing

**3. Cleaning and Packaging**
- Remove foreign matter
- Package in 1-5 kg units
- Clear labeling
- Appeals to urban consumers

### Dairy Value Addition

**1. Yogurt Making**
- Relatively simple process
- Higher margins than raw milk
- Requires hygiene
- Market to shops, hotels

**2. Cheese Making**
- More complex
- Very high margins
- Requires training
- Growing market

**3. Ghee/Butter**
- Traditional skill
- Premium prices
- Longer shelf life

### Vegetable Value Addition

**1. Sun Drying**
Suitable for: Tomatoes, leafy greens, onions
- Slice uniformly
- Dry on raised racks
- Store in airtight containers
- Long shelf life

**2. Solar Drying**
- Faster than sun drying
- Better quality
- Solar dryer costs KES 20,000-50,000
- Worth for regular production

**3. Pickling/Preserves**
- Pickled vegetables
- Tomato paste
- Requires some training
- Good margins

### Fruit Value Addition

**1. Drying**
- Mangoes, bananas, pineapples
- Very high value addition
- Export potential

**2. Jams and Preserves**
- Fruit jams
- Marmalade
- Requires food handling knowledge

**3. Juice Making**
- Fresh juice sales
- Requires juicing equipment
- Local market potential

### Food Safety Considerations

**Key Requirements:**
- Clean processing area
- Hygienic handling
- Proper packaging
- Labeling requirements
- KEBS certification for commercial scale

**Starting Safely:**
- Start with simple processes
- Ensure cleanliness
- Test products carefully
- Get food handling training
- Scale up gradually to certified production
$$,
'VALUE ADDITION TECHNIQUES: Grains - mill, blend, package. Dairy - yogurt, cheese, ghee. Vegetables - dry (sun/solar), pickle. Fruits - dry, jam, juice. Follow food safety! Start simple, get training for complex processing.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('77777777-7777-7777-7777-777777777009', '77777777-7777-7777-7777-777777777703', 3,
'Farm Diversification', 'Kupanua Shughuli za Shamba', 'text', 25,
$$## Farm Diversification

Diversification means having multiple income streams from your farm. This reduces risk and provides year-round income.

### Why Diversify?

**Risk Reduction:**
- If one enterprise fails, others continue
- Weather affects crops differently
- Market fluctuations vary

**Steady Income:**
- Different enterprises earn at different times
- Smoother cash flow
- Year-round income

**Resource Use:**
- Use all land productively
- Crop residues feed animals
- Manure fertilizes crops

### Diversification Options

**1. Multiple Crops**
- Long and short season crops
- Food and cash crops
- Cereals and legumes

**2. Livestock Integration**
- Dairy for steady income
- Poultry for quick returns
- Small ruminants

**3. Agroforestry**
- Fruit trees for income
- Fodder trees for livestock
- Timber for construction

**4. Aquaculture**
- Fish farming
- Utilizes water resources
- Growing market

**5. Agro-tourism**
- Farm visits
- Nature experiences
- Education programs

**6. Service Provision**
- Tractor services
- Spraying services
- Transport
- Training other farmers

### Planning Diversification

**Consider:**
- Your resources (land, labor, capital)
- Your skills and interests
- Market opportunities
- Compatibility of enterprises
- Seasonal labor demands

**Example Farm Plan:**

| Enterprise | Area/Units | Role |
|-----------|------------|------|
| Maize | 2 acres | Food security |
| Vegetables | 0.5 acre | Regular income |
| Dairy (3 cows) | - | Steady income |
| Poultry (200) | - | Quick income |
| Fruit trees | Boundary | Long-term income |

### Integration Benefits

**Crop-Livestock Integration:**
- Crop residues as animal feed
- Manure for crops
- Reduces external input costs
- Nutrient cycling

**Example:**
- Maize stalks → Dairy cows → Manure → Napier grass/vegetables → Cows

### Getting Started

1. Assess your current situation
2. Identify one new enterprise
3. Start small and learn
4. Scale if successful
5. Add another when ready

### Tips

- Do not spread too thin
- Master each enterprise before adding more
- Consider labor peaks
- Keep records for each enterprise
- Evaluate regularly
$$,
'DIVERSIFICATION: Multiple income streams reduce risk. Combine: crops + livestock + trees. Integration: crop residues feed animals, manure grows crops. Start with 1 new enterprise, learn, scale. Do not spread too thin!');

-- Quiz for Agribusiness Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('77777777-7777-7777-7777-777777777901', '77777777-7777-7777-7777-777777777009', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('77777777-7777-7777-7777-777777777901', 1,
'What is the formula for calculating gross margin?',
'["Revenue + Variable Costs", "Revenue - Variable Costs", "Fixed Costs - Revenue", "Variable Costs ÷ Revenue"]',
1, 'Gross Margin = Revenue - Variable Costs. This shows what remains after covering direct production costs.'),

('77777777-7777-7777-7777-777777777901', 2,
'Why should farmers keep records?',
'["Only for tax purposes", "To know profitability and make informed decisions", "Only large farms need records", "Records are not necessary for farming"]',
1, 'Records help farmers know which enterprises are profitable, identify areas of waste, and make informed decisions.'),

('77777777-7777-7777-7777-777777777901', 3,
'What is the main benefit of collective marketing for small farmers?',
'["Farmers can work alone", "Increased bargaining power and market access", "No need for quality control", "Lower prices for consumers"]',
1, 'Group marketing gives small farmers bargaining power and access to markets that require larger volumes.'),

('77777777-7777-7777-7777-777777777901', 4,
'Which is an example of simple value addition?',
'["Selling raw maize at harvest", "Cleaning, grading and packaging beans", "Letting vegetables rot", "Selling at farm gate immediately"]',
1, 'Cleaning, grading and packaging beans adds value through improved presentation and convenience.');

-- =====================================================
-- COURSE 8: BEEKEEPING FOR INCOME
-- =====================================================

INSERT INTO courses (id, slug, title_en, title_sw, description_en, description_sw, level, category, estimated_hours, duration_hours, tags, target_crops) VALUES
('88888888-8888-8888-8888-888888888888', 'beekeeping-for-income',
'Beekeeping for Income', 'Ufugaji Nyuki kwa Mapato',
'Start a profitable beekeeping enterprise. Learn about hive types, bee colony management, honey harvesting, and marketing for sustainable income.',
'Anza biashara yenye faida ya ufugaji nyuki. Jifunze kuhusu aina za mizinga, usimamizi wa makundi ya nyuki, uvunaji asali, na masoko kwa mapato endelevu.',
'beginner', 'livestock', 10, 10,
ARRAY['beekeeping', 'honey', 'bees', 'apiculture', 'pollination'],
ARRAY[]::TEXT[]);

-- Module 1: Getting Started with Bees
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('88888888-8888-8888-8888-888888888801', '88888888-8888-8888-8888-888888888888', 1,
'Getting Started with Beekeeping', 'Kuanza Ufugaji wa Nyuki',
'Learn beekeeping basics including hive types and site selection.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888001', '88888888-8888-8888-8888-888888888801', 1,
'Introduction to Beekeeping', 'Utangulizi wa Ufugaji Nyuki', 'text', 25,
$$## Introduction to Beekeeping

Beekeeping (apiculture) is an excellent enterprise for Nakuru farmers. It requires relatively low investment, minimal land, and provides valuable products. Bees also pollinate your crops, increasing yields.

### Why Keep Bees?

**Direct Benefits:**
- Honey: Main product, good income
- Beeswax: Used in cosmetics, candles
- Propolis: Medicinal value
- Bee colonies: Can be sold

**Indirect Benefits:**
- Crop pollination (30% yield increase common)
- Environmental conservation
- Low labor requirement
- Can be combined with other farming

### Understanding Bee Biology

**The Colony:**
- Queen (1): Lays all eggs, lives 3-5 years
- Workers (thousands): Female, do all work
- Drones (hundreds): Male, mate with queens

**Colony Activities:**
- Foraging for nectar and pollen
- Building comb and storing honey
- Caring for young (brood)
- Guarding the hive
- Temperature control

**Annual Cycle:**
- Build up: When flowers available
- Swarming: Colony reproduction
- Honey flow: Abundant nectar
- Dearth: Scarce flowers

### Beekeeping in Nakuru

**Favorable Conditions:**
- Good flowering plants (forests, crops)
- Moderate climate
- Growing market for honey
- Support from organizations

**Challenges:**
- Pesticide use affecting bees
- Some deforestation
- Marketing for premium prices
- Training availability

### Products and Income

**Honey:**
- Yield: 10-30 kg per hive per year
- Price: KES 600-1,500 per kg
- Potential per hive: KES 6,000-45,000 yearly

**Beeswax:**
- About 1 kg per 10 kg honey
- Price: KES 300-500 per kg

**Starting Scale:**
- Begin with 5-10 hives
- Expand as you learn
- Experienced keepers: 20-50+ hives

### Requirements to Start

**Investment (for 5 hives):**
- Hives: KES 15,000-35,000
- Protective gear: KES 5,000-8,000
- Tools (smoker, hive tool): KES 3,000-5,000
- Training: KES 2,000-5,000
- Total: KES 25,000-53,000

**Skills Needed:**
- Understanding bee behavior
- Hive management
- Honey harvesting
- Basic business sense
$$,
'BEEKEEPING: Low investment, can earn KES 6,000-45,000 per hive yearly! Also pollinates your crops. Start with 5-10 hives. Investment about KES 25,000-50,000. Get training first!');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888002', '88888888-8888-8888-8888-888888888801', 2,
'Hive Types and Selection', 'Aina za Mizinga na Uchaguzi', 'text', 25,
$$## Hive Types and Selection

The type of hive you use affects management ease, honey quality, and productivity. Choose based on your goals, budget, and management commitment.

### Traditional Hives

**Log Hive:**
- Hollowed log with lid
- Lowest cost (free if made from fallen log)
- Difficult to manage
- Low honey yield (5-10 kg)
- Bees killed during harvest

**Clay Pot Hive:**
- Traditional pot turned on side
- Very low cost
- Same limitations as log hive
- Being phased out

### Modern Hives

**1. Langstroth Hive**

Most advanced design:
- Movable frames with foundation
- Multiple boxes (supers) for honey
- Easy inspection and management
- Highest honey yields (15-30 kg)
- Used commercially worldwide

*Pros:* Best management, highest yield
*Cons:* Most expensive (KES 8,000-12,000)

**2. Kenya Top Bar Hive (KTBH)**

Developed for Africa:
- Horizontal design
- Top bars (no frames)
- Moderate management ease
- Good yields (10-20 kg)
- Locally made

*Pros:* Affordable, local production
*Cons:* Requires more skill than Langstroth

**3. Dadant Hive**

Similar to Langstroth:
- Larger brood chamber
- Used in some areas
- High yields

### Hive Comparison

| Feature | Log | KTBH | Langstroth |
|---------|-----|------|------------|
| Cost | Free-500 | 3,000-5,000 | 8,000-12,000 |
| Yield (kg/year) | 5-10 | 10-20 | 15-30 |
| Management | Difficult | Moderate | Easy |
| Honey quality | Variable | Good | Excellent |

### Choosing a Hive

**For Beginners:**
- Kenya Top Bar Hive recommended
- Good balance of cost and management
- Locally available

**For Serious Production:**
- Langstroth hive
- Higher initial cost recovered through yields
- Easier management

**For Limited Budget:**
- Improved traditional
- Plan to upgrade later

### Hive Components (Langstroth)

- Bottom board (entrance)
- Brood box (where queen lives)
- Honey supers (honey storage)
- Frames with foundation
- Inner cover
- Outer cover (roof)
- Queen excluder (optional)

### Getting Hives

**Sources in Nakuru:**
- Local carpenters (KTBH)
- Specialized suppliers (Langstroth)
- Beekeeping groups
- Agricultural shows
$$,
'HIVES: Kenya Top Bar (KES 3,000-5,000) good for beginners, yields 10-20 kg. Langstroth (KES 8,000-12,000) best yields 15-30 kg, easier management. Start with KTBH, upgrade to Langstroth as you learn.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888003', '88888888-8888-8888-8888-888888888801', 3,
'Apiary Site Selection', 'Uchaguzi wa Eneo la Mizinga', 'text', 20,
$$## Apiary Site Selection

Where you place your hives significantly affects bee productivity and management ease. A good site has abundant food, water, and protection.

### Site Requirements

**1. Forage (Bee Food)**
Bees need flowers year-round:
- Eucalyptus, croton, acacia
- Fruit trees (avocado, citrus)
- Crops (sunflower, beans, vegetables)
- Hedges and wild flowers

Within 2-3 km of hive is bee foraging range.

**2. Water Source**
Bees need water for cooling and food processing:
- Within 500 meters ideal
- Stream, pond, or provided water
- Shallow landing places for bees

**3. Protection**
- From strong winds
- From direct hot sun (partial shade)
- From flooding
- From animals and thieves

**4. Accessibility**
- Easy to reach for management
- Avoid very steep terrain
- Path for carrying heavy harvest

### What to Avoid

**Bad Locations:**
- Near loud noises (factories, roads)
- Near chemical use (pesticide spraying)
- In marshy or flood-prone areas
- Very dark, dense forest
- Near strong-smelling industries
- Public paths where bees disturb people

### Hive Placement

**Positioning:**
- Face entrance away from prevailing wind
- Slight forward tilt (water drains out)
- 30-60 cm above ground
- On sturdy stand (prevents pests)

**Spacing:**
- 2-3 meters between hives
- Can be closer in commercial apiaries
- Consider management access

**Stand Construction:**
- Strong poles or frames
- Grease or water moat for ant protection
- Stable to prevent toppling

### Multiple Apiaries

For larger operations:
- Spread hives across locations
- Different foraging areas
- Reduces disease spread
- 20-30 hives per site maximum

### Tips for Nakuru

- Eucalyptus forests provide good forage
- Highland areas with diverse flowers ideal
- Consider seasonal flower availability
- Avoid areas with heavy pesticide use
- Consult with neighbors about placement
- Register with beekeeping association
$$,
'APIARY SITE: Need flowers (2-3 km range), water nearby, protection from wind and animals. Avoid pesticide areas. Place hives 30-60 cm high, entrance away from wind. Ant-proof stands essential!');

-- Module 2: Colony Management
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('88888888-8888-8888-8888-888888888802', '88888888-8888-8888-8888-888888888888', 2,
'Bee Colony Management', 'Usimamizi wa Makundi ya Nyuki',
'Managing bee colonies for health and productivity.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888004', '88888888-8888-8888-8888-888888888802', 1,
'Attracting and Establishing Colonies', 'Kuvutia na Kuanzisha Makundi', 'text', 25,
$$## Attracting and Establishing Colonies

To start beekeeping, you need bees! There are several ways to get your first colonies.

### Methods of Getting Bees

**1. Baiting/Trapping**
Attract wild swarms to your hives:
- Prepare hive with beeswax coating
- Apply propolis or lemongrass oil
- Place in areas with wild bees
- Wait during swarming season

*Pros:* Low cost, local bee stock
*Cons:* Uncertain timing, may take months

**2. Buying Colonies**
Purchase established colonies:
- From other beekeepers
- Bee breeding companies
- Transfer hive or frames

*Pros:* Immediate start, known quality
*Cons:* Cost (KES 3,000-8,000 per colony)

**3. Catching Swarms**
Collect swarms when bees are moving:
- During swarming season
- Ask neighbors to alert you
- Have collection equipment ready

*Pros:* Free bees
*Cons:* Seasonal, requires skill

**4. Colony Splitting**
Divide strong colonies:
- After you have established colonies
- Create new colony from existing
- Requires some experience

### Baiting Your Hive

**Materials:**
- New or clean hive
- Beeswax (rub on inside)
- Propolis (from bee supplier)
- Lemongrass oil (optional)

**Process:**
1. Clean hive thoroughly
2. Rub beeswax on interior walls
3. Apply propolis near entrance
4. Add small amount of lemongrass oil
5. Place in suitable location
6. Check weekly for occupation

**Best Season:**
- Swarming season (often before main flowering)
- In Nakuru: varies by area, often Oct-Nov and Mar-Apr

### Transferring Bees

When moving bees to new hive:
- Work in evening
- Use minimal smoke
- Move brood comb carefully
- Ensure queen is transferred
- Feed if needed

### Colony Establishment Period

After bees move in:
- Leave undisturbed for 2-3 weeks
- Observe activity from outside
- First inspection after establishment
- Provide sugar syrup if needed

### Tips

- Start during flowering season
- Have multiple hives for better success
- Join beekeeping groups for support
- Learn from experienced keepers
- Be patient - can take time
$$,
'GETTING BEES: Bait hives with beeswax + propolis (cheapest). Buy colonies KES 3,000-8,000 (fastest). Catch swarms (free). Best during swarming season. Leave new colonies alone for 2-3 weeks.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888005', '88888888-8888-8888-8888-888888888802', 2,
'Hive Inspection and Management', 'Ukaguzi na Usimamizi wa Mzinga', 'text', 30,
$$## Hive Inspection and Management

Regular hive inspection helps you monitor colony health, prevent problems, and manage for maximum honey production.

### Before Inspection

**Protective Gear:**
- Bee suit or jacket with veil
- Gloves (leather or rubber)
- Closed shoes or boots
- Light colored clothing

**Equipment:**
- Smoker with fuel (dry grass, wood chips)
- Hive tool
- Notebook for records

**When to Inspect:**
- Warm, sunny days
- Mid-morning to mid-afternoon
- Avoid cold, rainy, or windy days
- Every 2-4 weeks during active season

### Inspection Steps

**1. Approach Calmly**
- Move slowly
- Stand to side, not in front of entrance
- Light smoker

**2. Smoke Application**
- Few puffs at entrance
- Wait 30 seconds
- Smoke calms bees

**3. Open Hive**
- Remove cover gently
- Apply smoke if needed
- Work from one side

**4. Inspect Frames/Bars**
- Lift gently, avoid crushing bees
- Hold over hive (queen may fall)
- Return in same position

**5. What to Look For**

| Check | Healthy Sign | Problem Sign |
|-------|--------------|--------------|
| Queen | Eggs present | No eggs >2 weeks |
| Brood | Solid pattern, healthy larvae | Spotty pattern, dead brood |
| Population | Strong numbers | Declining numbers |
| Food stores | Honey and pollen | Empty cells |
| Pests | None or few | Many beetles, moths |

**6. Close Carefully**
- Return frames gently
- Do not crush bees
- Replace cover

### Seasonal Management

**Build-up Season (before flowering):**
- Check food stores
- Feed if low
- Prevent swarming

**Honey Flow:**
- Add supers as needed
- Check for space
- Monitor for swarming

**Harvesting Season:**
- Remove ripe honey
- Leave enough for bees
- Process and store

**Dearth Period:**
- Reduce inspections
- Consider feeding
- Protect from pests

### Record Keeping

For each hive, note:
- Date of inspection
- Queen presence (eggs)
- Strength (number of frames covered)
- Food stores
- Health observations
- Actions taken

### Tips for Nakuru

- Learn bee behavior from experience
- Work gently - calm bees are easier to manage
- Get training before starting
- Start with fewer hives to learn
- Join local beekeeping groups
$$,
'HIVE INSPECTION: Wear protection, use smoker. Check for eggs (queen), brood pattern, food stores, pests. Every 2-4 weeks in active season. Record everything. Work gently, bees stay calm.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888006', '88888888-8888-8888-8888-888888888802', 3,
'Bee Health and Pest Control', 'Afya ya Nyuki na Kudhibiti Wadudu', 'text', 25,
$$## Bee Health and Pest Control

Healthy colonies are productive colonies. Learn to recognize and manage common bee health problems.

### Common Bee Pests

**1. Wax Moths**
- Larvae tunnel through comb
- Destroy stored comb
- Worse in weak colonies

*Control:*
- Maintain strong colonies
- Remove old, dark comb
- Store equipment properly

**2. Small Hive Beetles**
- Adults and larvae damage comb
- Make honey ferment
- Serious in tropics

*Control:*
- Strong colonies resist
- Use beetle traps
- Keep hive clean

**3. Ants**
- Raid hives for honey
- Stress bees
- Can cause abandonment

*Control:*
- Ant-proof stands (grease, water moat)
- Keep grass short around hives
- Seal cracks in hives

**4. Varroa Mites**
- Parasitic mites on bees
- Present in Kenya
- Weakens colonies

*Control:*
- Monitor mite levels
- Use approved treatments
- Maintain strong colonies

### Diseases

**1. American Foulbrood (AFB)**
- Bacterial disease of brood
- Very serious
- Rope test: decaying larvae stretches

*Action:* Burn infected equipment, report to authorities

**2. European Foulbrood**
- Bacterial, less serious than AFB
- Affects young larvae

*Action:* Requeen, boost colony

**3. Nosema**
- Gut disease of adult bees
- Causes dysentery
- Worse in cool, damp conditions

*Control:* Good ventilation, strong colonies

### Colony Collapse Factors

**Possible causes:**
- Pesticide exposure
- Poor nutrition
- Diseases
- Parasites
- Stress

**Prevention:**
- Avoid pesticide areas
- Ensure year-round forage
- Regular inspections
- Good management

### Healthy Colony Signs

- Active at entrance
- Bees flying in with pollen
- Calm behavior
- Good brood pattern
- Increasing population

### When to Worry

- Few bees flying
- Many dead bees at entrance
- Aggressive behavior change
- Bad smell from hive
- Declining population

### Tips

- Prevention better than cure
- Strong colonies resist most problems
- Regular inspection catches problems early
- Connect with experienced keepers
- Report unusual problems
$$,
'BEE HEALTH: Main pests - wax moths, beetles, ants. Use ant-proof stands! Watch for diseases (bad smell, dead brood). Strong colonies resist problems. Avoid pesticide areas. Regular inspection is key.');

-- Module 3: Harvesting and Marketing
INSERT INTO modules (id, course_id, order_index, title_en, title_sw, description_en) VALUES
('88888888-8888-8888-8888-888888888803', '88888888-8888-8888-8888-888888888888', 3,
'Harvesting and Marketing Honey', 'Uvunaji na Masoko ya Asali',
'Harvest quality honey and market for best returns.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888007', '88888888-8888-8888-8888-888888888803', 1,
'Harvesting Honey', 'Kuvuna Asali', 'text', 25,
$$## Harvesting Honey

Proper harvesting ensures quality honey and keeps colonies productive for future harvests.

### When to Harvest

**Indicators of Readiness:**
- Combs are capped (sealed with wax)
- At least 75% of cells capped
- After main flowering period
- Hive feels heavy

**In Nakuru:**
- Main harvest: After major flowering (varies by area)
- Sometimes two harvests per year
- Leave enough for bees

### Harvesting Steps

**1. Preparation**
- Wear full protective gear
- Have all equipment ready
- Harvest in evening or early morning
- Avoid rainy days

**2. Smoking**
- Smoke entrance
- Wait for bees to fill with honey (calms them)
- Do not over-smoke (affects honey flavor)

**3. Selecting Combs**
- Choose fully capped combs
- Leave brood combs (with bee larvae)
- Leave some honey for bees (5-10 kg)
- Mark or know your honey frames

**4. Removing Bees**
- Shake or brush bees off gently
- Use bee escape boards (if available)
- Return bees to hive

**5. Transport**
- Place combs in clean containers
- Cover to prevent robbing
- Process soon after harvest

### Honey Processing

**1. Uncapping**
- Remove wax cappings from cells
- Use heated knife or fork
- Save wax for processing

**2. Extraction**

*For Langstroth:*
- Use centrifugal extractor
- Spins honey from frames
- Frames reused by bees

*For Top Bar:*
- Crush and strain method
- Cut comb, crush
- Strain through cloth

**3. Straining**
- Remove wax particles
- Use food-grade strainer
- Multiple passes for clarity

**4. Settling**
- Let stand in container
- Air bubbles rise
- Skim foam from top

**5. Bottling**
- Use clean, dry containers
- Glass or food-grade plastic
- Label properly

### Quality Honey

**Characteristics:**
- Clear or naturally cloudy
- Sweet aroma
- Moisture below 20%
- No fermentation signs
- Clean taste

### Leave Enough for Bees

A colony needs honey for:
- Brood rearing
- Daily energy
- Dearth periods

Leave at least:
- 5-10 kg for colony survival
- More in areas with long dearth
$$,
'HARVEST HONEY when 75%+ cells are capped. Smoke gently, remove honey frames, leave brood. Crush-and-strain for KTBH or use extractor for Langstroth. LEAVE 5-10 kg for bees! Store in clean, dry containers.');

INSERT INTO lessons (id, module_id, order_index, title_en, title_sw, content_type, estimated_minutes, content_en, whatsapp_content_en) VALUES
('88888888-8888-8888-8888-888888888008', '88888888-8888-8888-8888-888888888803', 2,
'Marketing Honey and Bee Products', 'Kuuza Asali na Bidhaa za Nyuki', 'text', 25,
$$## Marketing Honey and Bee Products

With good marketing, honey can be very profitable. Understand your products and markets for best returns.

### Honey Markets

**1. Local Retail**
- Direct to consumers
- Highest prices (KES 800-1,500/kg)
- Small volumes
- Build customer base

**2. Shops and Supermarkets**
- Requires good packaging
- Consistent supply needed
- May need certification
- Moderate prices

**3. Wholesale/Bulk**
- Lower prices
- Large volumes
- Regular buyers
- Lower marketing effort

**4. Export**
- Premium prices
- High quality required
- Certification essential
- Through aggregators

### Pricing Your Honey

**Factors to Consider:**
- Production costs
- Quality level
- Packaging investment
- Market prices

**Price Range (Nakuru 2024):**
- Bulk/unpackaged: KES 600-800/kg
- Retail (basic packaging): KES 800-1,200/kg
- Premium (good packaging): KES 1,200-1,500/kg
- Specialty (mono-floral): KES 1,500-2,000/kg

### Packaging and Presentation

**Container Options:**
- Glass jars (premium)
- Plastic containers (economical)
- Squeeze bottles (convenient)

**Labeling:**
- Product name
- Net weight
- Producer details
- Production date
- Best before date

**Branding:**
- Create memorable brand
- Consistent appearance
- Story about your honey

### Other Bee Products

**Beeswax:**
- From cappings and old comb
- Melt, filter, mold
- Sell to cosmetic makers, crafts
- Price: KES 300-500/kg

**Propolis:**
- Bee glue collected from hives
- Medicinal uses
- Growing market
- Price: KES 2,000-4,000/kg

**Pollen:**
- Collected with pollen trap
- Nutritional supplement
- Requires drying
- Premium prices

### Building Your Honey Business

1. Start with quality product
2. Package attractively
3. Build customer relationships
4. Get testimonials
5. Consider certification (KEBS)
6. Explore multiple channels
7. Join beekeeping associations

### Tips for Nakuru

- Local market prefers dark, strong honey
- Premium market wants light, mild honey
- Festivals and markets are good sales venues
- Hotels and restaurants buy regularly
- Health shops value pure honey
$$,
'MARKETING HONEY: Retail KES 800-1,500/kg. Package well - glass jars look premium. Label properly. Also sell beeswax (KES 300-500/kg), propolis (KES 2,000-4,000/kg). Build customer relationships. Consider KEBS certification.');

-- Quiz for Beekeeping Course
INSERT INTO quizzes (id, lesson_id, passing_score, max_attempts) VALUES
('88888888-8888-8888-8888-888888888901', '88888888-8888-8888-8888-888888888008', 70, 3);

INSERT INTO quiz_questions (quiz_id, order_index, question_en, options, correct_answer_index, explanation_en) VALUES
('88888888-8888-8888-8888-888888888901', 1,
'What is the recommended yield potential per hive per year for a Langstroth hive?',
'["5-10 kg", "15-30 kg", "50-100 kg", "100-150 kg"]',
1, 'A well-managed Langstroth hive can yield 15-30 kg of honey per year.'),

('88888888-8888-8888-8888-888888888901', 2,
'What percentage of comb cells should be capped before harvesting honey?',
'["25%", "50%", "75% or more", "100%"]',
2, 'Honey should be harvested when at least 75% of cells are capped to ensure proper moisture content.'),

('88888888-8888-8888-8888-888888888901', 3,
'What is the main purpose of using a smoker during hive inspection?',
'["To kill bees", "To calm bees by making them consume honey", "To improve honey flavor", "To attract more bees"]',
1, 'Smoke triggers bees to consume honey (preparing for potential fire) which calms them and makes them less defensive.'),

('88888888-8888-8888-8888-888888888901', 4,
'How much honey should you leave for the bee colony after harvesting?',
'["None, take all", "1-2 kg", "5-10 kg", "30-50 kg"]',
2, 'Always leave 5-10 kg of honey for the colony to survive, especially during periods when flowers are scarce.');

-- =====================================================
-- CREATE FUNCTION TO UPDATE TIMESTAMPS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for courses table
DROP TRIGGER IF EXISTS update_courses_updated_at ON courses;
CREATE TRIGGER update_courses_updated_at
    BEFORE UPDATE ON courses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================

-- Summary:
-- - 7 tables created (courses, modules, lessons, quizzes, quiz_questions, enrollments, lesson_completions)
-- - 8 comprehensive courses with 69 lessons total
-- - 32 quiz questions across all courses
-- - Proper indexes for query performance
-- - Timestamp trigger for updated_at


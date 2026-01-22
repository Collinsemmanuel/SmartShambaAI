# ShamabSmart Implementation TODO

## Overview
This is your step-by-step implementation guide, with special focus on data collection and vectorization for Pinecone.

---

## Phase 0: Pre-Hackathon Setup (Days -3 to -1)

### Environment Setup

- [ ] **Create Accounts & Get API Keys**
  - [ ] OpenAI API key (GPT-4 + embeddings)
  - [ ] Supabase account + project
  - [ ] Pinecone account (free tier)
  - [ ] n8n Cloud account (or self-host)
  - [ ] Telegram Bot via @BotFather
  - [ ] GitHub repo

- [ ] **Install Development Tools**
  ```bash
  # Node.js & npm (if not installed)
  brew install node  # Mac
  # or download from nodejs.org
  
  # Install n8n CLI (optional for local testing)
  npm install -g n8n
  
  # Install Claude Desktop (for MCP servers)
  # Download from claude.ai/download
  
  # Install PostgreSQL (for local dev)
  brew install postgresql
  ```

- [ ] **Create Project Structure**
  ```bash
  mkdir shamabsmart && cd shamabsmart
  
  mkdir -p data/{indigenous-knowledge,crops,climate,lms-modules,processed}
  mkdir -p workflows/{telegram,whatsapp,admin}
  mkdir -p scripts/{vectorization,data-prep,testing}
  mkdir -p config
  mkdir -p docs
  mkdir -p mcp-servers
  
  # Initialize Git
  git init
  echo "node_modules/
.env
*.log
.DS_Store
data/processed/*.json" > .gitignore
  
  # Initialize npm
  npm init -y
  ```

- [ ] **Install Dependencies**
  ```bash
  npm install --save \
    @pinecone-database/pinecone \
    @supabase/supabase-js \
    openai \
    telegraf \
    axios \
    dotenv
  
  npm install --save-dev \
    @types/node \
    eslint \
    prettier
  ```

- [ ] **Set Up Environment Variables**
  ```bash
  # Create .env file
  cat > .env << 'EOF'
  # OpenAI
  OPENAI_API_KEY=sk-your-key
  
  # Supabase
  SUPABASE_URL=https://xxxxx.supabase.co
  SUPABASE_SERVICE_ROLE_KEY=your-key
  SUPABASE_ANON_KEY=your-key
  
  # Pinecone
  PINECONE_API_KEY=your-key
  PINECONE_ENVIRONMENT=us-east-1-aws
  PINECONE_INDEX_NAME=shamab-knowledge
  
  # Telegram
  TELEGRAM_BOT_TOKEN=123456:ABC-DEF
  
  # n8n
  N8N_API_URL=https://your-n8n.app.n8n.cloud/api/v1
  N8N_API_KEY=your-key
  EOF
  ```

### Database Setup (Supabase)

- [ ] **Create Supabase Tables**
  
  Create file: `scripts/setup-database.sql`
  
  ```sql
  -- Users table
  CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100),
    ward VARCHAR(100),
    sub_county VARCHAR(100),
    language VARCHAR(10) DEFAULT 'en',
    role VARCHAR(20) DEFAULT 'farmer',
    created_at TIMESTAMP DEFAULT NOW(),
    last_active TIMESTAMP DEFAULT NOW()
  );
  
  -- Conversations table
  CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    messages JSONB NOT NULL,
    context JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
  
  -- Indigenous knowledge table
  CREATE TABLE indigenous_knowledge (
    id VARCHAR(50) PRIMARY KEY,
    title_english VARCHAR(200) NOT NULL,
    title_swahili VARCHAR(200),
    title_kikuyu VARCHAR(200),
    description TEXT NOT NULL,
    crops VARCHAR(50)[] NOT NULL,
    season VARCHAR(20),
    materials_needed TEXT[],
    steps TEXT[] NOT NULL,
    expected_results TEXT,
    warnings TEXT,
    source_name VARCHAR(100),
    source_location VARCHAR(100),
    source_date DATE,
    validation_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
  
  -- Learning progress table
  CREATE TABLE learning_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    course_id VARCHAR(50) NOT NULL,
    module_id VARCHAR(50) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    score INTEGER,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
  );
  
  -- Market prices table
  CREATE TABLE market_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_name VARCHAR(50) NOT NULL,
    location VARCHAR(100) NOT NULL,
    price_per_kg DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'KES',
    date DATE NOT NULL,
    source VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
  );
  
  -- Create indexes
  CREATE INDEX idx_conversations_user_id ON conversations(user_id);
  CREATE INDEX idx_conversations_created_at ON conversations(created_at DESC);
  CREATE INDEX idx_indigenous_knowledge_crops ON indigenous_knowledge USING GIN(crops);
  CREATE INDEX idx_learning_progress_user_id ON learning_progress(user_id);
  CREATE INDEX idx_market_prices_crop_date ON market_prices(crop_name, date DESC);
  
  -- Enable Row Level Security
  ALTER TABLE users ENABLE ROW LEVEL SECURITY;
  ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
  ALTER TABLE learning_progress ENABLE ROW LEVEL SECURITY;
  
  -- RLS Policies
  CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);
  
  CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);
  
  CREATE POLICY "Users can view own conversations" ON conversations
    FOR SELECT USING (auth.uid() = user_id);
  
  CREATE POLICY "Users can insert own conversations" ON conversations
    FOR INSERT WITH CHECK (auth.uid() = user_id);
  ```

- [ ] **Run Database Setup**
  ```bash
  # Copy SQL to Supabase SQL Editor and execute
  # Or use Supabase CLI:
  supabase db push
  ```

---

## Phase 1: Data Collection & Preparation (CRITICAL)

This is the most important phase - your AI is only as good as your data!

### Indigenous Knowledge Collection

**Goal:** Document 10+ indigenous practices for MVP, 50+ post-hackathon

#### Template for Data Collection

Create: `data/templates/itk-practice-template.json`

```json
{
  "id": "itk_001",
  "title_english": "Wood Ash for Pest Control",
  "title_swahili": "Majivu ya Miti Kudhibiti Wadudu",
  "title_kikuyu": "",
  "description": "Traditional method using wood ash mixed with water to control aphids and whiteflies on vegetables",
  "crops": ["tomato", "kale", "cabbage", "spinach"],
  "season": "all_year",
  "materials_needed": [
    "Wood ash (2 cups)",
    "Water (5 liters)",
    "Spray bottle or traditional sprayer",
    "Straining cloth"
  ],
  "steps": [
    "Collect fresh wood ash from fireplace or cooking stove",
    "Mix 2 cups of wood ash with 5 liters of water",
    "Let the mixture sit for 2-3 hours, stirring occasionally",
    "Strain through cloth to remove large particles",
    "Pour into spray bottle",
    "Spray on affected plants early morning or late evening",
    "Focus on undersides of leaves where pests hide",
    "Repeat every 3-4 days until pests are gone"
  ],
  "expected_results": "Visible reduction in pest population within 5-7 days. Safe for beneficial insects. Can be used as preventive measure.",
  "warnings": "Avoid spraying during hot sun to prevent leaf burn. Do not use on very young seedlings. Test on small area first.",
  "source_name": "Mama Wanjiku Kamau",
  "source_location": "Naivasha Ward, Nakuru County",
  "source_date": "2025-01-15",
  "validation_status": "validated",
  "validation_notes": "Confirmed effective by agronomist. Common practice across Central Kenya."
}
```

#### Data Collection Tasks

- [ ] **Priority Indigenous Practices to Document (MVP - 10 practices)**
  
  1. [ ] Wood ash pest control (tomatoes, kale)
  2. [ ] Banana stem liquid fertilizer
  3. [ ] Companion planting: Maize + beans + pumpkin
  4. [ ] Traditional seed storage using ash
  5. [ ] Neem leaf extract for pests
  6. [ ] Crop rotation patterns (4-season cycle)
  7. [ ] Natural mulching with dried grass
  8. [ ] Moon phase planting calendar
  9. [ ] Garlic-chili spray for caterpillars
  10. [ ] Water harvesting with zai pits
  
- [ ] **Where to Get This Knowledge**
  
  - [ ] Interview 5+ community elders
  - [ ] Contact Ward Climate Change Committees
  - [ ] Review TAJI Fanisi eco-club documentation
  - [ ] Consult with local extension officers
  - [ ] Document practices from farmer groups
  - [ ] Search KALRO publications
  - [ ] Check FAO indigenous knowledge database

- [ ] **Field Data Collection Process**
  
  1. [ ] Create Google Form with ITK template fields
  2. [ ] Share with field team / volunteers
  3. [ ] Schedule elder interviews (record with permission)
  4. [ ] Take photos of practices (with consent)
  5. [ ] Get validation from agronomist
  6. [ ] Translate to Swahili + Kikuyu
  7. [ ] Save to `data/indigenous-knowledge/itk_NNN.json`

### Crop-Specific Guides

Create: `data/crops/[crop-name].json`

**Priority Crops for MVP (5):**

- [ ] **Maize** (`data/crops/maize.json`)
  ```json
  {
    "crop_id": "maize",
    "common_name": "Maize",
    "swahili_name": "Mahindi",
    "kikuyu_name": "Mbembe",
    "varieties_for_nakuru": [
      {
        "name": "H614",
        "type": "Hybrid",
        "maturity_days": 105,
        "yield_per_acre": "25-30 bags",
        "drought_tolerance": "medium"
      },
      {
        "name": "DK8031",
        "type": "Hybrid",
        "maturity_days": 120,
        "yield_per_acre": "30-35 bags",
        "drought_tolerance": "high"
      }
    ],
    "planting_calendar": {
      "long_rains": {
        "planting_window": "March 15 - April 30",
        "harvesting_window": "August - September"
      },
      "short_rains": {
        "planting_window": "October 15 - November 30",
        "harvesting_window": "March - April"
      }
    },
    "common_pests": [
      {
        "pest": "Fall Armyworm",
        "symptoms": "Holes in leaves, destroyed whorls",
        "indigenous_control": ["itk_009", "itk_011"],
        "chemical_control": "Apply Tracer 120 SC"
      }
    ],
    "seed_saving": {
      "selection": "Choose healthy plants with 2 cobs, select middle cobs",
      "drying": "Hang cobs in dry, ventilated area for 4-6 weeks",
      "storage": "Remove kernels, mix with ash, store in airtight container",
      "viability": "18-24 months"
    }
  }
  ```

- [ ] **Tomatoes** (`data/crops/tomato.json`)
- [ ] **Beans** (`data/crops/beans.json`)
- [ ] **Kale** (`data/crops/kale.json`)
- [ ] **Onions** (`data/crops/onion.json`)

### Climate & Seasonal Data

Create: `data/climate/nakuru-calendar.json`

```json
{
  "region": "Nakuru County",
  "sub_regions": {
    "naivasha": {
      "elevation": "1890m",
      "rainfall_pattern": "bimodal",
      "long_rains": {
        "start": "March",
        "peak": "April",
        "end": "May",
        "avg_rainfall_mm": 600
      },
      "short_rains": {
        "start": "October",
        "peak": "November",
        "end": "December",
        "avg_rainfall_mm": 400
      },
      "dry_seasons": {
        "long_dry": "June - September",
        "short_dry": "January - February"
      },
      "frost_risk": {
        "months": ["June", "July"],
        "affected_crops": ["tomatoes", "beans", "potatoes"]
      }
    }
  },
  "planting_recommendations": {
    "long_rains_crops": ["maize", "beans", "potatoes"],
    "short_rains_crops": ["beans", "peas", "vegetables"],
    "perennial_planting": ["fruit trees: August-October"]
  }
}
```

---

## Phase 2: Data Vectorization for Pinecone

### Understanding Vectorization

**What is it?**
Converting text into numerical vectors (embeddings) that capture semantic meaning, allowing AI to find similar content.

**Why Pinecone?**
- Fast semantic search
- Metadata filtering
- Scales to millions of vectors
- Works perfectly with OpenAI embeddings

### Step-by-Step Vectorization Process

#### Step 1: Prepare Text for Embedding

Create: `scripts/vectorization/prepare-itk-data.js`

```javascript
require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Read all ITK files
const itkDir = path.join(__dirname, '../../data/indigenous-knowledge');
const files = fs.readdirSync(itkDir).filter(f => f.endsWith('.json'));

const itkData = [];

files.forEach(file => {
  const data = JSON.parse(fs.readFileSync(path.join(itkDir, file), 'utf-8'));
  
  // Create embedding-ready text
  // This is CRITICAL - how you structure this affects search quality
  const embeddingText = `
Title: ${data.title_english}
Swahili: ${data.title_swahili || ''}
Description: ${data.description}
Crops: ${data.crops.join(', ')}
Season: ${data.season}
Steps: ${data.steps.join(' ')}
Expected Results: ${data.expected_results}
  `.trim();
  
  itkData.push({
    id: data.id,
    text: embeddingText,
    metadata: {
      title_en: data.title_english,
      title_sw: data.title_swahili,
      crops: data.crops,
      season: data.season,
      source: data.source_name,
      location: data.source_location,
      type: 'indigenous_knowledge'
    }
  });
});

// Save prepared data
fs.writeFileSync(
  path.join(__dirname, '../../data/processed/itk-for-embedding.json'),
  JSON.stringify(itkData, null, 2)
);

console.log(`Prepared ${itkData.length} ITK practices for embedding`);
```

Run:
```bash
node scripts/vectorization/prepare-itk-data.js
```

#### Step 2: Generate Embeddings

Create: `scripts/vectorization/generate-embeddings.js`

```javascript
require('dotenv').config();
const fs = require('fs');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function generateEmbeddings() {
  // Load prepared data
  const data = JSON.parse(
    fs.readFileSync('data/processed/itk-for-embedding.json', 'utf-8')
  );
  
  const embeddedData = [];
  
  // Process in batches to avoid rate limits
  const batchSize = 10;
  
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    console.log(`Processing batch ${i / batchSize + 1}...`);
    
    const embeddings = await openai.embeddings.create({
      model: 'text-embedding-3-small', // 1536 dimensions, fast, cheap
      input: batch.map(item => item.text),
      encoding_format: 'float'
    });
    
    // Combine embeddings with metadata
    batch.forEach((item, idx) => {
      embeddedData.push({
        id: item.id,
        values: embeddings.data[idx].embedding,
        metadata: item.metadata
      });
    });
    
    // Rate limit pause
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Save embedded data
  fs.writeFileSync(
    'data/processed/itk-embedded.json',
    JSON.stringify(embeddedData, null, 2)
  );
  
  console.log(`Generated embeddings for ${embeddedData.length} items`);
  console.log(`Ready to upload to Pinecone!`);
}

generateEmbeddings().catch(console.error);
```

Run:
```bash
node scripts/vectorization/generate-embeddings.js
```

#### Step 3: Create Pinecone Index

Create: `scripts/vectorization/setup-pinecone.js`

```javascript
require('dotenv').config();
const { Pinecone } = require('@pinecone-database/pinecone');

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
});

async function setupIndex() {
  const indexName = process.env.PINECONE_INDEX_NAME;
  
  try {
    // Check if index exists
    const indexes = await pinecone.listIndexes();
    const exists = indexes.indexes?.some(idx => idx.name === indexName);
    
    if (!exists) {
      console.log(`Creating index: ${indexName}...`);
      
      await pinecone.createIndex({
        name: indexName,
        dimension: 1536, // text-embedding-3-small
        metric: 'cosine', // Best for semantic similarity
        spec: {
          serverless: {
            cloud: 'aws',
            region: 'us-east-1'
          }
        }
      });
      
      console.log('Waiting for index to be ready...');
      // Wait for index to initialize
      await new Promise(resolve => setTimeout(resolve, 60000));
    }
    
    // Get index stats
    const index = pinecone.index(indexName);
    const stats = await index.describeIndexStats();
    
    console.log('Index stats:', stats);
    console.log('✅ Pinecone index is ready!');
    
  } catch (error) {
    console.error('Error setting up Pinecone:', error);
  }
}

setupIndex();
```

Run:
```bash
node scripts/vectorization/setup-pinecone.js
```

#### Step 4: Upload Vectors to Pinecone

Create: `scripts/vectorization/upload-to-pinecone.js`

```javascript
require('dotenv').config();
const fs = require('fs');
const { Pinecone } = require('@pinecone-database/pinecone');

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
});

async function uploadVectors() {
  const indexName = process.env.PINECONE_INDEX_NAME;
  const index = pinecone.index(indexName);
  
  // Load embedded data
  const vectors = JSON.parse(
    fs.readFileSync('data/processed/itk-embedded.json', 'utf-8')
  );
  
  console.log(`Uploading ${vectors.length} vectors to Pinecone...`);
  
  // Upload in batches (Pinecone limit: 100 vectors per upsert)
  const batchSize = 100;
  
  for (let i = 0; i < vectors.length; i += batchSize) {
    const batch = vectors.slice(i, i + batchSize);
    
    await index.upsert(batch);
    
    console.log(`Uploaded batch ${Math.floor(i / batchSize) + 1}`);
  }
  
  // Verify upload
  const stats = await index.describeIndexStats();
  console.log('\n✅ Upload complete!');
  console.log('Index stats:', stats);
}

uploadVectors().catch(console.error);
```

Run:
```bash
node scripts/vectorization/upload-to-pinecone.js
```

#### Step 5: Test Vector Search

Create: `scripts/vectorization/test-search.js`

```javascript
require('dotenv').config();
const { Pinecone } = require('@pinecone-database/pinecone');
const OpenAI = require('openai');

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function testSearch(query) {
  console.log(`\n🔍 Searching for: "${query}"\n`);
  
  // 1. Generate query embedding
  const embedding = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: query
  });
  
  // 2. Search Pinecone
  const index = pinecone.index(process.env.PINECONE_INDEX_NAME);
  
  const results = await index.query({
    vector: embedding.data[0].embedding,
    topK: 3,
    includeMetadata: true
  });
  
  // 3. Display results
  results.matches.forEach((match, idx) => {
    console.log(`Result ${idx + 1}:`);
    console.log(`  Score: ${match.score.toFixed(4)}`);
    console.log(`  Title: ${match.metadata.title_en}`);
    console.log(`  Crops: ${match.metadata.crops.join(', ')}`);
    console.log(`  Season: ${match.metadata.season}`);
    console.log('');
  });
}

// Test queries
(async () => {
  await testSearch('How to control pests on tomatoes naturally?');
  await testSearch('Best way to store maize seeds');
  await testSearch('Natural fertilizer for kale');
})();
```

Run:
```bash
node scripts/vectorization/test-search.js
```

**Expected Output:**
```
🔍 Searching for: "How to control pests on tomatoes naturally?"

Result 1:
  Score: 0.8765
  Title: Wood Ash for Pest Control
  Crops: tomato, kale, cabbage, spinach
  Season: all_year

Result 2:
  Score: 0.8321
  Title: Garlic-Chili Spray for Caterpillars
  Crops: tomato, cabbage, kale
  Season: all_year

Result 3:
  Score: 0.7892
  Title: Neem Leaf Extract for Pests
  Crops: tomato, beans, vegetables
  Season: all_year
```

---

## Phase 3: n8n Workflow Development

### Create Telegram Message Handler Workflow

#### Workflow Structure

**Nodes:**
1. Webhook (Telegram input)
2. Extract Data (user info, message)
3. Get User Profile (Supabase)
4. Generate Query Embedding (OpenAI)
5. Search Knowledge Base (Pinecone)
6. Generate AI Response (OpenAI Chat)
7. Send Reply (Telegram)
8. Log Conversation (Supabase)

#### Step-by-Step n8n Setup

- [ ] **Create Workflow in n8n**
  
  1. Log in to n8n Cloud
  2. Create new workflow: "Telegram Message Handler"
  3. Add nodes as below

- [ ] **Node 1: Webhook Trigger**
  
  - Type: Webhook
  - Method: POST
  - Path: /telegram-webhook
  - Response: Immediately (don't wait for workflow)

- [ ] **Node 2: Extract User Data**
  
  - Type: Function
  - Code:
    ```javascript
    const message = $input.item.json.message;
    
    return {
      json: {
        telegram_id: message.from.id,
        username: message.from.username,
        text: message.text,
        chat_id: message.chat.id
      }
    };
    ```

- [ ] **Node 3: Get User Profile (Supabase)**
  
  - Type: HTTP Request
  - Method: GET
  - URL: `{{$env.SUPABASE_URL}}/rest/v1/users?telegram_id=eq.{{$json.telegram_id}}`
  - Headers:
    - apikey: `{{$env.SUPABASE_ANON_KEY}}`
    - Authorization: `Bearer {{$env.SUPABASE_ANON_KEY}}`

- [ ] **Node 4: Generate Query Embedding (OpenAI)**
  
  - Type: HTTP Request
  - Method: POST
  - URL: `https://api.openai.com/v1/embeddings`
  - Headers:
    - Authorization: `Bearer {{$env.OPENAI_API_KEY}}`
  - Body:
    ```json
    {
      "model": "text-embedding-3-small",
      "input": "{{$json.text}}"
    }
    ```

- [ ] **Node 5: Query Pinecone**
  
  - Type: HTTP Request
  - Method: POST
  - URL: `https://{{$env.PINECONE_INDEX_NAME}}-{{$env.PINECONE_PROJECT_ID}}.svc.{{$env.PINECONE_ENVIRONMENT}}.pinecone.io/query`
  - Headers:
    - Api-Key: `{{$env.PINECONE_API_KEY}}`
  - Body:
    ```json
    {
      "vector": {{$json.data[0].embedding}},
      "topK": 3,
      "includeMetadata": true
    }
    ```

- [ ] **Node 6: Generate AI Response (OpenAI Chat)**
  
  - Type: HTTP Request
  - Method: POST
  - URL: `https://api.openai.com/v1/chat/completions`
  - Body:
    ```json
    {
      "model": "gpt-4-turbo-preview",
      "messages": [
        {
          "role": "system",
          "content": "You are ShamabSmart, an agricultural advisor for Nakuru County farmers. Provide practical, localized advice using indigenous knowledge."
        },
        {
          "role": "user",
          "content": "User location: {{$node["Get User Profile"].json[0].ward}}\nUser question: {{$json.text}}\n\nRelevant knowledge:\n{{$node["Query Pinecone"].json.matches[0].metadata.title_en}}: {{$node["Query Pinecone"].json.matches[0].metadata.description}}"
        }
      ],
      "temperature": 0.7
    }
    ```

- [ ] **Node 7: Send Telegram Reply**
  
  - Type: HTTP Request
  - Method: POST
  - URL: `https://api.telegram.org/bot{{$env.TELEGRAM_BOT_TOKEN}}/sendMessage`
  - Body:
    ```json
    {
      "chat_id": "{{$json.chat_id}}",
      "text": "{{$node["Generate AI Response"].json.choices[0].message.content}}",
      "parse_mode": "Markdown"
    }
    ```

- [ ] **Node 8: Log Conversation (Supabase)**
  
  - Type: HTTP Request
  - Method: POST
  - URL: `{{$env.SUPABASE_URL}}/rest/v1/conversations`
  - Headers:
    - apikey: `{{$env.SUPABASE_ANON_KEY}}`
    - Content-Type: application/json
  - Body:
    ```json
    {
      "user_id": "{{$node["Get User Profile"].json[0].id}}",
      "messages": {
        "user": "{{$json.text}}",
        "assistant": "{{$node["Generate AI Response"].json.choices[0].message.content}}"
      },
      "context": {
        "knowledge_used": [
          "{{$node["Query Pinecone"].json.matches[0].metadata.title_en}}"
        ]
      }
    }
    ```

- [ ] **Test Workflow**
  - Use n8n's "Execute Workflow" button
  - Send test message via Telegram
  - Check logs for errors

---

## Phase 4: System Prompt Engineering

Now let me create the final system prompt in a separate artifact...

---

## Hackathon Day Checklist

### Morning (Hour 0-2)

- [ ] Team standup
- [ ] Verify all services running
- [ ] Test Telegram bot responds
- [ ] Confirm Pinecone has data
- [ ] Review demo script

### Midday (Hour 3-5)

- [ ] Build core workflow
- [ ] Test with 10 sample queries
- [ ] Fix critical bugs
- [ ] Prepare demo scenarios

### Afternoon (Hour 6-7)

- [ ] Polish UI/UX
- [ ] Create slide deck
- [ ] Rehearse demo
- [ ] Document code

### Demo Time (Hour 8)

- [ ] Present problem & solution
- [ ] Live demo
- [ ] Show impact potential
- [ ] Q&A

---

## Post-Hackathon Priorities

### Week 1
- [ ] Deploy to production
- [ ] Onboard 20 beta testers
- [ ] Collect feedback
- [ ] Fix reported bugs

### Week 2-4
- [ ] Add 20 more ITK practices
- [ ] Create 3 LMS modules
- [ ] Integrate WhatsApp
- [ ] Build web dashboard

### Month 2-3
- [ ] Scale to 500 users
- [ ] Partner with cooperatives
- [ ] Add market prices feature
- [ ] Measure impact metrics

---

This TODO provides your complete implementation roadmap. Follow it step by step! 🚀

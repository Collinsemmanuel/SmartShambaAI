# MCP Servers & Development Integrations - ShamabSmart

## Overview

This document outlines the MCP (Model Context Protocol) servers and development tools integrations for the ShamabSmart project. These tools will accelerate development by allowing Claude to directly interact with your development stack.

---

## Core MCP Servers Needed

### 1. Supabase MCP Server

**Purpose:** Direct database operations, schema management, queries

**Capabilities:**
- Execute SQL queries
- View table schemas
- Manage Row Level Security policies
- Access Storage buckets
- Monitor real-time subscriptions

**Setup:**

```bash
# Install Supabase MCP server
npm install -g @modelcontextprotocol/server-supabase

# Configure in Claude Desktop config
# Location: ~/Library/Application Support/Claude/claude_desktop_config.json (Mac)
# or %APPDATA%\Claude\claude_desktop_config.json (Windows)
```

**Configuration:**
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-supabase"
      ],
      "env": {
        "SUPABASE_URL": "https://your-project.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "your-service-role-key"
      }
    }
  }
}
```

**Usage Examples:**

```
Claude, using Supabase MCP:
- Show me all tables in the database
- Create users table with columns: id, phone, name, location, language, role
- Write a query to get the last 10 conversations for user_id = 123
- Add RLS policy to prevent users from seeing others' conversations
- Show me the schema for indigenous_knowledge table
```

**Key Operations:**
- `list_tables` - View all tables
- `execute_sql` - Run SQL queries
- `get_schema` - Get table structure
- `manage_rls` - Handle Row Level Security
- `storage_operations` - Manage files

---

### 2. Filesystem MCP Server

**Purpose:** Read/write files, manage project structure, handle data files

**Capabilities:**
- Read/write code files
- Manage data files (JSON, CSV for vectorization)
- Create directory structures
- Search across files

**Setup:**

```bash
# Built-in with Claude Desktop
# Just enable in config
```

**Configuration:**
```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/path/to/shamabsmart/project"
      ]
    }
  }
}
```

**Usage Examples:**

```
Claude, using filesystem:
- Create data/indigenous-knowledge/ folder structure
- Read data/crops/maize.json and help me format for vectorization
- Save this n8n workflow to workflows/telegram-bot.json
- Search all .js files for API key references
- Create config/.env.example with placeholder values
```

**Project Structure to Create:**
```
shamabsmart/
├── data/
│   ├── indigenous-knowledge/    # ITK practices for vectorization
│   ├── crops/                   # Crop-specific guides
│   ├── climate/                 # Seasonal calendars
│   └── lms-modules/             # Learning content
├── workflows/                   # n8n workflow exports
├── scripts/                     # Utility scripts
├── config/                      # Environment configs
├── docs/                        # Documentation
└── tests/                       # Test data/scenarios
```

---

### 3. GitHub MCP Server

**Purpose:** Version control, collaboration, code review

**Capabilities:**
- Create/update repos
- Manage branches
- Create pull requests
- Search code
- Manage issues

**Setup:**

```bash
npm install -g @modelcontextprotocol/server-github
```

**Configuration:**
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-github"
      ],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_your_token_here"
      }
    }
  }
}
```

**Usage Examples:**

```
Claude, using GitHub:
- Create repo shamabsmart/core
- Initialize with README and .gitignore for Node.js
- Create branch feature/telegram-bot
- Create issue: "Implement Pinecone vectorization for ITK data"
- Show me recent commits on main branch
```

---

### 4. PostgreSQL MCP Server (for Local Development)

**Purpose:** Local database testing before Supabase deployment

**Setup:**

```bash
npm install -g @modelcontextprotocol/server-postgres
```

**Configuration:**
```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres"
      ],
      "env": {
        "POSTGRES_CONNECTION_STRING": "postgresql://user:password@localhost:5432/shamabsmart_dev"
      }
    }
  }
}
```

**Usage Examples:**

```
Claude, using postgres:
- Create migration for adding indigenous_knowledge table
- Insert test data: 10 sample ITK practices
- Query to find all practices related to "maize" crop
- Explain this query plan and optimize it
```

---

## Custom MCP Servers for ShamabSmart

### 5. n8n Workflow MCP Server

**Purpose:** Manage n8n workflows programmatically

**Status:** Custom implementation needed

**What It Would Do:**
- Import/export workflows
- Activate/deactivate workflows
- View workflow execution logs
- Test workflows with sample data

**Implementation Plan:**

```javascript
// Custom n8n MCP server
// Location: shamabsmart/mcp-servers/n8n-server.js

const { createServer } = require('@modelcontextprotocol/sdk');
const axios = require('axios');

const N8N_API_URL = process.env.N8N_API_URL;
const N8N_API_KEY = process.env.N8N_API_KEY;

const server = createServer({
  name: "n8n-shamabsmart",
  version: "1.0.0",
  
  tools: [
    {
      name: "list_workflows",
      description: "List all n8n workflows",
      execute: async () => {
        const response = await axios.get(`${N8N_API_URL}/workflows`, {
          headers: { 'X-N8N-API-KEY': N8N_API_KEY }
        });
        return response.data;
      }
    },
    {
      name: "get_workflow",
      description: "Get workflow by ID",
      parameters: {
        id: { type: "string", description: "Workflow ID" }
      },
      execute: async ({ id }) => {
        const response = await axios.get(`${N8N_API_URL}/workflows/${id}`, {
          headers: { 'X-N8N-API-KEY': N8N_API_KEY }
        });
        return response.data;
      }
    },
    {
      name: "create_workflow",
      description: "Create new workflow",
      parameters: {
        name: { type: "string" },
        nodes: { type: "object" }
      },
      execute: async ({ name, nodes }) => {
        const response = await axios.post(`${N8N_API_URL}/workflows`, 
          { name, nodes },
          { headers: { 'X-N8N-API-KEY': N8N_API_KEY } }
        );
        return response.data;
      }
    }
  ]
});

server.listen(3001);
```

**Configuration:**
```json
{
  "mcpServers": {
    "n8n": {
      "command": "node",
      "args": ["mcp-servers/n8n-server.js"],
      "env": {
        "N8N_API_URL": "https://your-n8n-instance.com/api/v1",
        "N8N_API_KEY": "your-api-key"
      }
    }
  }
}
```

---

### 6. Pinecone MCP Server

**Purpose:** Vector database operations

**Status:** Custom implementation recommended

**Implementation:**

```javascript
// shamabsmart/mcp-servers/pinecone-server.js

const { createServer } = require('@modelcontextprotocol/sdk');
const { Pinecone } = require('@pinecone-database/pinecone');

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
});

const server = createServer({
  name: "pinecone-shamabsmart",
  version: "1.0.0",
  
  tools: [
    {
      name: "list_indexes",
      description: "List all Pinecone indexes",
      execute: async () => {
        return await pinecone.listIndexes();
      }
    },
    {
      name: "describe_index",
      description: "Get index details",
      parameters: {
        indexName: { type: "string" }
      },
      execute: async ({ indexName }) => {
        return await pinecone.describeIndex(indexName);
      }
    },
    {
      name: "query_vectors",
      description: "Query vectors with filters",
      parameters: {
        indexName: { type: "string" },
        vector: { type: "array" },
        topK: { type: "number", default: 5 },
        filter: { type: "object", optional: true }
      },
      execute: async ({ indexName, vector, topK, filter }) => {
        const index = pinecone.index(indexName);
        return await index.query({
          vector,
          topK,
          filter,
          includeMetadata: true
        });
      }
    },
    {
      name: "upsert_vectors",
      description: "Insert or update vectors",
      parameters: {
        indexName: { type: "string" },
        vectors: { type: "array" }
      },
      execute: async ({ indexName, vectors }) => {
        const index = pinecone.index(indexName);
        return await index.upsert(vectors);
      }
    }
  ]
});

server.listen(3002);
```

---

## Development Workflow with MCP Servers

### Typical Development Session

```
# 1. Start by reviewing database schema
Claude, use Supabase MCP to show me all tables

# 2. Check current workflows
Claude, use n8n MCP to list all workflows

# 3. Create a new data file
Claude, use filesystem to create data/indigenous-knowledge/wood-ash-pest-control.json
with this structure: {title, description, crops, season, steps, source}

# 4. Prepare for vectorization
Claude, read all files in data/indigenous-knowledge/ and create a combined
vectorization-ready dataset in data/processed/itk-for-pinecone.json

# 5. Test Pinecone index
Claude, use Pinecone MCP to query index "shamab-knowledge" with test vector
and show me top 5 results

# 6. Update workflow
Claude, get workflow "telegram-message-handler" from n8n and modify the
Pinecone query node to use better filters

# 7. Commit changes
Claude, use GitHub to commit these changes to feature/knowledge-base branch
```

---

## Data Preparation with MCP Servers

### Example: Vectorizing Indigenous Knowledge

**Step 1: Collect Raw Data**
```
Claude, create a template in data/templates/itk-practice.json for documenting
indigenous knowledge with fields:
- id
- title_english
- title_swahili
- description
- crops (array)
- season
- materials_needed
- steps (array)
- expected_results
- warnings
- source (elder name, location, date)
- validation_status
```

**Step 2: Convert to Vector-Ready Format**
```
Claude, using filesystem:
Read all files from data/indigenous-knowledge/*.json
For each practice, create embedding-ready text by combining:
- Title
- Description
- Steps (as bullet points)

Output to data/processed/itk-embeddings.json with format:
[
  {
    "id": "itk_001",
    "text": "embedding text here",
    "metadata": {
      "title": "...",
      "crops": [...],
      "season": "...",
      "source": "..."
    }
  }
]
```

**Step 3: Generate Embeddings & Upload**
```
Claude, create a script scripts/vectorize-itk.js that:
1. Reads data/processed/itk-embeddings.json
2. For each item, calls OpenAI embeddings API (text-embedding-3-small)
3. Formats for Pinecone upsert
4. Uploads to Pinecone index "shamab-knowledge"
5. Logs progress and errors
```

---

## Useful MCP Commands Reference

### Database Operations (Supabase)

```
# Schema exploration
Claude, show me the schema for table "users"
Claude, list all tables and their relationships

# Query development
Claude, write a query to get users who haven't logged in for 30 days
Claude, optimize this query: [paste slow query]

# Data manipulation
Claude, insert test data: 50 random users across 10 different wards in Nakuru
Claude, update all users from "Naivasha" ward to have language = "kikuyu"

# RLS policies
Claude, create RLS policy so users can only see their own conversations
Claude, show me all RLS policies on indigenous_knowledge table
```

### File Operations (Filesystem)

```
# Data file management
Claude, read data/crops/maize.json and validate structure
Claude, merge all JSON files in data/indigenous-knowledge/ into one array

# Code generation
Claude, create scripts/setup-database.sql with tables for MVP
Claude, save this n8n workflow to workflows/telegram-handler-v1.json

# Search & refactor
Claude, find all files that reference "OPENAI_API_KEY"
Claude, update all API endpoints from v1 to v2
```

### Vector Database (Pinecone)

```
# Index management
Claude, create Pinecone index "shamab-knowledge" with dimension 1536
Claude, show stats for index "shamab-knowledge"

# Querying
Claude, query Pinecone for "natural pest control for kale" and show top 5 results
Claude, test query with filter metadata: {crops: ["tomato"], season: "dry"}

# Data upload
Claude, upsert these 10 ITK practices to Pinecone
Claude, delete vectors with ids starting with "test_"
```

### Workflow Management (n8n - custom)

```
# Workflow operations
Claude, export workflow "telegram-bot-main" to workflows/backup/
Claude, create workflow from this template: [paste structure]

# Testing
Claude, trigger test execution of workflow "message-handler" with sample data:
{
  "from": {"id": 123, "username": "test_farmer"},
  "text": "How to save bean seeds?"
}

# Monitoring
Claude, show me the last 10 executions of workflow "ai-response-generator"
Claude, get error logs for failed executions today
```

---

## Environment Setup Checklist

### Pre-Hackathon Setup

- [ ] **Supabase MCP**
  - [ ] Create project at supabase.com
  - [ ] Get service role key
  - [ ] Configure MCP server
  - [ ] Test connection: `Claude, use Supabase to list tables`

- [ ] **Filesystem MCP**
  - [ ] Create project directory structure
  - [ ] Configure with project path
  - [ ] Test: `Claude, create data/test.json`

- [ ] **GitHub MCP**
  - [ ] Generate personal access token
  - [ ] Configure MCP server
  - [ ] Test: `Claude, create repo shamabsmart-test`

- [ ] **Pinecone Custom MCP**
  - [ ] Install Pinecone SDK
  - [ ] Create custom MCP server script
  - [ ] Get API key from pinecone.io
  - [ ] Test: `Claude, list Pinecone indexes`

- [ ] **n8n Custom MCP**
  - [ ] Set up n8n instance (cloud or self-hosted)
  - [ ] Get API key
  - [ ] Create custom MCP server
  - [ ] Test: `Claude, list n8n workflows`

---

## MCP Server Development Tips

### Building Custom MCP Servers

**Template Structure:**
```javascript
const { createServer } = require('@modelcontextprotocol/sdk');

const server = createServer({
  name: "your-service-name",
  version: "1.0.0",
  
  tools: [
    {
      name: "tool_name",
      description: "What this tool does",
      parameters: {
        param1: { 
          type: "string", 
          description: "Parameter description",
          optional: false 
        }
      },
      execute: async (params) => {
        // Implementation
        return result;
      }
    }
  ],
  
  resources: [
    {
      uri: "resource://path",
      name: "Resource Name",
      mimeType: "application/json",
      get: async () => {
        // Return resource data
      }
    }
  ]
});

server.listen(port);
```

**Best Practices:**
1. **Error Handling:** Always wrap API calls in try-catch
2. **Validation:** Validate parameters before executing
3. **Logging:** Log operations for debugging
4. **Rate Limiting:** Implement for external APIs
5. **Caching:** Cache frequently accessed data

---

## Troubleshooting MCP Issues

### Common Problems

**MCP Server Not Responding:**
```bash
# Check if server is running
ps aux | grep mcp

# Check logs
tail -f ~/Library/Logs/Claude/mcp-server-*.log

# Restart Claude Desktop
killall Claude && open -a Claude
```

**Authentication Errors:**
```bash
# Verify environment variables
echo $SUPABASE_SERVICE_ROLE_KEY
echo $PINECONE_API_KEY

# Re-export if needed
export SUPABASE_SERVICE_ROLE_KEY="your-key"
```

**Connection Timeouts:**
- Check network connectivity
- Verify API endpoints are correct
- Increase timeout in MCP config
- Check rate limits on APIs

---

## Security Best Practices

### API Key Management

**DO:**
✅ Use environment variables
✅ Never commit keys to Git
✅ Use service role keys only in MCP servers
✅ Rotate keys regularly
✅ Use separate keys for dev/prod

**DON'T:**
❌ Hardcode keys in MCP server files
❌ Share keys in chat logs
❌ Use production keys in development
❌ Give MCP servers more permissions than needed

### .env File Template

```bash
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# Pinecone
PINECONE_API_KEY=your-pinecone-key
PINECONE_ENVIRONMENT=us-east-1-aws

# OpenAI
OPENAI_API_KEY=your-openai-key

# n8n
N8N_API_URL=https://your-n8n.com/api/v1
N8N_API_KEY=your-n8n-key

# Telegram
TELEGRAM_BOT_TOKEN=your-bot-token

# WhatsApp (for later)
WHATSAPP_API_TOKEN=your-whatsapp-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-id
```

---

## Quick Start Commands

### Day 1 - Hackathon Setup

```bash
# 1. Clone repo
git clone https://github.com/shamabsmart/core.git
cd core

# 2. Install dependencies
npm install

# 3. Set up environment
cp config/.env.example .env
# Edit .env with your keys

# 4. Start MCP servers
npm run mcp:start

# 5. Open Claude Desktop
# Verify MCP servers: Claude, list available tools

# 6. Initialize database
Claude, use Supabase to create tables from scripts/schema.sql

# 7. Prepare data
Claude, use filesystem to validate all files in data/indigenous-knowledge/

# 8. Start developing
# You're ready!
```

---

## Resources

- **MCP SDK Docs:** https://github.com/modelcontextprotocol/sdk
- **Supabase Docs:** https://supabase.com/docs
- **Pinecone Docs:** https://docs.pinecone.io
- **n8n API Docs:** https://docs.n8n.io/api/
- **Claude Desktop Config:** https://docs.anthropic.com/claude/docs

---

This MCP setup will supercharge your development speed during the hackathon! 🚀

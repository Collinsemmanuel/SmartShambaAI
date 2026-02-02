# Phase 2: Pinecone Vectorization — PLAN

**Status:** Ready to Execute
**Objective:** Upload knowledge vectors to Pinecone for semantic search

---

## Prerequisites

- [x] Phase 1 complete (ITK, crops, climate data)
- [x] Embeddings generated (`data/processed/all-knowledge-embedded.json`)
- [x] Vectorization scripts exist (`scripts/vectorization/`)
- [ ] PINECONE_API_KEY in .env
- [ ] OPENAI_API_KEY in .env (for query embedding)

---

## Deliverables

| Deliverable | Description | Verification |
|-------------|-------------|--------------|
| Populated Pinecone Index | All vectors uploaded to `shamba-pay` index | Index stats show 16+ vectors |
| Working Semantic Search | Test queries return relevant results | >80% relevance on sample queries |
| Metadata Filtering | Filter by crop, season, category | Filtered queries work correctly |

---

## Tasks

### Wave 1: Environment Setup

| Task | Command | Success Criteria |
|------|---------|------------------|
| Verify API keys | `grep PINECONE_API_KEY .env` | Key present and valid |
| List Pinecone indexes | `node scripts/vectorization/upload-to-pinecone.js --list` | Shows available indexes |

### Wave 2: Vector Upload

| Task | Command | Success Criteria |
|------|---------|------------------|
| Upload vectors | `node scripts/vectorization/upload-to-pinecone.js` | "Upload complete" message |
| Verify count | Check index stats | 16+ vectors in index |

### Wave 3: Search Testing

| Task | Command | Success Criteria |
|------|---------|------------------|
| Test search | `node scripts/vectorization/test-search.js` | Returns relevant results |
| Test 5 sample queries | Manual verification | >80% relevance score |

---

## Sample Test Queries

Run these after upload to verify semantic search works:

1. "How to control pests on tomatoes naturally?"
   - Expected: itk_001 (Wood Ash), itk_005 (Neem), itk_009 (Garlic-Chili)

2. "Best way to store maize seeds"
   - Expected: itk_004 (Seed Storage with Ash), maize crop guide

3. "Natural fertilizer for kale"
   - Expected: itk_002 (Banana Stem Fertilizer), itk_007 (Mulching)

4. "When to plant beans in Nakuru"
   - Expected: Climate calendar, beans crop guide

5. "How to harvest water in dry areas"
   - Expected: itk_010 (Zai Pits)

---

## Execution Steps

```bash
# 1. Navigate to project root
cd /home/collins-emmanuel/Documents/ShambaSmart

# 2. Verify environment
cat .env | grep -E "(PINECONE|OPENAI)" | head -5

# 3. Upload vectors to Pinecone
node scripts/vectorization/upload-to-pinecone.js

# 4. Test semantic search
node scripts/vectorization/test-search.js
```

---

## Exit Criteria

- [ ] All vectors uploaded successfully (16+ documents)
- [ ] Test queries return relevant results (>80% relevance)
- [ ] Metadata filtering works (by crop, season)
- [ ] No upload errors in console

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Dimension mismatch | Run with `--create-index` flag |
| API key error | Verify PINECONE_API_KEY in .env |
| Timeout during upload | Retry, script handles batching |
| Search returns irrelevant results | Re-generate embeddings with better text preparation |

---

## Next Phase

After Phase 2 completes → **Phase 3: n8n Workflow Core**
- Build Telegram webhook handler
- Connect Pinecone semantic search
- Generate AI responses with OpenAI

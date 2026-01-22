/**
 * ShamabSmart Search Test Script
 *
 * Tests the Pinecone vector search with sample queries to verify
 * the knowledge base is working correctly.
 *
 * Supports both OpenAI and Cohere embedding providers.
 */

require('dotenv').config();
const { Pinecone } = require('@pinecone-database/pinecone');
const axios = require('axios');

// Determine provider
const PROVIDER = process.env.OPENAI_API_KEY ? 'openai' :
                 process.env.COHERE_API_KEY ? 'cohere' : null;

const PROVIDER_CONFIG = {
  openai: {
    model: 'text-embedding-3-small',
    dimensions: 1536,
    indexName: 'shamba-pay'
  },
  cohere: {
    model: 'embed-english-v3.0',
    dimensions: 1024,
    indexName: 'shamba-pay-1024'
  }
};

if (!PROVIDER) {
  console.error('Error: No embedding API key found (OPENAI_API_KEY or COHERE_API_KEY)');
  process.exit(1);
}

const config = PROVIDER_CONFIG[PROVIDER];
console.log(`Using embedding provider: ${PROVIDER.toUpperCase()}`);
console.log(`Index: ${config.indexName}\n`);

// Initialize Pinecone
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

// Initialize OpenAI if using it
let openai;
if (PROVIDER === 'openai') {
  const OpenAI = require('openai');
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

/**
 * Generate embedding for a query using configured provider
 */
async function embedQuery(query) {
  if (PROVIDER === 'openai') {
    const response = await openai.embeddings.create({
      model: config.model,
      input: query
    });
    return response.data[0].embedding;
  }

  if (PROVIDER === 'cohere') {
    const response = await axios.post(
      'https://api.cohere.ai/v1/embed',
      {
        texts: [query],
        model: config.model,
        input_type: 'search_query', // Use search_query for queries
        truncate: 'END'
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.COHERE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data.embeddings[0];
  }

  throw new Error(`Unknown provider: ${PROVIDER}`);
}

/**
 * Search Pinecone with a query
 */
async function search(query, options = {}) {
  const {
    topK = 3,
    filter = null,
    includeMetadata = true
  } = options;

  console.log(`\n${'='.repeat(60)}`);
  console.log(`Query: "${query}"`);
  if (filter) {
    console.log(`Filter: ${JSON.stringify(filter)}`);
  }
  console.log('='.repeat(60));

  // Generate query embedding
  const embedding = await embedQuery(query);

  // Search Pinecone
  const index = pinecone.index(config.indexName);

  const searchParams = {
    vector: embedding,
    topK,
    includeMetadata
  };

  if (filter) {
    searchParams.filter = filter;
  }

  const results = await index.query(searchParams);

  // Display results
  if (results.matches && results.matches.length > 0) {
    console.log(`\nFound ${results.matches.length} results:\n`);

    results.matches.forEach((match, idx) => {
      console.log(`${idx + 1}. [Score: ${match.score.toFixed(4)}]`);
      console.log(`   ID: ${match.id}`);
      console.log(`   Type: ${match.metadata?.type || 'unknown'}`);
      console.log(`   Title: ${match.metadata?.title_en || 'No title'}`);
      if (match.metadata?.crops) {
        console.log(`   Crops: ${Array.isArray(match.metadata.crops) ? match.metadata.crops.join(', ') : match.metadata.crops}`);
      }
      if (match.metadata?.category) {
        console.log(`   Category: ${match.metadata.category}`);
      }
      if (match.metadata?.location) {
        console.log(`   Location: ${match.metadata.location}`);
      }
      console.log('');
    });
  } else {
    console.log('\nNo results found.');
  }

  return results;
}

/**
 * Run comprehensive test suite
 */
async function runTests() {
  console.log('ShamabSmart Knowledge Base - Search Test Suite');
  console.log('='.repeat(60));

  // Test 1: General pest control query
  await search('How to control pests on tomatoes naturally?');

  // Test 2: Swahili query
  await search('Jinsi ya kudhibiti wadudu kwa nyanya');

  // Test 3: Specific ITK practice
  await search('Using wood ash to protect crops from insects');

  // Test 4: Crop-specific query
  await search('Best maize varieties for Nakuru highlands');

  // Test 5: Seed saving query
  await search('How to save and store bean seeds for next season');

  // Test 6: Climate/planting calendar query
  await search('When to plant beans in Naivasha?');

  // Test 7: Fertilizer query
  await search('Making organic fertilizer from banana stems');

  // Test 8: Water management query
  await search('Water harvesting techniques for dry areas');

  // Test 9: Filtered search - pest control only
  await search('natural pest control methods', {
    filter: { category: { $eq: 'pest_control' } }
  });

  // Test 10: Filtered search - specific crop
  await search('growing tips and problems', {
    filter: { crops: { $in: ['tomato'] } }
  });

  // Test 11: Climate query for specific location
  await search('frost risk and planting calendar', {
    filter: { type: { $eq: 'climate_data' } }
  });

  console.log('\n' + '='.repeat(60));
  console.log('Test suite complete!');
  console.log('='.repeat(60));
}

/**
 * Interactive search mode
 */
async function interactiveSearch() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('\nShamabSmart Interactive Search');
  console.log('Enter queries to search the knowledge base.');
  console.log('Type "exit" to quit.\n');

  const askQuestion = () => {
    rl.question('Search: ', async (query) => {
      if (query.toLowerCase() === 'exit') {
        console.log('Goodbye!');
        rl.close();
        return;
      }

      if (query.trim()) {
        await search(query);
      }

      askQuestion();
    });
  };

  askQuestion();
}

// Run if called directly
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--interactive') || args.includes('-i')) {
    interactiveSearch();
  } else if (args.length > 0 && !args[0].startsWith('-')) {
    // Single query mode
    search(args.join(' '))
      .then(() => process.exit(0))
      .catch(error => {
        console.error('Search failed:', error);
        process.exit(1);
      });
  } else {
    // Run test suite
    runTests()
      .then(() => process.exit(0))
      .catch(error => {
        console.error('Tests failed:', error);
        process.exit(1);
      });
  }
}

module.exports = { search, embedQuery, runTests };

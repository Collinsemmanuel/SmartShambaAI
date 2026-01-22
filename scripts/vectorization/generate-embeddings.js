/**
 * ShamabSmart Embedding Generation Script
 *
 * Reads prepared data and generates embeddings for each entry.
 * Supports multiple providers:
 * - OpenAI: text-embedding-3-small (1536 dimensions)
 * - Cohere: embed-english-v3.0 (1024 dimensions)
 *
 * Input: data/processed/all-knowledge-for-embedding.json
 * Output: data/processed/all-knowledge-embedded.json
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Configuration
const INPUT_FILE = path.join(__dirname, '../../data/processed/all-knowledge-for-embedding.json');
const OUTPUT_FILE = path.join(__dirname, '../../data/processed/all-knowledge-embedded.json');
const BATCH_SIZE = 20;
const RATE_LIMIT_DELAY_MS = 500;

// Determine which provider to use
const PROVIDER = process.env.OPENAI_API_KEY ? 'openai' :
                 process.env.COHERE_API_KEY ? 'cohere' : null;

// Provider-specific configuration
const PROVIDER_CONFIG = {
  openai: {
    model: 'text-embedding-3-small',
    dimensions: 1536,
    batchSize: 20
  },
  cohere: {
    model: 'embed-english-v3.0',
    dimensions: 1024,
    batchSize: 96 // Cohere supports larger batches
  }
};

// Validate environment
if (!PROVIDER) {
  console.error('Error: No embedding API key found.');
  console.error('Please set one of the following in your .env file:');
  console.error('  - OPENAI_API_KEY (for 1536-dimension embeddings)');
  console.error('  - COHERE_API_KEY (for 1024-dimension embeddings)');
  console.error('\nNote: Your Pinecone index "shamba-pay" uses 1536 dimensions.');
  console.error('If using Cohere, you may need to recreate the index with 1024 dimensions.');
  process.exit(1);
}

const config = PROVIDER_CONFIG[PROVIDER];
console.log(`Using embedding provider: ${PROVIDER.toUpperCase()}`);
console.log(`Model: ${config.model} (${config.dimensions} dimensions)\n`);

// Initialize OpenAI client if using OpenAI
let openai;
if (PROVIDER === 'openai') {
  const OpenAI = require('openai');
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

/**
 * Generate embeddings for a batch of texts using configured provider
 */
async function generateBatchEmbeddings(texts) {
  if (PROVIDER === 'openai') {
    const response = await openai.embeddings.create({
      model: config.model,
      input: texts,
      encoding_format: 'float'
    });
    return response.data.map(d => d.embedding);
  }

  if (PROVIDER === 'cohere') {
    const response = await axios.post(
      'https://api.cohere.ai/v1/embed',
      {
        texts: texts,
        model: config.model,
        input_type: 'search_document',
        truncate: 'END'
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.COHERE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data.embeddings;
  }

  throw new Error(`Unknown provider: ${PROVIDER}`);
}

/**
 * Sleep helper for rate limiting
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Main function to generate all embeddings
 */
async function generateAllEmbeddings() {
  console.log('Starting embedding generation for ShamabSmart knowledge base...\n');
  console.log(`Provider: ${PROVIDER.toUpperCase()}`);
  console.log(`Embedding model: ${config.model}`);
  console.log(`Vector dimensions: ${config.dimensions}`);
  console.log(`Batch size: ${config.batchSize}\n`);

  // Load prepared data
  if (!fs.existsSync(INPUT_FILE)) {
    console.error(`Error: Input file not found: ${INPUT_FILE}`);
    console.error('Run prepare-data.js first to generate the input file.');
    process.exit(1);
  }

  const preparedData = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf-8'));
  console.log(`Loaded ${preparedData.length} entries to embed\n`);

  const embeddedData = [];
  let totalTokens = 0;
  let successCount = 0;
  let errorCount = 0;

  // Process in batches using provider-specific batch size
  const batchSize = config.batchSize;
  const totalBatches = Math.ceil(preparedData.length / batchSize);

  for (let i = 0; i < preparedData.length; i += batchSize) {
    const batchNumber = Math.floor(i / batchSize) + 1;
    const batch = preparedData.slice(i, i + batchSize);

    console.log(`Processing batch ${batchNumber}/${totalBatches} (${batch.length} items)...`);

    try {
      // Extract texts for embedding
      const texts = batch.map(item => item.text);

      // Generate embeddings
      const embeddings = await generateBatchEmbeddings(texts);

      // Combine with metadata for Pinecone
      batch.forEach((item, idx) => {
        embeddedData.push({
          id: item.id,
          values: embeddings[idx],
          metadata: item.metadata
        });
        successCount++;
      });

      console.log(`  Batch ${batchNumber} complete`);

      // Rate limiting delay (except for last batch)
      if (i + batchSize < preparedData.length) {
        await sleep(RATE_LIMIT_DELAY_MS);
      }

    } catch (error) {
      console.error(`  ! Error in batch ${batchNumber}:`, error.message);

      // If batch fails, try individual items
      console.log('  Attempting individual item processing...');
      for (const item of batch) {
        try {
          const [embedding] = await generateBatchEmbeddings([item.text]);
          embeddedData.push({
            id: item.id,
            values: embedding,
            metadata: item.metadata
          });
          successCount++;
          await sleep(200); // Shorter delay for individual requests
        } catch (itemError) {
          console.error(`  ! Failed to embed ${item.id}:`, itemError.message);
          errorCount++;
        }
      }
    }
  }

  // Save embedded data
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(embeddedData, null, 2));

  console.log('\n' + '='.repeat(50));
  console.log('Embedding generation complete!');
  console.log('='.repeat(50));
  console.log(`\nResults:`);
  console.log(`  Successfully embedded: ${successCount}`);
  console.log(`  Failed: ${errorCount}`);
  console.log(`  Provider: ${PROVIDER.toUpperCase()}`);
  console.log(`  Vector dimensions: ${config.dimensions}`);
  console.log(`\nOutput saved to: ${OUTPUT_FILE}`);

  // Warn if Cohere dimensions don't match Pinecone index
  if (PROVIDER === 'cohere') {
    console.log('\n⚠️  WARNING: Cohere embeddings are 1024 dimensions.');
    console.log('   Your Pinecone index "shamba-pay" expects 1536 dimensions.');
    console.log('   You may need to recreate the index with 1024 dimensions,');
    console.log('   or use OpenAI (OPENAI_API_KEY) for 1536-dimension embeddings.');
  }

  // Verify output
  const sampleVector = embeddedData[0];
  if (sampleVector) {
    console.log(`\nSample verification:`);
    console.log(`  ID: ${sampleVector.id}`);
    console.log(`  Vector length: ${sampleVector.values.length}`);
    console.log(`  Metadata keys: ${Object.keys(sampleVector.metadata).join(', ')}`);
  }

  return embeddedData;
}

// Run if called directly
if (require.main === module) {
  generateAllEmbeddings()
    .then(() => {
      console.log('\nReady for Pinecone upload!');
      console.log('Run: node scripts/vectorization/upload-to-pinecone.js');
    })
    .catch(error => {
      console.error('Embedding generation failed:', error);
      process.exit(1);
    });
}

module.exports = { generateAllEmbeddings, generateBatchEmbeddings };

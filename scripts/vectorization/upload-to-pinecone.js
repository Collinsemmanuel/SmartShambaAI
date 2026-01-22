/**
 * ShamabSmart Pinecone Upload Script
 *
 * Uploads embedded vectors to Pinecone index for semantic search.
 * Automatically handles dimension mismatches by creating new indexes.
 *
 * Flags:
 *   --create-index  Force create new index with correct dimensions
 *   --clear         Delete all vectors from existing index
 *
 * Input: data/processed/all-knowledge-embedded.json
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pinecone } = require('@pinecone-database/pinecone');

// Configuration from environment
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const BASE_INDEX_NAME = 'shamba-pay';
const PINECONE_HOST = process.env.PINECONE_HOST;

const INPUT_FILE = path.join(__dirname, '../../data/processed/all-knowledge-embedded.json');
const BATCH_SIZE = 100;

// Validate environment
if (!PINECONE_API_KEY) {
  console.error('Error: PINECONE_API_KEY must be set in .env file');
  process.exit(1);
}

/**
 * Initialize Pinecone client
 */
async function initPinecone() {
  const pinecone = new Pinecone({
    apiKey: PINECONE_API_KEY
  });
  return pinecone;
}

/**
 * Get or create index with correct dimensions
 */
async function getOrCreateIndex(pinecone, vectorDimension, forceCreate = false) {
  // Determine index name based on dimensions
  const indexName = vectorDimension === 1536 ? BASE_INDEX_NAME : `${BASE_INDEX_NAME}-${vectorDimension}`;

  console.log(`Looking for index: ${indexName} (${vectorDimension} dimensions)`);

  // List existing indexes
  const indexList = await pinecone.listIndexes();
  const existingIndex = indexList.indexes?.find(idx => idx.name === indexName);

  if (existingIndex && !forceCreate) {
    console.log(`Found existing index: ${indexName}`);

    // Verify dimensions match
    const indexInfo = await pinecone.describeIndex(indexName);
    if (indexInfo.dimension !== vectorDimension) {
      console.error(`\n⚠️  Dimension mismatch!`);
      console.error(`   Index "${indexName}" has ${indexInfo.dimension} dimensions`);
      console.error(`   Your vectors have ${vectorDimension} dimensions`);
      console.error(`\nOptions:`);
      console.error(`   1. Run with --create-index to create a new index`);
      console.error(`   2. Use OpenAI (OPENAI_API_KEY) for 1536-dimension embeddings`);
      process.exit(1);
    }

    return pinecone.index(indexName);
  }

  // Create new index
  console.log(`\nCreating new index: ${indexName}`);
  console.log(`  Dimensions: ${vectorDimension}`);
  console.log(`  Metric: cosine`);
  console.log(`  Cloud: aws`);
  console.log(`  Region: us-east-1`);

  await pinecone.createIndex({
    name: indexName,
    dimension: vectorDimension,
    metric: 'cosine',
    spec: {
      serverless: {
        cloud: 'aws',
        region: 'us-east-1'
      }
    }
  });

  // Wait for index to be ready
  console.log('\nWaiting for index to be ready...');
  let ready = false;
  let attempts = 0;
  while (!ready && attempts < 60) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    try {
      const indexInfo = await pinecone.describeIndex(indexName);
      if (indexInfo.status?.ready) {
        ready = true;
        console.log('Index is ready!');
      } else {
        process.stdout.write('.');
        attempts++;
      }
    } catch (e) {
      process.stdout.write('.');
      attempts++;
    }
  }

  if (!ready) {
    console.error('\nIndex creation timed out. Please try again.');
    process.exit(1);
  }

  return pinecone.index(indexName);
}

/**
 * Upload vectors in batches
 */
async function uploadVectors(index, vectors) {
  const totalBatches = Math.ceil(vectors.length / BATCH_SIZE);
  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < vectors.length; i += BATCH_SIZE) {
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
    const batch = vectors.slice(i, i + BATCH_SIZE);

    try {
      console.log(`Uploading batch ${batchNumber}/${totalBatches} (${batch.length} vectors)...`);

      await index.upsert(batch);

      successCount += batch.length;
      console.log(`  Batch ${batchNumber} uploaded successfully`);
    } catch (error) {
      console.error(`  ! Error uploading batch ${batchNumber}:`, error.message);
      errorCount += batch.length;

      // Try smaller batches on failure
      if (batch.length > 10) {
        console.log('  Retrying with smaller batches...');
        for (let j = 0; j < batch.length; j += 10) {
          const smallBatch = batch.slice(j, j + 10);
          try {
            await index.upsert(smallBatch);
            successCount += smallBatch.length;
            errorCount -= smallBatch.length;
          } catch (retryError) {
            console.error(`    Failed small batch: ${retryError.message}`);
          }
        }
      }
    }

    // Small delay between batches
    if (i + BATCH_SIZE < vectors.length) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return { successCount, errorCount };
}

/**
 * Main function to upload all vectors
 */
async function uploadAllVectors(forceCreate = false) {
  console.log('Starting Pinecone upload for ShamabSmart knowledge base...\n');

  // Load embedded data
  if (!fs.existsSync(INPUT_FILE)) {
    console.error(`Error: Input file not found: ${INPUT_FILE}`);
    console.error('Run generate-embeddings.js first to generate the input file.');
    process.exit(1);
  }

  const embeddedData = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf-8'));
  console.log(`Loaded ${embeddedData.length} vectors to upload`);

  // Detect vector dimensions from data
  const vectorDimension = embeddedData[0]?.values?.length;
  if (!vectorDimension) {
    console.error('Error: Could not determine vector dimensions from data');
    process.exit(1);
  }
  console.log(`Vector dimensions: ${vectorDimension}\n`);

  // Initialize Pinecone
  console.log('Connecting to Pinecone...');
  const pinecone = await initPinecone();

  // Get or create index with correct dimensions
  const index = await getOrCreateIndex(pinecone, vectorDimension, forceCreate);

  // Check index stats before upload
  console.log('\nChecking index status...');
  try {
    const stats = await index.describeIndexStats();
    console.log(`Current index stats:`);
    console.log(`  Total vectors: ${stats.totalRecordCount || 0}`);
    console.log(`  Dimension: ${stats.dimension || vectorDimension}`);
    console.log('');
  } catch (error) {
    console.log('Could not fetch index stats (this is OK for new indexes)');
  }

  // Upload vectors
  console.log('Starting upload...\n');
  const { successCount, errorCount } = await uploadVectors(index, embeddedData);

  // Verify upload
  console.log('\nVerifying upload...');
  await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for index to update

  try {
    const finalStats = await index.describeIndexStats();
    console.log(`\nFinal index stats:`);
    console.log(`  Total vectors: ${finalStats.totalRecordCount || 0}`);

    // Show vectors by namespace if available
    if (finalStats.namespaces) {
      console.log(`  Namespaces:`, Object.keys(finalStats.namespaces));
    }
  } catch (error) {
    console.log('Could not verify final stats');
  }

  console.log('\n' + '='.repeat(50));
  console.log('Pinecone upload complete!');
  console.log('='.repeat(50));
  console.log(`\nResults:`);
  console.log(`  Successfully uploaded: ${successCount}`);
  console.log(`  Failed: ${errorCount}`);
  console.log(`\nYour knowledge base is now ready for semantic search!`);
  console.log('Run: node scripts/vectorization/test-search.js');

  return { successCount, errorCount };
}

/**
 * Delete all vectors from specified index (use with caution!)
 */
async function clearIndex(indexName) {
  console.log(`WARNING: This will delete all vectors from index "${indexName}"!`);
  console.log('Press Ctrl+C within 5 seconds to cancel...\n');

  await new Promise(resolve => setTimeout(resolve, 5000));

  const pinecone = await initPinecone();
  const index = pinecone.index(indexName);

  console.log('Deleting all vectors...');
  await index.deleteAll();
  console.log('Index cleared.');
}

/**
 * List all indexes
 */
async function listIndexes() {
  const pinecone = await initPinecone();
  const indexList = await pinecone.listIndexes();

  console.log('Available Pinecone indexes:\n');
  if (!indexList.indexes?.length) {
    console.log('  No indexes found');
    return;
  }

  for (const idx of indexList.indexes) {
    console.log(`  ${idx.name}`);
    console.log(`    Dimension: ${idx.dimension}`);
    console.log(`    Status: ${idx.status?.ready ? 'Ready' : 'Not ready'}`);
    console.log('');
  }
}

// Run if called directly
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.includes('--list')) {
    listIndexes()
      .then(() => console.log('Done'))
      .catch(error => {
        console.error('List failed:', error);
        process.exit(1);
      });
  } else if (args.includes('--clear')) {
    const indexName = args.find(a => a.startsWith('--index='))?.split('=')[1] || BASE_INDEX_NAME;
    clearIndex(indexName)
      .then(() => console.log('Done'))
      .catch(error => {
        console.error('Clear failed:', error);
        process.exit(1);
      });
  } else {
    const forceCreate = args.includes('--create-index');
    uploadAllVectors(forceCreate)
      .then(() => console.log('\nDone!'))
      .catch(error => {
        console.error('Upload failed:', error);
        process.exit(1);
      });
  }
}

module.exports = { uploadAllVectors, clearIndex };

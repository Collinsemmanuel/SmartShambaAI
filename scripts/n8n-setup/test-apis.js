/**
 * ShamabSmart API Testing Script
 *
 * Tests all external API credentials to ensure they work:
 * 1. Cohere (embeddings)
 * 2. Groq (LLM)
 * 3. Pinecone (vector search)
 * 4. Supabase (database)
 * 5. Twilio (WhatsApp)
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const results = {
  passed: [],
  failed: []
};

async function testCohere() {
  console.log('\n🔷 Testing Cohere API...');

  try {
    const response = await fetch('https://api.cohere.ai/v1/embed', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.COHERE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        texts: ['How do I control pests on tomatoes?'],
        model: 'embed-english-v3.0',
        input_type: 'search_query',
        truncate: 'END'
      })
    });

    const data = await response.json();

    if (response.ok && data.embeddings && data.embeddings.length > 0) {
      console.log(`   ✅ Cohere API working`);
      console.log(`   📐 Embedding dimensions: ${data.embeddings[0].length}`);
      results.passed.push('Cohere');
      return true;
    } else {
      throw new Error(data.message || 'Unknown error');
    }
  } catch (error) {
    console.log(`   ❌ Cohere API failed: ${error.message}`);
    results.failed.push({ name: 'Cohere', error: error.message });
    return false;
  }
}

async function testGroq() {
  console.log('\n🔷 Testing Groq API...');

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a helpful assistant. Respond briefly.' },
          { role: 'user', content: 'Say "API test successful" in exactly 3 words.' }
        ],
        max_tokens: 20
      })
    });

    const data = await response.json();

    if (response.ok && data.choices && data.choices.length > 0) {
      console.log(`   ✅ Groq API working`);
      console.log(`   💬 Response: ${data.choices[0].message.content}`);
      results.passed.push('Groq');
      return true;
    } else {
      throw new Error(data.error?.message || 'Unknown error');
    }
  } catch (error) {
    console.log(`   ❌ Groq API failed: ${error.message}`);
    results.failed.push({ name: 'Groq', error: error.message });
    return false;
  }
}

async function testPinecone() {
  console.log('\n🔷 Testing Pinecone API...');

  try {
    const response = await fetch(`${process.env.PINECONE_HOST}/describe_index_stats`, {
      method: 'POST',
      headers: {
        'Api-Key': process.env.PINECONE_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    });

    const data = await response.json();

    if (response.ok) {
      console.log(`   ✅ Pinecone API working`);
      console.log(`   📊 Index: ${process.env.PINECONE_INDEX_NAME}`);
      console.log(`   📊 Total vectors: ${data.totalVectorCount || 0}`);
      console.log(`   📊 Dimensions: ${data.dimension || 'N/A'}`);
      results.passed.push('Pinecone');
      return true;
    } else {
      throw new Error(data.message || 'Unknown error');
    }
  } catch (error) {
    console.log(`   ❌ Pinecone API failed: ${error.message}`);
    results.failed.push({ name: 'Pinecone', error: error.message });
    return false;
  }
}

async function testSupabase() {
  console.log('\n🔷 Testing Supabase API...');

  try {
    // Test by querying the users table (or any table)
    const response = await fetch(`${process.env.PROJECT_URL}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': process.env.ANON_KEY,
        'Authorization': `Bearer ${process.env.ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok || response.status === 200) {
      console.log(`   ✅ Supabase API working`);
      console.log(`   🌐 URL: ${process.env.PROJECT_URL}`);
      results.passed.push('Supabase');
      return true;
    } else {
      // Try a different endpoint
      const healthResponse = await fetch(`${process.env.PROJECT_URL}/rest/v1/`, {
        headers: {
          'apikey': process.env.ANON_KEY
        }
      });

      if (healthResponse.status !== 401) {
        console.log(`   ✅ Supabase API accessible`);
        results.passed.push('Supabase');
        return true;
      }

      throw new Error(`Status: ${response.status}`);
    }
  } catch (error) {
    console.log(`   ❌ Supabase API failed: ${error.message}`);
    results.failed.push({ name: 'Supabase', error: error.message });
    return false;
  }
}

async function testTwilio() {
  console.log('\n🔷 Testing Twilio API...');

  try {
    const auth = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
    ).toString('base64');

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}.json`,
      {
        headers: {
          'Authorization': `Basic ${auth}`
        }
      }
    );

    const data = await response.json();

    if (response.ok && data.sid) {
      console.log(`   ✅ Twilio API working`);
      console.log(`   📱 Account SID: ${data.sid}`);
      console.log(`   📱 Account Status: ${data.status}`);
      console.log(`   📱 WhatsApp Number: ${process.env.TWILIO_WHATSAPP_NUMBER}`);
      results.passed.push('Twilio');
      return true;
    } else {
      throw new Error(data.message || 'Unknown error');
    }
  } catch (error) {
    console.log(`   ❌ Twilio API failed: ${error.message}`);
    results.failed.push({ name: 'Twilio', error: error.message });
    return false;
  }
}

async function testN8nApi() {
  console.log('\n🔷 Testing n8n API...');

  try {
    const response = await fetch(`${process.env.N8N_INSTANCE_URL}/api/v1/workflows`, {
      headers: {
        'X-N8N-API-KEY': process.env.N8N_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`   ✅ n8n API working`);
      console.log(`   📋 Total workflows: ${data.data?.length || 0}`);
      results.passed.push('n8n');
      return true;
    } else {
      throw new Error(`Status: ${response.status}`);
    }
  } catch (error) {
    console.log(`   ❌ n8n API failed: ${error.message}`);
    results.failed.push({ name: 'n8n', error: error.message });
    return false;
  }
}

async function main() {
  console.log('🧪 ShamabSmart API Testing Script');
  console.log('==================================');

  // Test all APIs
  await testCohere();
  await testGroq();
  await testPinecone();
  await testSupabase();
  await testTwilio();
  await testN8nApi();

  // Summary
  console.log('\n==================================');
  console.log('📊 SUMMARY');
  console.log('==================================');
  console.log(`✅ Passed: ${results.passed.length}/6`);
  console.log(`   ${results.passed.join(', ') || 'None'}`);

  if (results.failed.length > 0) {
    console.log(`\n❌ Failed: ${results.failed.length}/6`);
    results.failed.forEach(f => {
      console.log(`   ${f.name}: ${f.error}`);
    });
  }

  console.log('\n==================================');

  if (results.failed.length === 0) {
    console.log('🎉 All APIs working! Ready for n8n workflow deployment.');
    process.exit(0);
  } else {
    console.log('⚠️ Some APIs failed. Please check credentials in .env file.');
    process.exit(1);
  }
}

main().catch(console.error);

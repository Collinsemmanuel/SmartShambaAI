/**
 * ShamabSmart n8n Setup via API
 *
 * Uses n8n REST API to:
 * 1. Create credentials
 * 2. Import workflows
 * 3. Activate workflows
 */

const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const N8N_URL = process.env.N8N_INSTANCE_URL || 'https://n8n.srv952367.hstgr.cloud';
const N8N_API_KEY = process.env.N8N_API_KEY;

const headers = {
  'X-N8N-API-KEY': N8N_API_KEY,
  'Content-Type': 'application/json'
};

async function listCredentials() {
  console.log('📋 Checking existing credentials...');

  // Note: n8n public API has limited credential support
  // We'll try to list credential types available

  try {
    const response = await fetch(`${N8N_URL}/api/v1/credentials/schema`, { headers });
    if (response.ok) {
      const data = await response.json();
      console.log('   Available credential types:', Object.keys(data).slice(0, 10).join(', '));
      return data;
    }
  } catch (e) {
    console.log('   Note: Credential schema endpoint not available');
  }

  return null;
}

async function createCredential(name, type, data) {
  console.log(`➕ Creating credential: ${name} (${type})`);

  try {
    const response = await fetch(`${N8N_URL}/api/v1/credentials`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name,
        type,
        data
      })
    });

    if (response.ok) {
      const result = await response.json();
      console.log(`   ✅ Created: ${name} (ID: ${result.id})`);
      return result;
    } else {
      const error = await response.json();
      console.log(`   ⚠️ ${error.message || response.statusText}`);
      return null;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return null;
  }
}

async function listWorkflows() {
  console.log('📋 Listing existing workflows...');

  try {
    const response = await fetch(`${N8N_URL}/api/v1/workflows`, { headers });
    const data = await response.json();

    if (data.data) {
      console.log(`   Found ${data.data.length} workflows`);

      // Check for ShamabSmart workflows
      const shambaWorkflows = data.data.filter(w =>
        w.name.toLowerCase().includes('shamba') ||
        w.name.toLowerCase().includes('telegram') ||
        w.name.toLowerCase().includes('whatsapp')
      );

      if (shambaWorkflows.length > 0) {
        console.log('   ShamabSmart-related workflows:');
        shambaWorkflows.forEach(w => {
          console.log(`     - ${w.name} (ID: ${w.id}, Active: ${w.active})`);
        });
      }

      return data.data;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  return [];
}

async function importWorkflow(workflowPath) {
  const workflowName = path.basename(workflowPath, '.json');
  console.log(`📥 Importing workflow: ${workflowName}`);

  try {
    const workflowData = JSON.parse(fs.readFileSync(workflowPath, 'utf-8'));

    const response = await fetch(`${N8N_URL}/api/v1/workflows`, {
      method: 'POST',
      headers,
      body: JSON.stringify(workflowData)
    });

    if (response.ok) {
      const result = await response.json();
      console.log(`   ✅ Imported: ${result.name} (ID: ${result.id})`);
      return result;
    } else {
      const error = await response.json();
      if (error.message?.includes('already exists')) {
        console.log(`   ℹ️ Workflow already exists`);
        return { exists: true };
      }
      console.log(`   ⚠️ ${error.message || response.statusText}`);
      return null;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return null;
  }
}

async function activateWorkflow(workflowId) {
  console.log(`🔄 Activating workflow ${workflowId}...`);

  try {
    const response = await fetch(`${N8N_URL}/api/v1/workflows/${workflowId}/activate`, {
      method: 'POST',
      headers
    });

    if (response.ok) {
      console.log(`   ✅ Activated`);
      return true;
    } else {
      const error = await response.json();
      console.log(`   ⚠️ ${error.message || response.statusText}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return false;
  }
}

async function testWebhook(path, testData) {
  console.log(`🧪 Testing webhook: ${path}`);

  try {
    const response = await fetch(`${N8N_URL}/webhook/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams(testData).toString()
    });

    console.log(`   Response status: ${response.status}`);
    if (response.ok) {
      console.log(`   ✅ Webhook responded`);
      return true;
    } else {
      console.log(`   ⚠️ Webhook returned ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`   ⚠️ ${error.message}`);
    return false;
  }
}

async function showCredentialInstructions() {
  console.log('\n📝 CREDENTIAL SETUP INSTRUCTIONS');
  console.log('================================');
  console.log('The n8n public API has limited credential creation support.');
  console.log('Please create the following credentials manually in n8n UI:\n');

  console.log('1. Cohere API (HTTP Header Auth)');
  console.log('   Name: Cohere API');
  console.log('   Header Name: Authorization');
  console.log(`   Header Value: Bearer ${process.env.COHERE_API_KEY?.substring(0, 10)}...`);
  console.log('');

  console.log('2. Groq API (HTTP Header Auth)');
  console.log('   Name: Groq API');
  console.log('   Header Name: Authorization');
  console.log(`   Header Value: Bearer ${process.env.GROQ_API_KEY?.substring(0, 10)}...`);
  console.log('');

  console.log('3. Pinecone API (HTTP Header Auth)');
  console.log('   Name: Pinecone API');
  console.log('   Header Name: Api-Key');
  console.log(`   Header Value: ${process.env.PINECONE_API_KEY?.substring(0, 10)}...`);
  console.log('');

  console.log('4. Supabase API (HTTP Header Auth)');
  console.log('   Name: Supabase API');
  console.log('   Header Name: apikey');
  console.log(`   Header Value: ${process.env.ANON_KEY?.substring(0, 20)}...`);
  console.log('');

  console.log('5. Twilio API (HTTP Basic Auth)');
  console.log('   Name: Twilio API');
  console.log(`   Username: ${process.env.TWILIO_ACCOUNT_SID}`);
  console.log(`   Password: ${process.env.TWILIO_AUTH_TOKEN?.substring(0, 10)}...`);
  console.log('');

  console.log('📍 ENVIRONMENT VARIABLES (set in n8n settings):');
  console.log(`   SUPABASE_URL=${process.env.PROJECT_URL}`);
  console.log(`   PROJECT_URL=${process.env.PROJECT_URL}`);
  console.log(`   TELEGRAM_BOT_TOKEN=${process.env.TELEGRAM_BOT_TOKEN?.substring(0, 20)}...`);
  console.log(`   TWILIO_ACCOUNT_SID=${process.env.TWILIO_ACCOUNT_SID}`);
  console.log(`   TWILIO_AUTH_TOKEN=${process.env.TWILIO_AUTH_TOKEN?.substring(0, 10)}...`);
  console.log(`   TWILIO_WHATSAPP_NUMBER=${process.env.TWILIO_WHATSAPP_NUMBER}`);
}

async function main() {
  console.log('🚀 ShamabSmart n8n Setup via API');
  console.log('================================\n');

  // Check existing workflows
  await listWorkflows();
  console.log('');

  // Try to list credentials
  await listCredentials();
  console.log('');

  // Import workflows
  const workflowsDir = path.join(__dirname, '../../workflows');
  const workflows = ['whatsapp-message-handler.json', 'telegram-message-handler.json'];

  for (const workflow of workflows) {
    const workflowPath = path.join(workflowsDir, workflow);
    if (fs.existsSync(workflowPath)) {
      await importWorkflow(workflowPath);
    } else {
      console.log(`   ⚠️ Workflow not found: ${workflow}`);
    }
  }

  console.log('');

  // Test WhatsApp webhook
  await testWebhook('whatsapp-webhook', {
    From: 'whatsapp:+254712345678',
    To: process.env.TWILIO_WHATSAPP_NUMBER,
    Body: 'test',
    MessageSid: 'SM_TEST_' + Date.now(),
    ProfileName: 'Test User'
  });

  // Show credential instructions
  await showCredentialInstructions();

  console.log('\n================================');
  console.log('✅ Setup script complete!');
  console.log('\n🔗 n8n URL:', N8N_URL);
  console.log('🔗 Credentials page:', `${N8N_URL}/home/credentials`);
  console.log('🔗 Workflows page:', `${N8N_URL}/home/workflows`);
}

main().catch(console.error);

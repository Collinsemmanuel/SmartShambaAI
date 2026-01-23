/**
 * Deploy Enhanced WhatsApp Workflow to n8n
 *
 * This script uploads the enhanced workflow with Serper integration to n8n
 * and provides guidance on credential setup.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const N8N_URL = process.env.N8N_INSTANCE_URL;
const N8N_API_KEY = process.env.N8N_API_KEY;

if (!N8N_URL || !N8N_API_KEY) {
  console.error('Error: N8N_INSTANCE_URL and N8N_API_KEY must be set in .env');
  process.exit(1);
}

const api = axios.create({
  baseURL: N8N_URL,
  headers: {
    'X-N8N-API-KEY': N8N_API_KEY,
    'Content-Type': 'application/json'
  }
});

async function listWorkflows() {
  try {
    const response = await api.get('/api/v1/workflows');
    return response.data.data || [];
  } catch (error) {
    console.error('Failed to list workflows:', error.message);
    return [];
  }
}

async function createWorkflow(workflowData) {
  try {
    const response = await api.post('/api/v1/workflows', workflowData);
    return response.data;
  } catch (error) {
    console.error('Failed to create workflow:', error.response?.data || error.message);
    return null;
  }
}

async function updateWorkflow(id, workflowData) {
  try {
    const response = await api.patch(`/api/v1/workflows/${id}`, workflowData);
    return response.data;
  } catch (error) {
    console.error('Failed to update workflow:', error.response?.data || error.message);
    return null;
  }
}

async function listCredentials() {
  try {
    const response = await api.get('/api/v1/credentials');
    return response.data.data || [];
  } catch (error) {
    console.error('Failed to list credentials:', error.message);
    return [];
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('ShamabSmart Enhanced WhatsApp Workflow Deployment');
  console.log('='.repeat(60));
  console.log(`\nn8n Instance: ${N8N_URL}\n`);

  // Load workflow
  const workflowPath = path.join(__dirname, '../../workflows/whatsapp-enhanced-serper.json');
  if (!fs.existsSync(workflowPath)) {
    console.error('Error: Enhanced workflow file not found');
    process.exit(1);
  }

  const workflowData = JSON.parse(fs.readFileSync(workflowPath, 'utf-8'));
  console.log(`Loaded workflow: ${workflowData.name}`);

  // Check existing workflows
  console.log('\nChecking existing workflows...');
  const workflows = await listWorkflows();
  console.log(`Found ${workflows.length} workflows`);

  const existingWorkflow = workflows.find(w =>
    w.name === workflowData.name ||
    w.name === 'WhatsApp ShamabSmart Production' ||
    w.name.includes('WhatsApp') && w.name.includes('Enhanced')
  );

  if (existingWorkflow) {
    console.log(`\nFound existing workflow: "${existingWorkflow.name}" (ID: ${existingWorkflow.id})`);
    console.log('Updating workflow...');

    const updated = await updateWorkflow(existingWorkflow.id, {
      name: workflowData.name,
      nodes: workflowData.nodes,
      connections: workflowData.connections,
      settings: workflowData.settings
    });

    if (updated) {
      console.log('Workflow updated successfully!');
    }
  } else {
    console.log('\nCreating new workflow...');
    const created = await createWorkflow(workflowData);

    if (created) {
      console.log(`Workflow created successfully! ID: ${created.id}`);
    }
  }

  // Check credentials
  console.log('\n' + '='.repeat(60));
  console.log('Credential Check');
  console.log('='.repeat(60));

  const credentials = await listCredentials();
  console.log(`\nFound ${credentials.length} credentials:`);

  const requiredCreds = [
    { name: 'Twilio Auth', type: 'httpBasicAuth' },
    { name: 'Supabase Auth', type: 'httpHeaderAuth' },
    { name: 'Cohere API', type: 'httpHeaderAuth' },
    { name: 'Pinecone API', type: 'httpHeaderAuth' },
    { name: 'Serper API', type: 'httpHeaderAuth' },
    { name: 'Groq API', type: 'groqApi' }
  ];

  const missing = [];

  for (const req of requiredCreds) {
    const found = credentials.find(c =>
      c.name.toLowerCase().includes(req.name.toLowerCase().split(' ')[0])
    );

    if (found) {
      console.log(`  [✓] ${req.name} - Found as "${found.name}"`);
    } else {
      console.log(`  [✗] ${req.name} - MISSING`);
      missing.push(req);
    }
  }

  if (missing.length > 0) {
    console.log('\n' + '='.repeat(60));
    console.log('Missing Credentials - Setup Instructions');
    console.log('='.repeat(60));

    for (const cred of missing) {
      console.log(`\n${cred.name}:`);

      if (cred.name === 'Serper API') {
        console.log('  1. Go to https://serper.dev/ and sign up');
        console.log('  2. Get your API key from dashboard');
        console.log('  3. In n8n: Credentials → Add → Header Auth');
        console.log('  4. Name: "Serper API"');
        console.log('  5. Header Name: X-API-KEY');
        console.log('  6. Header Value: [your_serper_api_key]');
      } else if (cred.name === 'Groq API') {
        console.log('  1. In n8n: Credentials → Add → Groq API');
        console.log(`  2. API Key: ${process.env.GROQ_API_KEY ? '[Found in .env]' : '[Set GROQ_API_KEY in .env]'}`);
      }
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('Next Steps');
  console.log('='.repeat(60));
  console.log(`
1. Open n8n: ${N8N_URL}
2. Navigate to the workflow: "${workflowData.name}"
3. Verify all credential connections (click each node)
4. Create any missing credentials (see above)
5. Activate the workflow
6. Test with a WhatsApp message: "Extension officer Njoro"
`);

  // Verify Serper API key in .env
  if (!process.env.SERPER_API_KEY || process.env.SERPER_API_KEY === 'your_serper_api_key_here') {
    console.log('⚠️  IMPORTANT: Add your Serper API key to .env:');
    console.log('   SERPER_API_KEY=your_actual_key_here\n');
  }
}

main().catch(console.error);

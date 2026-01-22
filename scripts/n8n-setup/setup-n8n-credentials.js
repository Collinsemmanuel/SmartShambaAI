/**
 * ShamabSmart n8n Automated Setup Script
 *
 * This script uses Playwright to:
 * 1. Login to n8n instance
 * 2. Create required credentials (Cohere, Groq, Pinecone, Supabase, Twilio)
 * 3. Set environment variables
 * 4. Import WhatsApp workflow
 * 5. Test the setup
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Configuration from environment
const config = {
  n8n: {
    url: process.env.N8N_INSTANCE_URL || 'https://n8n.srv952367.hstgr.cloud',
    email: process.env.email?.trim() || 'emmanuelkibet42018@gmail.com',
    password: process.env.password?.trim() || 'Saidalink202'
  },
  credentials: {
    cohere: {
      name: 'Cohere API',
      type: 'httpHeaderAuth',
      headerName: 'Authorization',
      headerValue: `Bearer ${process.env.COHERE_API_KEY}`
    },
    groq: {
      name: 'Groq API',
      type: 'httpHeaderAuth',
      headerName: 'Authorization',
      headerValue: `Bearer ${process.env.GROQ_API_KEY}`
    },
    pinecone: {
      name: 'Pinecone API',
      type: 'httpHeaderAuth',
      headerName: 'Api-Key',
      headerValue: process.env.PINECONE_API_KEY
    },
    supabase: {
      name: 'Supabase API',
      type: 'httpHeaderAuth',
      headerName: 'apikey',
      headerValue: process.env.ANON_KEY
    },
    twilio: {
      name: 'Twilio API',
      type: 'httpBasicAuth',
      username: process.env.TWILIO_ACCOUNT_SID,
      password: process.env.TWILIO_AUTH_TOKEN
    }
  },
  envVars: {
    SUPABASE_URL: process.env.PROJECT_URL,
    PROJECT_URL: process.env.PROJECT_URL,
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
    TWILIO_WHATSAPP_NUMBER: process.env.TWILIO_WHATSAPP_NUMBER
  }
};

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function login(page) {
  console.log('🔐 Logging into n8n...');

  await page.goto(config.n8n.url);
  await sleep(2000);

  // Check if already logged in
  const isLoggedIn = await page.locator('[data-test-id="main-sidebar"]').isVisible().catch(() => false);
  if (isLoggedIn) {
    console.log('✅ Already logged in');
    return true;
  }

  // Wait for login form
  await page.waitForSelector('input[type="email"], input[name="email"], input[placeholder*="mail"]', { timeout: 10000 });

  // Fill login form
  const emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="mail"]').first();
  await emailInput.fill(config.n8n.email);

  const passwordInput = page.locator('input[type="password"]').first();
  await passwordInput.fill(config.n8n.password);

  // Click sign in button
  const signInButton = page.locator('button:has-text("Sign in"), button:has-text("Log in"), button[type="submit"]').first();
  await signInButton.click();

  // Wait for dashboard
  await page.waitForSelector('[data-test-id="main-sidebar"], .sidebar, [class*="sidebar"]', { timeout: 30000 });
  console.log('✅ Logged in successfully');

  return true;
}

async function navigateToCredentials(page) {
  console.log('📁 Navigating to credentials...');

  // Click on settings/credentials in sidebar
  const credentialsLink = page.locator('a[href*="credential"], [data-test-id="menu-item-credentials"]').first();
  if (await credentialsLink.isVisible()) {
    await credentialsLink.click();
  } else {
    // Try via URL
    await page.goto(`${config.n8n.url}/home/credentials`);
  }

  await sleep(2000);
  console.log('✅ On credentials page');
}

async function createHttpHeaderCredential(page, cred) {
  console.log(`➕ Creating credential: ${cred.name}`);

  // Click add credential button
  const addButton = page.locator('button:has-text("Add"), button:has-text("Create"), [data-test-id="resources-list-add"]').first();
  await addButton.click();
  await sleep(1000);

  // Search for HTTP Header Auth
  const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchInput.fill('Header Auth');
  await sleep(500);

  // Select HTTP Header Auth
  const headerAuthOption = page.locator('text=Header Auth').first();
  await headerAuthOption.click();
  await sleep(1000);

  // Fill credential details
  const nameInput = page.locator('input[name="name"], input[placeholder*="name"]').first();
  await nameInput.clear();
  await nameInput.fill(cred.name);

  // Fill header name
  const headerNameInput = page.locator('input[name*="headerName"], input[placeholder*="Name"]').first();
  if (await headerNameInput.isVisible()) {
    await headerNameInput.fill(cred.headerName);
  }

  // Fill header value
  const headerValueInput = page.locator('input[name*="headerValue"], input[type="password"]').first();
  if (await headerValueInput.isVisible()) {
    await headerValueInput.fill(cred.headerValue);
  }

  // Save
  const saveButton = page.locator('button:has-text("Save"), button:has-text("Create")').first();
  await saveButton.click();
  await sleep(2000);

  console.log(`✅ Created: ${cred.name}`);
}

async function createHttpBasicCredential(page, cred) {
  console.log(`➕ Creating credential: ${cred.name}`);

  // Click add credential button
  const addButton = page.locator('button:has-text("Add"), button:has-text("Create"), [data-test-id="resources-list-add"]').first();
  await addButton.click();
  await sleep(1000);

  // Search for HTTP Basic Auth
  const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchInput.fill('Basic Auth');
  await sleep(500);

  // Select HTTP Basic Auth
  const basicAuthOption = page.locator('text=Basic Auth').first();
  await basicAuthOption.click();
  await sleep(1000);

  // Fill credential details
  const nameInput = page.locator('input[name="name"], input[placeholder*="name"]').first();
  await nameInput.clear();
  await nameInput.fill(cred.name);

  // Fill username
  const usernameInput = page.locator('input[name*="user"], input[placeholder*="User"]').first();
  if (await usernameInput.isVisible()) {
    await usernameInput.fill(cred.username);
  }

  // Fill password
  const passwordInput = page.locator('input[type="password"]').first();
  if (await passwordInput.isVisible()) {
    await passwordInput.fill(cred.password);
  }

  // Save
  const saveButton = page.locator('button:has-text("Save"), button:has-text("Create")').first();
  await saveButton.click();
  await sleep(2000);

  console.log(`✅ Created: ${cred.name}`);
}

async function setupEnvironmentVariables(page) {
  console.log('⚙️ Setting up environment variables...');

  // Navigate to settings
  await page.goto(`${config.n8n.url}/settings/environments`);
  await sleep(2000);

  // This might not work for all n8n versions - environment variables
  // are sometimes set at server level, not through UI
  console.log('ℹ️ Note: Environment variables may need to be set in n8n server configuration');
  console.log('📝 Required variables:');
  for (const [key, value] of Object.entries(config.envVars)) {
    if (value) {
      console.log(`   ${key}=${value.substring(0, 20)}...`);
    }
  }
}

async function importWorkflow(page, workflowPath) {
  const workflowName = path.basename(workflowPath, '.json');
  console.log(`📥 Importing workflow: ${workflowName}`);

  // Navigate to workflows
  await page.goto(`${config.n8n.url}/home/workflows`);
  await sleep(2000);

  // Click import button
  const importButton = page.locator('button:has-text("Import"), [data-test-id="workflow-import-button"]').first();
  if (await importButton.isVisible()) {
    await importButton.click();
    await sleep(1000);

    // Select file import
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(workflowPath);
    await sleep(3000);

    console.log(`✅ Imported: ${workflowName}`);
  } else {
    console.log('⚠️ Import button not found - may need manual import');
  }
}

async function testWorkflowWebhook() {
  console.log('🧪 Testing WhatsApp webhook...');

  const testPayload = {
    From: 'whatsapp:+254712345678',
    To: config.envVars.TWILIO_WHATSAPP_NUMBER,
    Body: 'test',
    MessageSid: 'SM_TEST_' + Date.now(),
    ProfileName: 'Test User'
  };

  const webhookUrl = `${config.n8n.url}/webhook/whatsapp-webhook`;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams(testPayload).toString()
    });

    if (response.ok) {
      console.log('✅ Webhook test successful');
    } else {
      console.log(`⚠️ Webhook returned status: ${response.status}`);
    }
  } catch (error) {
    console.log(`⚠️ Webhook test failed: ${error.message}`);
    console.log('   This is expected if workflow is not activated');
  }
}

async function main() {
  console.log('🚀 ShamabSmart n8n Setup Script');
  console.log('================================\n');

  const browser = await chromium.launch({
    headless: false, // Set to true for headless mode
    slowMo: 500 // Slow down for visibility
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Step 1: Login
    await login(page);
    await sleep(2000);

    // Step 2: Navigate to credentials
    await navigateToCredentials(page);

    // Step 3: Create credentials
    // Note: We'll create them one by one with error handling

    const credentialsToCreate = [
      { ...config.credentials.cohere, createFn: createHttpHeaderCredential },
      { ...config.credentials.groq, createFn: createHttpHeaderCredential },
      { ...config.credentials.pinecone, createFn: createHttpHeaderCredential },
      { ...config.credentials.supabase, createFn: createHttpHeaderCredential },
      { ...config.credentials.twilio, createFn: createHttpBasicCredential }
    ];

    for (const cred of credentialsToCreate) {
      try {
        if (cred.type === 'httpHeaderAuth') {
          await createHttpHeaderCredential(page, cred);
        } else if (cred.type === 'httpBasicAuth') {
          await createHttpBasicCredential(page, cred);
        }
        await sleep(1000);
        await navigateToCredentials(page); // Return to credentials list
      } catch (error) {
        console.log(`⚠️ Error creating ${cred.name}: ${error.message}`);
      }
    }

    // Step 4: Setup environment variables (info only)
    await setupEnvironmentVariables(page);

    // Step 5: Import workflows
    const workflowsDir = path.join(__dirname, '../../workflows');
    const workflows = [
      'whatsapp-message-handler.json',
      'telegram-message-handler.json'
    ];

    for (const workflow of workflows) {
      const workflowPath = path.join(workflowsDir, workflow);
      if (fs.existsSync(workflowPath)) {
        try {
          await importWorkflow(page, workflowPath);
        } catch (error) {
          console.log(`⚠️ Error importing ${workflow}: ${error.message}`);
        }
      }
    }

    // Step 6: Test webhook
    await testWorkflowWebhook();

    console.log('\n================================');
    console.log('🎉 Setup complete!');
    console.log('\nNext steps:');
    console.log('1. Verify credentials in n8n UI');
    console.log('2. Update workflow credential references if needed');
    console.log('3. Activate the workflows');
    console.log('4. Configure Twilio webhook URL');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    throw error;
  } finally {
    // Keep browser open for manual verification
    console.log('\n📌 Browser kept open for verification. Close manually when done.');
    // await browser.close();
  }
}

// Run the script
main().catch(console.error);

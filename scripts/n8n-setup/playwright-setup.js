/**
 * ShamabSmart n8n Playwright Setup
 *
 * Automates:
 * 1. Login to n8n
 * 2. Create credentials
 * 3. Import workflows
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const N8N_URL = process.env.N8N_INSTANCE_URL || 'https://n8n.srv952367.hstgr.cloud';
const EMAIL = 'emmanuelkibet42018@gmail.com';
const PASSWORD = 'Saidalink202';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function dismissModals(page) {
  try {
    await page.keyboard.press('Escape');
    await sleep(500);
  } catch (e) {}
}

async function login(page) {
  console.log('🔐 Logging into n8n...');

  await page.goto(N8N_URL);
  await sleep(4000);

  // Check if we're on the login page or already logged in
  const url = page.url();
  console.log(`   Current URL: ${url}`);

  // If already at home/workflows, we're logged in
  if (url.includes('/home') || url.includes('/workflow')) {
    console.log('✅ Already logged in');
    return true;
  }

  // Check for login form
  const emailInput = page.locator('input[type="email"], input[name="email"], input[placeholder*="Email"]').first();
  const isLoginPage = await emailInput.isVisible().catch(() => false);

  if (!isLoginPage) {
    console.log('✅ Already logged in (no login form found)');
    return true;
  }

  console.log('   Filling login form...');

  // Fill login form
  await emailInput.fill(EMAIL);
  await sleep(500);

  const passwordInput = page.locator('input[type="password"]').first();
  await passwordInput.fill(PASSWORD);
  await sleep(500);

  // Click sign in button
  const submitBtn = page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Log in")').first();
  await submitBtn.click();

  // Wait for navigation or dashboard element
  console.log('   Waiting for login to complete...');
  await sleep(5000);

  // Check if login succeeded
  const newUrl = page.url();
  if (newUrl.includes('/home') || newUrl.includes('/workflow')) {
    console.log('✅ Logged in successfully');
    return true;
  }

  // Check for dashboard elements
  const dashboardElement = page.locator('[data-test-id="main-sidebar"], .sidebar, nav').first();
  if (await dashboardElement.isVisible().catch(() => false)) {
    console.log('✅ Logged in successfully');
    return true;
  }

  console.log('⚠️ Login status unclear, continuing...');
  return true;
}

async function goToCredentials(page) {
  console.log('📁 Going to credentials page...');
  await page.goto(`${N8N_URL}/home/credentials`);
  await sleep(3000);
  await dismissModals(page);
}

async function createHeaderAuthCredential(page, name, headerName, headerValue) {
  console.log(`➕ Creating: ${name}`);

  try {
    await goToCredentials(page);

    // Click the "Add Credential" button
    const addBtn = page.locator('[data-test-id="resources-list-add"], button:has-text("Add credential"), button:has-text("Add")').first();
    await addBtn.click();
    await sleep(2000);

    // Search for Header Auth
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Header Auth');
      await sleep(1500);
    }

    // Click on Header Auth credential type
    const headerAuthOption = page.locator('div:has-text("Header Auth")').first();
    await headerAuthOption.click();
    await sleep(2000);

    // Now we should be in the credential edit form
    // Fill the name
    const nameInput = page.locator('input[name="name"]').first();
    if (await nameInput.isVisible()) {
      await nameInput.clear();
      await nameInput.fill(name);
    }

    // Fill header name field
    const allInputs = await page.locator('input').all();
    for (const input of allInputs) {
      const placeholder = await input.getAttribute('placeholder').catch(() => '');
      const inputName = await input.getAttribute('name').catch(() => '');

      if (placeholder?.toLowerCase().includes('name') || inputName?.includes('name')) {
        const value = await input.inputValue();
        if (!value || value === name) continue; // Skip the credential name field
        await input.fill(headerName);
        break;
      }
    }

    // Fill header value (usually a password field)
    const passwordInputs = await page.locator('input[type="password"]').all();
    if (passwordInputs.length > 0) {
      await passwordInputs[0].fill(headerValue);
    }

    // Click Save/Create
    const saveBtn = page.locator('button:has-text("Save"), button:has-text("Create")').first();
    await saveBtn.click();
    await sleep(2000);

    console.log(`   ✅ Created: ${name}`);
    return true;
  } catch (error) {
    console.log(`   ⚠️ Error: ${error.message.substring(0, 100)}`);
    await dismissModals(page);
    return false;
  }
}

async function createBasicAuthCredential(page, name, username, password) {
  console.log(`➕ Creating: ${name}`);

  try {
    await goToCredentials(page);

    // Click the "Add Credential" button
    const addBtn = page.locator('[data-test-id="resources-list-add"], button:has-text("Add credential"), button:has-text("Add")').first();
    await addBtn.click();
    await sleep(2000);

    // Search for Basic Auth
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Basic Auth');
      await sleep(1500);
    }

    // Click on Basic Auth credential type
    const basicAuthOption = page.locator('div:has-text("Basic Auth")').first();
    await basicAuthOption.click();
    await sleep(2000);

    // Fill the name
    const nameInput = page.locator('input[name="name"]').first();
    if (await nameInput.isVisible()) {
      await nameInput.clear();
      await nameInput.fill(name);
    }

    // Fill username and password fields
    const allInputs = await page.locator('input').all();
    for (const input of allInputs) {
      const type = await input.getAttribute('type').catch(() => '');
      const placeholder = await input.getAttribute('placeholder').catch(() => '');

      if (type === 'password') {
        await input.fill(password);
      } else if (placeholder?.toLowerCase().includes('user')) {
        await input.fill(username);
      }
    }

    // Click Save/Create
    const saveBtn = page.locator('button:has-text("Save"), button:has-text("Create")').first();
    await saveBtn.click();
    await sleep(2000);

    console.log(`   ✅ Created: ${name}`);
    return true;
  } catch (error) {
    console.log(`   ⚠️ Error: ${error.message.substring(0, 100)}`);
    await dismissModals(page);
    return false;
  }
}

async function importWorkflow(page, workflowPath) {
  const name = path.basename(workflowPath, '.json');
  console.log(`📥 Importing: ${name}`);

  try {
    // Go to workflows page
    await page.goto(`${N8N_URL}/home/workflows`);
    await sleep(3000);
    await dismissModals(page);

    // Look for import menu or button
    // Try clicking on the more options or import button
    const importBtn = page.locator('[data-test-id="workflow-import-button"], button:has-text("Import")').first();

    if (await importBtn.isVisible().catch(() => false)) {
      await importBtn.click();
      await sleep(1000);

      // Look for file input
      const fileInput = page.locator('input[type="file"]');
      if (await fileInput.count() > 0) {
        await fileInput.setInputFiles(workflowPath);
        await sleep(3000);
        console.log(`   ✅ Imported: ${name}`);
        return true;
      }
    }

    console.log(`   ⚠️ Import button not found, try manual import`);
    return false;
  } catch (error) {
    console.log(`   ⚠️ Error: ${error.message.substring(0, 100)}`);
    return false;
  }
}

async function setEnvironmentVariables(page) {
  console.log('⚙️ Setting environment variables...');

  try {
    await page.goto(`${N8N_URL}/settings/environments`);
    await sleep(3000);

    // This feature may not be available in all n8n versions
    console.log('   ℹ️ Environment variables may need server-level configuration');

    // Display required variables
    console.log('   Required variables:');
    console.log(`   - SUPABASE_URL: ${process.env.PROJECT_URL}`);
    console.log(`   - PROJECT_URL: ${process.env.PROJECT_URL}`);
    console.log(`   - TELEGRAM_BOT_TOKEN: ${process.env.TELEGRAM_BOT_TOKEN?.substring(0, 20)}...`);
    console.log(`   - TWILIO_ACCOUNT_SID: ${process.env.TWILIO_ACCOUNT_SID}`);
    console.log(`   - TWILIO_AUTH_TOKEN: [hidden]`);
    console.log(`   - TWILIO_WHATSAPP_NUMBER: ${process.env.TWILIO_WHATSAPP_NUMBER}`);

    return true;
  } catch (error) {
    console.log(`   ⚠️ ${error.message.substring(0, 100)}`);
    return false;
  }
}

async function main() {
  console.log('🚀 ShamabSmart n8n Playwright Setup');
  console.log('====================================\n');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 200,
    args: ['--start-maximized']
  });

  const context = await browser.newContext({
    viewport: { width: 1400, height: 900 }
  });
  const page = await context.newPage();

  try {
    // Step 1: Login
    await login(page);
    await sleep(2000);

    // Step 2: Create credentials
    console.log('\n📦 Creating credentials...\n');

    await createHeaderAuthCredential(
      page,
      'Cohere API',
      'Authorization',
      `Bearer ${process.env.COHERE_API_KEY}`
    );

    await createHeaderAuthCredential(
      page,
      'Groq API',
      'Authorization',
      `Bearer ${process.env.GROQ_API_KEY}`
    );

    await createHeaderAuthCredential(
      page,
      'Pinecone API',
      'Api-Key',
      process.env.PINECONE_API_KEY
    );

    await createHeaderAuthCredential(
      page,
      'Supabase API',
      'apikey',
      process.env.ANON_KEY
    );

    await createBasicAuthCredential(
      page,
      'Twilio API',
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    // Step 3: Import workflows
    console.log('\n📥 Importing workflows...\n');

    const workflowsDir = path.join(__dirname, '../../workflows');
    await importWorkflow(page, path.join(workflowsDir, 'whatsapp-message-handler.json'));
    await importWorkflow(page, path.join(workflowsDir, 'telegram-message-handler.json'));

    // Step 4: Environment variables info
    console.log('\n');
    await setEnvironmentVariables(page);

    console.log('\n====================================');
    console.log('✅ Playwright setup complete!');
    console.log('\n📋 Next steps:');
    console.log('   1. Verify credentials in n8n UI');
    console.log('   2. Open workflows and link credentials');
    console.log('   3. Activate workflows');
    console.log('   4. Configure Twilio webhook');
    console.log('\n📌 Browser stays open for 5 minutes.');

    // Keep browser open for verification
    await page.waitForTimeout(300000);

  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    console.log('\n📌 Browser stays open. Check manually.');
    await page.waitForTimeout(60000);
  } finally {
    await browser.close();
  }
}

main().catch(console.error);

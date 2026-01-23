/**
 * Update n8n workflow via UI using Playwright
 */

require('dotenv').config();
const { chromium } = require('playwright');
const fs = require('fs');

const N8N_URL = 'https://n8n.srv952367.hstgr.cloud';
const EMAIL = process.env.email?.trim();
const PASSWORD = process.env.password?.trim();
const WORKFLOW_ID = 'AiRkahLoQMPKlNSn';

async function updateWorkflow() {
  console.log('Launching browser...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    // Navigate to n8n
    console.log('Navigating to n8n...');
    await page.goto(N8N_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);

    // Check if login needed
    const url = page.url();
    console.log('Current URL:', url);

    if (url.includes('signin') || await page.$('input[type="email"]')) {
      console.log('Logging in...');

      // Wait for email input
      await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });

      // Fill credentials
      await page.fill('input[type="email"], input[name="email"]', EMAIL);
      await page.fill('input[type="password"]', PASSWORD);

      // Click sign in
      await page.click('button[type="submit"]');

      // Wait for navigation
      await page.waitForTimeout(5000);
      console.log('Logged in. URL:', page.url());
    }

    // Navigate to workflow
    console.log('Opening workflow...');
    await page.goto(`${N8N_URL}/workflow/${WORKFLOW_ID}`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(3000);

    // Take screenshot
    await page.screenshot({ path: '/tmp/n8n-workflow-view.png', fullPage: true });
    console.log('Screenshot saved to /tmp/n8n-workflow-view.png');

    // Try to find and click on the AI Agent node
    console.log('Looking for AI Agent node...');

    // Click on the canvas first to ensure it's focused
    await page.click('.workflow-canvas, [class*="canvas"]').catch(() => {});

    // Try to find the AI Agent node by text
    const aiAgentNode = await page.$('text=AI Agent');
    if (aiAgentNode) {
      console.log('Found AI Agent node, double-clicking...');
      await aiAgentNode.dblclick();
      await page.waitForTimeout(2000);

      // Take screenshot of node panel
      await page.screenshot({ path: '/tmp/n8n-ai-agent-panel.png', fullPage: true });
      console.log('AI Agent panel screenshot saved');
    }

    // Try to access the workflow JSON via browser console
    console.log('Extracting current workflow state...');
    const workflowState = await page.evaluate(() => {
      // Try to get workflow from store or window
      if (window.__n8n__) {
        return window.__n8n__;
      }
      // Try localStorage
      const keys = Object.keys(localStorage).filter(k => k.includes('workflow'));
      return { localStorage: keys };
    });

    console.log('Workflow state:', JSON.stringify(workflowState).substring(0, 500));

    // Final screenshot
    await page.screenshot({ path: '/tmp/n8n-final.png', fullPage: true });

    console.log('\n=== SUMMARY ===');
    console.log('The workflow is open in n8n.');
    console.log('Due to UI complexity, manual updates are recommended.');
    console.log('See: docs/MANUAL-WORKFLOW-UPDATE.md for step-by-step instructions.');

  } catch (error) {
    console.error('Error:', error.message);
    await page.screenshot({ path: '/tmp/n8n-error.png', fullPage: true });
  } finally {
    await browser.close();
  }
}

updateWorkflow().catch(console.error);

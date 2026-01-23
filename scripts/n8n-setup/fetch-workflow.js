/**
 * Fetch current workflow from n8n using Playwright
 */

require('dotenv').config();
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const N8N_URL = process.env.N8N_INSTANCE_URL || 'https://n8n.srv952367.hstgr.cloud';
const EMAIL = process.env.email?.trim();
const PASSWORD = process.env.password?.trim();
const WORKFLOW_ID = 'AiRkahLoQMPKlNSn';

async function fetchWorkflow() {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Go to n8n
    console.log(`Navigating to ${N8N_URL}...`);
    await page.goto(N8N_URL, { waitUntil: 'networkidle', timeout: 60000 });

    // Check if we need to login
    const currentUrl = page.url();
    console.log('Current URL:', currentUrl);

    if (currentUrl.includes('signin') || currentUrl.includes('login')) {
      console.log('Login required...');

      // Fill login form
      await page.waitForSelector('input[type="email"], input[name="email"], input[placeholder*="email"]', { timeout: 10000 });
      await page.fill('input[type="email"], input[name="email"], input[placeholder*="email"]', EMAIL);
      await page.fill('input[type="password"], input[name="password"]', PASSWORD);

      // Click sign in button
      await page.click('button[type="submit"], button:has-text("Sign in"), button:has-text("Login")');

      // Wait for navigation
      await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(3000);

      console.log('Logged in, current URL:', page.url());
    }

    // Navigate to the specific workflow
    const workflowUrl = `${N8N_URL}/workflow/${WORKFLOW_ID}`;
    console.log(`Navigating to workflow: ${workflowUrl}`);
    await page.goto(workflowUrl, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(3000);

    // Try to get workflow data from the page
    console.log('Extracting workflow data...');

    // Take a screenshot for debugging
    await page.screenshot({ path: '/tmp/n8n-workflow.png', fullPage: true });
    console.log('Screenshot saved to /tmp/n8n-workflow.png');

    // Try to extract workflow JSON from page state or API
    const workflowData = await page.evaluate(async () => {
      // Try to get from window state
      if (window.__n8n_workflow__) {
        return window.__n8n_workflow__;
      }

      // Try to get from localStorage
      const stored = localStorage.getItem('workflow');
      if (stored) {
        return JSON.parse(stored);
      }

      // Return page content info
      return {
        title: document.title,
        url: window.location.href,
        bodyText: document.body.innerText.substring(0, 2000)
      };
    });

    console.log('\nWorkflow info:', JSON.stringify(workflowData, null, 2).substring(0, 1000));

    // Try to export via UI
    console.log('\nAttempting to export workflow via menu...');

    // Look for menu or export button
    const menuButton = await page.$('[data-test-id="workflow-menu"], button:has-text("..."), [class*="menu"]');
    if (menuButton) {
      await menuButton.click();
      await page.waitForTimeout(1000);

      // Look for download/export option
      const exportOption = await page.$('text=Download, text=Export');
      if (exportOption) {
        // Set up download handler
        const [download] = await Promise.all([
          page.waitForEvent('download', { timeout: 10000 }).catch(() => null),
          exportOption.click()
        ]);

        if (download) {
          const downloadPath = path.join(__dirname, '../../workflows/current-production.json');
          await download.saveAs(downloadPath);
          console.log(`Workflow downloaded to: ${downloadPath}`);
        }
      }
    }

    // Get all visible nodes info
    console.log('\nExtracting visible node information...');
    const nodesInfo = await page.evaluate(() => {
      const nodes = document.querySelectorAll('[class*="node"], [data-test-id*="node"]');
      return Array.from(nodes).map(node => ({
        text: node.innerText?.substring(0, 100),
        classes: node.className
      })).slice(0, 20);
    });

    console.log('Visible nodes:', JSON.stringify(nodesInfo, null, 2));

    // Get page HTML for analysis
    const pageContent = await page.content();
    fs.writeFileSync('/tmp/n8n-page.html', pageContent);
    console.log('\nPage HTML saved to /tmp/n8n-page.html');

  } catch (error) {
    console.error('Error:', error.message);
    await page.screenshot({ path: '/tmp/n8n-error.png', fullPage: true });
    console.log('Error screenshot saved to /tmp/n8n-error.png');
  } finally {
    await browser.close();
  }
}

fetchWorkflow().catch(console.error);

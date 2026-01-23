/**
 * Update Format Response node in n8n workflow using Playwright
 * Fixes the function call artifacts issue
 */

require('dotenv').config();
const { chromium } = require('playwright');

const N8N_URL = 'https://n8n.srv952367.hstgr.cloud';
const EMAIL = process.env.email?.trim();
const PASSWORD = process.env.password?.trim();
const WORKFLOW_ID = 'AiRkahLoQMPKlNSn';

// The fixed Format Response code
const FIXED_CODE = `const extractData = $('Extract Message Data').first().json;
const aiResponse = $input.first().json;

let responseText = aiResponse.output || aiResponse.text || 'Samahani, please try again or type *help*.';

// Clean for WhatsApp - Remove function calls and artifacts
responseText = responseText
  // Remove <function=...>...</function> patterns
  .replace(/<function=[^>]*>[\\s\\S]*?<\\/function>/gi, '')
  .replace(/<function>[\\s\\S]*?<\\/function>/gi, '')
  // Remove [function]...[/function] patterns
  .replace(/\\[function[^\\]]*\\][\\s\\S]*?\\[\\/function\\]/gi, '')
  // Remove {{ }} template artifacts
  .replace(/\\{\\{[\\s\\S]*?\\}\\}/g, '')
  // Remove code blocks
  .replace(/\\\`\\\`\\\`[\\s\\S]*?\\\`\\\`\\\`/g, '')
  // Remove tool indicators
  .replace(/\\[Tool:.*?\\]/gi, '')
  .replace(/\\[Searching.*?\\]/gi, '')
  .replace(/\\[Using.*?\\]/gi, '')
  // Remove "thinking" messages
  .replace(/Searching knowledge base\\.\\.\\./gi, '')
  .replace(/Let me search\\.\\.\\./gi, '')
  .replace(/Subiri kidogo\\.\\.\\./gi, '')
  .replace(/Nitakusaidia.*?Subiri.*?\\.\\.\\./gi, '')
  // Convert markdown headers to WhatsApp bold
  .replace(/^###\\s+(.+)$/gm, '*$1*')
  .replace(/^##\\s+(.+)$/gm, '*$1*')
  .replace(/^#\\s+(.+)$/gm, '*$1*')
  // Convert **bold** to *bold*
  .replace(/\\*\\*(.+?)\\*\\*/g, '*$1*')
  // Convert markdown links to plain text
  .replace(/\\[([^\\]]+)\\]\\(([^)]+)\\)/g, '$1: $2')
  // Remove excessive newlines
  .replace(/\\n{3,}/g, '\\n\\n')
  .trim();

// Final cleanup - remove any remaining HTML-like tags
responseText = responseText.replace(/<[^>]+>/g, '');

// Truncate if too long for WhatsApp
if (responseText.length > 1500) {
  responseText = responseText.substring(0, 1450) + '...';
}

// Add footer
responseText += '\\n\\n_Type *help* for menu | *contacts* for offices 📞_';

return {
  json: {
    to_number: extractData.whatsapp_number,
    response_text: responseText,
    user_message: extractData.text,
    sessionId: extractData.sessionId
  }
};`;

async function updateFormatResponse() {
  console.log('🚀 Launching browser...');
  console.log(`📧 Email: ${EMAIL}`);

  const browser = await chromium.launch({
    headless: true, // Headless for stability
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process'
    ]
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    ignoreHTTPSErrors: true,
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  // Set longer default timeout
  page.setDefaultTimeout(120000);

  try {
    // Navigate to n8n
    console.log('🌐 Navigating to n8n...');
    await page.goto(N8N_URL, { waitUntil: 'load', timeout: 120000 });
    await page.waitForTimeout(5000);

    // Check if login needed
    const currentUrl = page.url();
    console.log('📍 Current URL:', currentUrl);

    if (currentUrl.includes('signin') || await page.$('input[type="email"]')) {
      console.log('🔐 Logging in...');

      // Wait for email input
      await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 15000 });

      // Fill credentials
      await page.fill('input[type="email"], input[name="email"]', EMAIL);
      await page.waitForTimeout(500);
      await page.fill('input[type="password"]', PASSWORD);
      await page.waitForTimeout(500);

      // Click sign in
      await page.click('button[type="submit"]');

      // Wait for navigation
      await page.waitForTimeout(5000);
      console.log('✅ Logged in. URL:', page.url());
    }

    // Navigate to workflow
    console.log('📂 Opening workflow...');
    await page.goto(`${N8N_URL}/workflow/${WORKFLOW_ID}`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForTimeout(5000);

    // Take screenshot
    await page.screenshot({ path: '/tmp/n8n-01-workflow-loaded.png', fullPage: true });
    console.log('📸 Screenshot: /tmp/n8n-01-workflow-loaded.png');

    // Find and click on the "Format Response" node
    console.log('🔍 Looking for "Format Response" node...');

    // Try multiple selectors to find the node
    const nodeSelectors = [
      'text=Format Response',
      '[data-name="Format Response"]',
      '.node-name:has-text("Format Response")',
      'div:has-text("Format Response")'
    ];

    let nodeFound = false;
    for (const selector of nodeSelectors) {
      try {
        const node = await page.$(selector);
        if (node) {
          console.log(`✅ Found node with selector: ${selector}`);

          // Double-click to open the node
          await node.dblclick();
          await page.waitForTimeout(2000);
          nodeFound = true;

          await page.screenshot({ path: '/tmp/n8n-02-node-clicked.png', fullPage: true });
          console.log('📸 Screenshot: /tmp/n8n-02-node-clicked.png');
          break;
        }
      } catch (e) {
        continue;
      }
    }

    if (!nodeFound) {
      // Try clicking directly on canvas elements
      console.log('🔄 Trying alternative approach - searching all nodes...');

      const allText = await page.evaluate(() => document.body.innerText);
      if (allText.includes('Format Response')) {
        console.log('✅ "Format Response" text found on page');

        // Find clickable node elements
        const nodes = await page.$$('.vue-flow__node, [class*="node-box"], [class*="Node"]');
        console.log(`Found ${nodes.length} node elements`);

        for (const node of nodes) {
          const text = await node.innerText().catch(() => '');
          if (text.includes('Format Response')) {
            console.log('✅ Found Format Response node element');
            await node.dblclick();
            await page.waitForTimeout(2000);
            nodeFound = true;
            break;
          }
        }
      }
    }

    if (!nodeFound) {
      console.log('⚠️ Could not find Format Response node directly. Taking screenshot...');
      await page.screenshot({ path: '/tmp/n8n-nodes-debug.png', fullPage: true });

      // Try using keyboard shortcut to open node panel
      console.log('🔄 Trying Ctrl+F to search...');
      await page.keyboard.press('Control+f');
      await page.waitForTimeout(1000);
      await page.screenshot({ path: '/tmp/n8n-search-panel.png', fullPage: true });
    }

    // Look for code editor (CodeMirror or Monaco)
    console.log('📝 Looking for code editor...');

    const editorSelectors = [
      '.cm-content', // CodeMirror 6
      '.CodeMirror-code', // CodeMirror 5
      '.monaco-editor textarea',
      'textarea.code',
      '[data-testid="code-editor"]',
      '.el-textarea__inner',
      'textarea'
    ];

    let editorFound = false;
    for (const selector of editorSelectors) {
      try {
        const editor = await page.$(selector);
        if (editor) {
          console.log(`✅ Found editor with selector: ${selector}`);
          editorFound = true;

          // Take screenshot before editing
          await page.screenshot({ path: '/tmp/n8n-03-editor-found.png', fullPage: true });

          // For CodeMirror, we need to interact differently
          if (selector.includes('cm-')) {
            // CodeMirror 6 - use keyboard shortcuts
            await editor.click();
            await page.keyboard.press('Control+a'); // Select all
            await page.waitForTimeout(500);
            await page.keyboard.type(FIXED_CODE, { delay: 1 });
          } else {
            // Regular textarea
            await editor.fill(FIXED_CODE);
          }

          console.log('✅ Code updated in editor');
          await page.screenshot({ path: '/tmp/n8n-04-code-updated.png', fullPage: true });
          break;
        }
      } catch (e) {
        continue;
      }
    }

    if (!editorFound) {
      console.log('⚠️ Code editor not found. Please check the node panel manually.');
      await page.screenshot({ path: '/tmp/n8n-editor-debug.png', fullPage: true });
    }

    // Try to save the workflow
    console.log('💾 Saving workflow...');

    // Try Ctrl+S
    await page.keyboard.press('Control+s');
    await page.waitForTimeout(2000);

    // Or click save button
    const saveButton = await page.$('button:has-text("Save"), [data-test-id="workflow-save-button"]');
    if (saveButton) {
      await saveButton.click();
      await page.waitForTimeout(2000);
    }

    await page.screenshot({ path: '/tmp/n8n-05-after-save.png', fullPage: true });
    console.log('📸 Screenshot: /tmp/n8n-05-after-save.png');

    console.log('\n✅ Script completed!');
    console.log('Check screenshots in /tmp/ to verify the changes.');
    console.log('If automated update failed, use the manual instructions in docs/MANUAL-WORKFLOW-UPDATE.md');

  } catch (error) {
    console.error('❌ Error:', error.message);
    await page.screenshot({ path: '/tmp/n8n-error.png', fullPage: true });
    console.log('📸 Error screenshot: /tmp/n8n-error.png');
  } finally {
    console.log('\n🔄 Closing browser...');
    await browser.close();
  }
}

updateFormatResponse().catch(console.error);

const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 200 });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  page.setDefaultTimeout(60000);

  // Login
  await page.goto("https://n8n.srv952367.hstgr.cloud/signin", { timeout: 60000 });
  await page.waitForTimeout(3000);

  await page.fill("input", "emmanuelkibet42018@gmail.com");
  await page.fill('input[type="password"]', "Saidalink2025");
  await page.waitForTimeout(500);

  // Click sign in using JavaScript - more reliable
  await page.evaluate(() => document.querySelector("button").click());
  await page.waitForTimeout(5000);

  console.log("URL after login:", page.url());

  if (page.url().includes("home") || page.url().includes("workflow")) {
    console.log("\n=== LOGGED IN ===");

    // Go to workflow
    await page.goto("https://n8n.srv952367.hstgr.cloud/workflow/pWffwbHww45duxXO");
    await page.waitForTimeout(6000);

    // Dismiss modals
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1000);

    // Take screenshot of workflow
    await page.screenshot({ path: "/tmp/n8n-workflow-view.png", fullPage: true });
    console.log("Screenshot 1: /tmp/n8n-workflow-view.png");

    // Look for nodes with errors (usually have red indicators)
    const errorNodes = await page.locator(".has-issues, [class*='error'], .node-error").count();
    console.log("Error nodes found:", errorNodes);

    // Get all node names
    const nodes = await page.locator(".node-wrapper, [data-name]").all();
    console.log("\nNodes on canvas:", nodes.length);

    // Check for any notifications or error messages
    const notifications = await page.locator(".el-notification, .n8n-notice, .error-message, [role='alert']").allTextContents();
    if (notifications.length > 0) {
      console.log("\n=== NOTIFICATIONS ===");
      notifications.forEach(n => console.log(n.substring(0, 200)));
    }

    // Try to look at executions tab
    console.log("\nChecking executions...");
    const executionsTab = page.locator("[data-test-id='executions-tab'], button:has-text('Executions')");
    if (await executionsTab.count() > 0) {
      await executionsTab.first().click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: "/tmp/n8n-executions.png", fullPage: true });
      console.log("Screenshot 2: /tmp/n8n-executions.png");

      // Get execution list text
      const executionText = await page.locator("body").innerText();
      console.log("\n=== EXECUTIONS PAGE ===");
      console.log(executionText.substring(0, 2000));
    }

    // Try clicking on a failed execution to see error
    const failedExecution = page.locator(".execution-card.error, [class*='failed'], tr:has-text('Error')").first();
    if (await failedExecution.count() > 0) {
      console.log("\nClicking on failed execution...");
      await failedExecution.click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: "/tmp/n8n-error-detail.png", fullPage: true });
      console.log("Screenshot 3: /tmp/n8n-error-detail.png");

      const errorDetail = await page.locator("body").innerText();
      console.log("\n=== ERROR DETAILS ===");
      console.log(errorDetail.substring(0, 3000));
    }
  } else {
    console.log("Login failed");
  }

  console.log("\nBrowser stays open for 90 seconds...");
  await page.waitForTimeout(90000);
  await browser.close();
})().catch(e => console.error("Error:", e.message));

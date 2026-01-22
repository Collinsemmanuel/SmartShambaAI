const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 200 });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.setDefaultTimeout(60000);

  await page.goto("https://n8n.srv952367.hstgr.cloud/signin", { timeout: 60000 });
  await page.waitForTimeout(3000);

  // Dismiss any notifications
  try {
    const closeBtn = page.locator(".el-notification__closeBtn, [aria-label='close'], button:has-text('×')");
    if (await closeBtn.count() > 0) {
      await closeBtn.first().click();
      await page.waitForTimeout(500);
    }
  } catch(e) {}

  // Fill credentials
  console.log("Filling credentials...");
  await page.fill("input", "emmanuelkibet42018@gmail.com");
  await page.fill('input[type="password"]', "Saidalink2025");
  await page.waitForTimeout(1000);

  // Click button using multiple methods
  console.log("Clicking Sign in button...");

  // Method 1: Direct click
  try {
    await page.locator("button").click({ force: true });
  } catch(e) {
    console.log("Direct click failed, trying JS...");
    await page.evaluate(() => {
      const btn = document.querySelector("button");
      if (btn) btn.click();
    });
  }

  await page.waitForTimeout(3000);

  // If still on signin, try Enter key
  if (page.url().includes("signin")) {
    console.log("Trying Enter key...");
    await page.locator('input[type="password"]').press("Enter");
    await page.waitForTimeout(5000);
  }

  await page.waitForTimeout(3000);

  const url = page.url();
  console.log("URL after login:", url);
  await page.screenshot({ path: "/tmp/n8n-result.png", fullPage: true });

  if (url.includes("signin")) {
    console.log("\nLogin failed - still on signin page");
    const errorText = await page.evaluate(() => {
      const alerts = document.querySelectorAll("[role=alert], .error, .notification, .el-message");
      return Array.from(alerts).map(e => e.innerText).join(" | ");
    });
    console.log("Errors found:", errorText || "none visible");
  } else {
    console.log("\n=== LOGIN SUCCESS ===");
    await page.goto("https://n8n.srv952367.hstgr.cloud/workflow/pWffwbHww45duxXO");

    // Wait for workflow canvas to load
    console.log("Waiting for workflow to load...");
    await page.waitForTimeout(8000);

    // Dismiss any modals
    try {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(1000);
    } catch(e) {}

    await page.screenshot({ path: "/tmp/n8n-workflow.png", fullPage: true });
    console.log("Screenshot 1: /tmp/n8n-workflow.png");

    // Check for nodes on the canvas
    const nodeCount = await page.locator("[data-name], .node-box, .vue-flow__node").count();
    console.log("Nodes found on canvas:", nodeCount);

    // Check for any errors/alerts
    const alerts = await page.locator(".el-notification, [role=alert], .n8n-callout, .error-message").allTextContents();
    if (alerts.length > 0) {
      console.log("\n=== ALERTS/ERRORS ===");
      alerts.forEach(a => console.log("-", a.trim()));
    }

    // Get full page text
    const text = await page.locator("body").innerText();
    console.log("\n=== PAGE CONTENT ===");
    console.log(text.substring(0, 5000));

    // Try clicking on a node to see details
    const firstNode = page.locator("[data-name], .node-box").first();
    if (await firstNode.count() > 0) {
      await firstNode.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: "/tmp/n8n-node-detail.png", fullPage: true });
      console.log("\nNode detail screenshot: /tmp/n8n-node-detail.png");
    }
  }

  console.log("\nBrowser stays open 60s...");
  await page.waitForTimeout(60000);
  await browser.close();
})().catch(e => console.error("Error:", e.message));

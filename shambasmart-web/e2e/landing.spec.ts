import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the landing page correctly', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/ShambaSmart/);

    // Check that the page has loaded by verifying key content
    await expect(page.locator('body')).toBeVisible();
  });

  test('should display hero section', async ({ page }) => {
    // Check hero heading exists
    const heroHeading = page.locator('h1');
    await expect(heroHeading).toBeVisible();

    // Check for English heading text
    await expect(heroHeading).toContainText(/Your Complete Farming Partner|Mshirika Wako Kamili wa Kilimo/);

    // Check hero description exists
    const heroDescription = page.locator('section').first().locator('p').first();
    await expect(heroDescription).toBeVisible();

    // Check for call-to-action buttons in hero
    const exploreMapButton = page.getByRole('link', { name: /Explore Map|Chunguza Ramani/i });
    await expect(exploreMapButton).toBeVisible();

    const browseCoursesButton = page.getByRole('link', { name: /Browse Courses|Tazama Kozi/i });
    await expect(browseCoursesButton).toBeVisible();

    // Check quick stats are displayed
    const statsSection = page.locator('.bg-white\\/10');
    await expect(statsSection.first()).toBeVisible();
  });

  test('should have working navigation links - Map', async ({ page }) => {
    // Find and click the Map link in navigation
    const mapLink = page.getByRole('link', { name: /^Map$|^Ramani$/i }).first();
    await expect(mapLink).toBeVisible();
    await mapLink.click();

    // Verify navigation to map page
    await expect(page).toHaveURL(/\/map/);
    await expect(page.locator('h1')).toContainText(/Agricultural Facilities|Vituo vya Kilimo/);
  });

  test('should have working navigation links - Courses', async ({ page }) => {
    // Find and click the Courses link in navigation
    const coursesLink = page.getByRole('link', { name: /^Courses$|^Kozi$/i }).first();
    await expect(coursesLink).toBeVisible();
    await coursesLink.click();

    // Verify navigation to courses page
    await expect(page).toHaveURL(/\/courses/);
  });

  test('should toggle language between EN and SW', async ({ page }) => {
    // Find the language toggle button (shows SW when in EN mode)
    const langToggle = page.getByRole('button', { name: /^SW$|^EN$/i });
    await expect(langToggle).toBeVisible();

    // Get initial state
    const initialText = await langToggle.textContent();

    // Click to toggle language
    await langToggle.click();

    // Wait for UI to update
    await page.waitForTimeout(500);

    // Verify the toggle changed
    const newText = await langToggle.textContent();
    expect(newText).not.toBe(initialText);

    // If it was EN, now should be SW and vice versa
    if (initialText?.includes('SW')) {
      expect(newText).toContain('EN');
      // Check that Swahili content appears in hero
      const heroHeading = page.locator('h1');
      await expect(heroHeading).toContainText(/Mshirika Wako Kamili wa Kilimo/);
    } else {
      expect(newText).toContain('SW');
      // Check that English content appears in hero
      const heroHeading = page.locator('h1');
      await expect(heroHeading).toContainText(/Your Complete Farming Partner/);
    }
  });

  test('should display quick links to cooperatives', async ({ page }) => {
    // Scroll to the quick links section
    const cooperativesCard = page.getByRole('link', { name: /Farmer Cooperatives|Vyama vya Wakulima|Find Cooperatives|Pata Vyama/i }).first();
    await expect(cooperativesCard).toBeVisible();
    await cooperativesCard.click();

    await expect(page).toHaveURL(/\/map\/cooperatives/);
  });

  test('should display quick links to extension officers', async ({ page }) => {
    // Find extension officers card/link
    const extensionCard = page.getByRole('link', { name: /Extension Officers|Maafisa wa Ugani|Contact Officers|Wasiliana na Maafisa/i }).first();
    await expect(extensionCard).toBeVisible();
    await extensionCard.click();

    await expect(page).toHaveURL(/\/map\/extension/);
  });

  test('should display quick links to FLLoCA projects', async ({ page }) => {
    // Find FLLoCA projects card/link
    const floccaCard = page.getByRole('link', { name: /FLLoCA Projects|Miradi ya FLLoCA|View Projects|Tazama Miradi/i }).first();
    await expect(floccaCard).toBeVisible();
    await floccaCard.click();

    await expect(page).toHaveURL(/\/map\/flocca/);
  });

  test('should display platform features section', async ({ page }) => {
    // Check for "Everything You Need in One Place" section
    const featuresHeading = page.getByText(/Everything You Need in One Place|Kila Kitu Unachohitaji Mahali Pamoja/);
    await expect(featuresHeading).toBeVisible();

    // Check for feature cards
    const findFacilitiesCard = page.getByText(/Find Facilities|Pata Vituo/);
    await expect(findFacilitiesCard.first()).toBeVisible();

    const freeCoursesCard = page.getByText(/Free Courses|Kozi za Bure/);
    await expect(freeCoursesCard.first()).toBeVisible();
  });

  test('should display benefits section', async ({ page }) => {
    // Check for "Why ShambaSmart?" section
    const benefitsHeading = page.getByText(/Why ShambaSmart\?|Kwa Nini ShambaSmart\?/);
    await expect(benefitsHeading).toBeVisible();

    // Check for benefit items
    const swahiliEnglish = page.getByText(/Swahili & English|Kiswahili na Kiingereza/);
    await expect(swahiliEnglish).toBeVisible();
  });

  test('should have header with logo and navigation', async ({ page }) => {
    // Check header exists
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // Check logo/brand
    const logo = page.getByRole('link', { name: /ShambaSmart/ });
    await expect(logo.first()).toBeVisible();

    // Check login button (when not authenticated)
    const loginButton = page.getByRole('link', { name: /^Login$|^Ingia$/i });
    await expect(loginButton).toBeVisible();

    // Check sign up button
    const signUpButton = page.getByRole('link', { name: /^Sign Up$|^Jiandikishe$/i });
    await expect(signUpButton).toBeVisible();
  });
});

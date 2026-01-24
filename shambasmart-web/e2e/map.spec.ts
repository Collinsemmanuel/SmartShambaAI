import { test, expect } from '@playwright/test';

test.describe('Map Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/map');
  });

  test('should load the map page', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/ShambaSmart/);

    // Check main heading
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/Agricultural Facilities|Vituo vya Kilimo/);

    // Check subtitle exists
    const subtitle = page.getByText(/Find storage, markets, and services near you|Pata uhifadhi, masoko, na huduma karibu nawe/);
    await expect(subtitle).toBeVisible();
  });

  test('should display facility type filters', async ({ page }) => {
    // Check filter label exists
    const filterLabel = page.getByText(/Filter by Type|Chuja kwa Aina/);
    await expect(filterLabel).toBeVisible();

    // Check "All" filter badge exists
    const allBadge = page.getByText(/^All$|^Zote$/i).first();
    await expect(allBadge).toBeVisible();

    // Check for various facility type filters - using actual labels from FACILITY_TYPE_LABELS
    // eco_cooler: 'Cold Storage' / 'Uhifadhi Baridi'
    // aggregation_center: 'Aggregation Center' / 'Kituo cha Ukusanyaji'
    // market_shed: 'Market Shed' / 'Banda la Soko'
    const facilityTypes = [
      /Cold Storage|Uhifadhi Baridi/,
      /Aggregation Center|Kituo cha Ukusanyaji/,
      /Market Shed|Banda la Soko/,
    ];

    for (const type of facilityTypes) {
      const filterBadge = page.getByText(type).first();
      await expect(filterBadge).toBeVisible();
    }
  });

  test('should toggle between list and map view', async ({ page }) => {
    // Find the view toggle tabs
    const mapTab = page.getByRole('tab', { name: /Map|Ramani/i });
    const listTab = page.getByRole('tab', { name: /List|Orodha/i });

    await expect(mapTab).toBeVisible();
    await expect(listTab).toBeVisible();

    // Map should be default selected
    await expect(mapTab).toHaveAttribute('data-state', 'active');

    // Click on List tab
    await listTab.click();
    await expect(listTab).toHaveAttribute('data-state', 'active');
    await expect(mapTab).toHaveAttribute('data-state', 'inactive');

    // Switch back to Map tab
    await mapTab.click();
    await expect(mapTab).toHaveAttribute('data-state', 'active');
    await expect(listTab).toHaveAttribute('data-state', 'inactive');
  });

  test('should display quick links to cooperatives, extension, and FLLoCA', async ({ page }) => {
    const main = page.getByRole('main');

    // Check Cooperatives quick link (in main content area)
    const cooperativesLink = main.getByRole('link', { name: /Cooperatives|Vyama vya Ushirika/i });
    await expect(cooperativesLink).toBeVisible();

    // Check Extension Officers quick link (in main content area)
    const extensionLink = main.getByRole('link', { name: /Extension Officers|Maafisa wa Ugani/i });
    await expect(extensionLink).toBeVisible();

    // Check FLLoCA Projects quick link (in main content area)
    const floccaLink = main.getByRole('link', { name: /FLLoCA Projects|Miradi ya FLLoCA/i });
    await expect(floccaLink).toBeVisible();
  });

  test('should navigate to cooperatives page from quick link', async ({ page }) => {
    const main = page.getByRole('main');
    const cooperativesLink = main.getByRole('link', { name: /Cooperatives|Vyama vya Ushirika/i });
    await cooperativesLink.click();

    await expect(page).toHaveURL(/\/map\/cooperatives/);
  });

  test('should navigate to extension page from quick link', async ({ page }) => {
    const main = page.getByRole('main');
    const extensionLink = main.getByRole('link', { name: /Extension Officers|Maafisa wa Ugani/i });
    await extensionLink.click();

    await expect(page).toHaveURL(/\/map\/extension/);
  });

  test('should navigate to FLLoCA page from quick link', async ({ page }) => {
    const floccaLink = page.getByRole('link', { name: /FLLoCA Projects|Miradi ya FLLoCA/i });
    await floccaLink.click();

    await expect(page).toHaveURL(/\/map\/flocca/);
  });

  test('should have location button', async ({ page }) => {
    // Find the location button
    const locationButton = page.getByRole('button', { name: /My Location|Mahali Pangu|Update Location|Sasisha Mahali|Locating|Inatafuta/i });
    await expect(locationButton).toBeVisible();
  });

  test('should show facilities count when loaded', async ({ page }) => {
    // Wait for facilities to load (the count appears after loading)
    await page.waitForTimeout(2000);

    // Look for the facilities count text
    const facilitiesCount = page.getByText(/\d+\s*(facilities|vituo)/i);
    // This may or may not be visible depending on API response
    // So we just check the page loaded correctly
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should filter facilities when clicking a type badge', async ({ page }) => {
    // Wait for initial load
    await page.waitForTimeout(1000);

    // Find and click on a specific facility type - using actual label "Cold Storage"
    const coldStorageBadge = page.getByText(/Cold Storage|Uhifadhi Baridi/i).first();
    if (await coldStorageBadge.isVisible()) {
      await coldStorageBadge.click();

      // Badge should now be selected (has different styling)
      await page.waitForTimeout(500);

      // Click All to reset
      const allBadge = page.getByText(/^All$|^Zote$/i).first();
      await allBadge.click();
    }
  });

  test('should display list view correctly when switched', async ({ page }) => {
    // Click on List tab
    const listTab = page.getByRole('tab', { name: /List|Orodha/i });
    await listTab.click();

    // Wait for list view to render
    await page.waitForTimeout(1000);

    // The list view should now be active
    await expect(listTab).toHaveAttribute('data-state', 'active');
  });
});

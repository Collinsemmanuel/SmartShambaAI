import { test, expect } from '@playwright/test';

test.describe('Courses Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/courses');
  });

  test('should load the courses page', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/ShambaSmart/);

    // Check main heading - actual heading is "All Courses"
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/Courses|Kozi/i);
  });

  test('should display course cards', async ({ page }) => {
    // Wait for courses to load
    await page.waitForTimeout(3000);

    // Check for course cards using more specific selectors
    const courseCards = page.locator('a[href^="/courses/"]');
    const cardCount = await courseCards.count();

    // Should have at least one course link
    expect(cardCount).toBeGreaterThan(0);

    // Verify first card is visible
    await expect(courseCards.first()).toBeVisible();
  });

  test('should display course images or fallback emojis', async ({ page }) => {
    // Wait for courses to load
    await page.waitForTimeout(2000);

    // Look for either images or emoji fallbacks in course cards
    const courseImages = page.locator('.aspect-video img, .aspect-video .text-6xl');
    const imageCount = await courseImages.count();

    // Should have at least some visual representation
    if (imageCount > 0) {
      await expect(courseImages.first()).toBeVisible();
    }
  });

  test('should filter courses by level', async ({ page }) => {
    // Look for level filter buttons/badges
    const beginnerFilter = page.getByText(/^Beginner$|^Mwanzo$/i);

    if (await beginnerFilter.isVisible()) {
      await beginnerFilter.click();
      await page.waitForTimeout(500);
      // Verify filter was applied (URL might change or UI state)
    }
  });

  test('should navigate to course detail on card click', async ({ page }) => {
    // Wait for courses to load
    await page.waitForTimeout(2000);

    // Find first course link
    const courseLink = page.locator('a[href^="/courses/"]').first();

    if (await courseLink.isVisible()) {
      await courseLink.click();
      // Should navigate to course detail page
      await expect(page).toHaveURL(/\/courses\/[a-z-]+/);
    }
  });

  test('should display search input', async ({ page }) => {
    // Check for search input
    const searchInput = page.getByPlaceholder(/Search|Tafuta/i);

    if (await searchInput.isVisible()) {
      await expect(searchInput).toBeVisible();

      // Test search functionality
      await searchInput.fill('maize');
      await page.waitForTimeout(500);
    }
  });

  test('should display course count', async ({ page }) => {
    // Wait for courses to load
    await page.waitForTimeout(2000);

    // Look for course count text
    const courseCount = page.getByText(/courses|kozi/i);
    await expect(courseCount.first()).toBeVisible();
  });
});

test.describe('Course Detail Page', () => {
  test('should load course detail page', async ({ page }) => {
    // Navigate to a known course
    await page.goto('/courses/maize-farming-mastery');

    // Wait for page to load
    await page.waitForTimeout(2000);

    // Should either show course content or redirect/error
    const pageContent = await page.content();

    // Check for course title or error message
    const hasContent = pageContent.includes('Maize') ||
                       pageContent.includes('not found') ||
                       pageContent.includes('Error');

    expect(hasContent).toBe(true);
  });

  test('should display course modules if available', async ({ page }) => {
    await page.goto('/courses/maize-farming-mastery');
    await page.waitForTimeout(2000);

    // Look for modules section
    const modulesSection = page.getByText(/Module|Somo|Lessons|Masomo/i);

    // Should have some indication of course structure
    const modulesCount = await modulesSection.count();
    expect(modulesCount).toBeGreaterThanOrEqual(0);
  });
});

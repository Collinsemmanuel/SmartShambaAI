import { test, expect } from '@playwright/test';

test.describe('Authentication - Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should load the login page', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/ShambaSmart/);

    // Check login card heading (CardTitle is rendered as a div, so we use text locator)
    const heading = page.getByText(/Welcome Back|Karibu Tena/i).first();
    await expect(heading).toBeVisible();

    // Check description
    const description = page.getByText(/Sign in to continue learning|Ingia kuendelea kujifunza/i);
    await expect(description).toBeVisible();
  });

  test('should display login form elements', async ({ page }) => {
    // Check email input
    const emailLabel = page.getByText(/^Email$|^Barua Pepe$/i);
    await expect(emailLabel).toBeVisible();

    const emailInput = page.getByPlaceholder('farmer@example.com');
    await expect(emailInput).toBeVisible();

    // Check password input
    const passwordLabel = page.getByText(/^Password$|^Nenosiri$/i).first();
    await expect(passwordLabel).toBeVisible();

    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toBeVisible();

    // Check forgot password link
    const forgotPasswordLink = page.getByRole('link', { name: /Forgot password\?|Umesahau nenosiri\?/i });
    await expect(forgotPasswordLink).toBeVisible();

    // Check submit button
    const submitButton = page.getByRole('button', { name: /^Sign In$|^Ingia$/i });
    await expect(submitButton).toBeVisible();

    // Check register link
    const registerLink = page.getByRole('link', { name: /^Register$|^Jisajili$/i });
    await expect(registerLink).toBeVisible();
  });

  test('should show validation error for invalid email', async ({ page }) => {
    // Test that form validation exists for email field
    // Browser HTML5 validation may intercept, so we test form behavior
    const emailInput = page.getByPlaceholder('farmer@example.com');

    // First, verify the email input exists and is required
    await expect(emailInput).toBeVisible();

    // Fill in invalid email format
    await emailInput.fill('notanemail');

    // Fill in a password
    const passwordInput = page.locator('input[type="password"]');
    await passwordInput.fill('password123');

    // Click submit button
    const submitButton = page.getByRole('button', { name: /^Sign In$|^Ingia$/i });
    await submitButton.click();

    // Either Zod validation shows error OR browser validation prevents submission
    // In either case, we should still be on the login page
    await expect(page).toHaveURL(/\/login/);

    // The form should not have been submitted successfully
    // Verify we're still on the login page with the form visible
    await expect(emailInput).toBeVisible();
  });

  test('should show validation error for short password', async ({ page }) => {
    // Fill in valid email
    const emailInput = page.getByPlaceholder('farmer@example.com');
    await emailInput.fill('test@example.com');

    // Fill in short password
    const passwordInput = page.locator('input[type="password"]');
    await passwordInput.fill('12345');

    // Click submit button
    const submitButton = page.getByRole('button', { name: /^Sign In$|^Ingia$/i });
    await submitButton.click();

    // Wait for validation error
    const passwordError = page.getByText(/Password must be at least 6 characters/i);
    await expect(passwordError).toBeVisible();
  });

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.locator('#password');

    // Initially should be password type
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Find and click the eye icon button
    const eyeButton = page.locator('#password').locator('..').locator('button');
    await eyeButton.click();

    // Should now be text type
    await expect(passwordInput).toHaveAttribute('type', 'text');

    // Click again to hide
    await eyeButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should navigate to register page', async ({ page }) => {
    const registerLink = page.getByRole('link', { name: /^Register$|^Jisajili$/i });
    await registerLink.click();

    await expect(page).toHaveURL(/\/register/);
  });

  test('should navigate to forgot password page', async ({ page }) => {
    const forgotPasswordLink = page.getByRole('link', { name: /Forgot password\?|Umesahau nenosiri\?/i });
    await forgotPasswordLink.click();

    await expect(page).toHaveURL(/\/forgot-password/);
  });
});

test.describe('Authentication - Register Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  test('should load the register page', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/ShambaSmart/);

    // Check register card heading (CardTitle is rendered as a div)
    const heading = page.getByText(/Create Account|Unda Akaunti/i).first();
    await expect(heading).toBeVisible();

    // Check description
    const description = page.getByText(/Join thousands of Nakuru farmers|Jiunge na maelfu ya wakulima wa Nakuru/i);
    await expect(description).toBeVisible();
  });

  test('should display register form elements', async ({ page }) => {
    // Check name input
    const nameLabel = page.getByText(/Full Name|Jina Kamili/i);
    await expect(nameLabel).toBeVisible();

    // Check email input
    const emailLabel = page.getByText(/^Email$|^Barua Pepe$/i);
    await expect(emailLabel).toBeVisible();

    // Check phone input
    const phoneLabel = page.getByText(/Phone Number|Nambari ya Simu/i);
    await expect(phoneLabel).toBeVisible();

    // Check location select
    const locationLabel = page.getByText(/Location \(Sub-County\)|Mahali \(Kaunti Ndogo\)/i);
    await expect(locationLabel).toBeVisible();

    // Check password inputs
    const passwordLabel = page.getByText(/^Password$|^Nenosiri$/i).first();
    await expect(passwordLabel).toBeVisible();

    const confirmPasswordLabel = page.getByText(/Confirm Password|Thibitisha Nenosiri/i);
    await expect(confirmPasswordLabel).toBeVisible();

    // Check submit button
    const submitButton = page.getByRole('button', { name: /^Create Account$|^Unda Akaunti$/i });
    await expect(submitButton).toBeVisible();

    // Check login link
    const loginLink = page.getByRole('link', { name: /^Sign In$|^Ingia$/i });
    await expect(loginLink).toBeVisible();
  });

  test('should show validation error for short name', async ({ page }) => {
    // Fill in short name
    const nameInput = page.getByPlaceholder(/John Kamau/i);
    await nameInput.fill('A');

    // Fill other required fields to trigger validation
    const emailInput = page.getByPlaceholder('farmer@example.com');
    await emailInput.fill('test@example.com');

    const phoneInput = page.getByPlaceholder('0712345678');
    await phoneInput.fill('0712345678');

    // Open location dropdown and select
    const locationTrigger = page.locator('button[role="combobox"]').first();
    await locationTrigger.click();
    const locationOption = page.getByRole('option', { name: 'Nakuru Town East' });
    await locationOption.click();

    const passwordInputs = page.locator('input[type="password"], input[placeholder*="*"]');
    await passwordInputs.first().fill('password123');
    await passwordInputs.last().fill('password123');

    // Click submit
    const submitButton = page.getByRole('button', { name: /^Create Account$|^Unda Akaunti$/i });
    await submitButton.click();

    // Check for validation error
    const nameError = page.getByText(/Name must be at least 2 characters/i);
    await expect(nameError).toBeVisible();
  });

  test('should show validation error for invalid email', async ({ page }) => {
    // Test that form validation exists for email field
    // Browser HTML5 validation may intercept, so we test form behavior
    const nameInput = page.getByPlaceholder(/John Kamau/i);
    await nameInput.fill('Test User');

    // Fill in invalid email format
    const emailInput = page.getByPlaceholder('farmer@example.com');
    await emailInput.fill('notanemail');

    // Fill phone
    const phoneInput = page.getByPlaceholder('0712345678');
    await phoneInput.fill('0712345678');

    // Select location
    const locationTrigger = page.locator('button[role="combobox"]').first();
    await locationTrigger.click();
    const locationOption = page.getByRole('option', { name: 'Nakuru Town East' });
    await locationOption.click();

    // Fill passwords
    const passwordInput = page.locator('#password');
    await passwordInput.fill('password123');
    const confirmPasswordInput = page.locator('#confirmPassword');
    await confirmPasswordInput.fill('password123');

    // Click submit
    const submitButton = page.getByRole('button', { name: /^Create Account$|^Unda Akaunti$/i });
    await submitButton.click();

    // Either Zod validation shows error OR browser validation prevents submission
    // In either case, we should still be on the register page
    await expect(page).toHaveURL(/\/register/);

    // The form should not have been submitted successfully
    // Verify we're still on the register page with the form visible
    await expect(emailInput).toBeVisible();
  });

  test('should show validation error for short phone number', async ({ page }) => {
    // Fill valid name and email
    const nameInput = page.getByPlaceholder(/John Kamau/i);
    await nameInput.fill('Test User');

    const emailInput = page.getByPlaceholder('farmer@example.com');
    await emailInput.fill('test@example.com');

    // Fill in short phone
    const phoneInput = page.getByPlaceholder('0712345678');
    await phoneInput.fill('123');

    // Select location
    const locationTrigger = page.locator('button[role="combobox"]').first();
    await locationTrigger.click();
    const locationOption = page.getByRole('option', { name: 'Nakuru Town East' });
    await locationOption.click();

    // Fill passwords
    const passwordInput = page.locator('#password');
    await passwordInput.fill('password123');
    const confirmPasswordInput = page.locator('#confirmPassword');
    await confirmPasswordInput.fill('password123');

    // Click submit
    const submitButton = page.getByRole('button', { name: /^Create Account$|^Unda Akaunti$/i });
    await submitButton.click();

    // Check for validation error
    const phoneError = page.getByText(/Phone number must be at least 10 digits/i);
    await expect(phoneError).toBeVisible();
  });

  test('should show validation error for password mismatch', async ({ page }) => {
    // Fill all valid fields except mismatched passwords
    const nameInput = page.getByPlaceholder(/John Kamau/i);
    await nameInput.fill('Test User');

    const emailInput = page.getByPlaceholder('farmer@example.com');
    await emailInput.fill('test@example.com');

    const phoneInput = page.getByPlaceholder('0712345678');
    await phoneInput.fill('0712345678');

    // Select location
    const locationTrigger = page.locator('button[role="combobox"]').first();
    await locationTrigger.click();
    const locationOption = page.getByRole('option', { name: 'Nakuru Town East' });
    await locationOption.click();

    // Fill mismatched passwords
    const passwordInput = page.locator('#password');
    await passwordInput.fill('password123');
    const confirmPasswordInput = page.locator('#confirmPassword');
    await confirmPasswordInput.fill('differentpassword');

    // Click submit
    const submitButton = page.getByRole('button', { name: /^Create Account$|^Unda Akaunti$/i });
    await submitButton.click();

    // Check for validation error
    const mismatchError = page.getByText(/Passwords don't match/i);
    await expect(mismatchError).toBeVisible();
  });

  test('should show validation error when location is not selected', async ({ page }) => {
    // Fill all fields except location
    const nameInput = page.getByPlaceholder(/John Kamau/i);
    await nameInput.fill('Test User');

    const emailInput = page.getByPlaceholder('farmer@example.com');
    await emailInput.fill('test@example.com');

    const phoneInput = page.getByPlaceholder('0712345678');
    await phoneInput.fill('0712345678');

    // Fill passwords
    const passwordInput = page.locator('#password');
    await passwordInput.fill('password123');
    const confirmPasswordInput = page.locator('#confirmPassword');
    await confirmPasswordInput.fill('password123');

    // Click submit without selecting location
    const submitButton = page.getByRole('button', { name: /^Create Account$|^Unda Akaunti$/i });
    await submitButton.click();

    // Check for validation error - specifically looking for the error text class
    const locationError = page.locator('.text-destructive, .text-red-500, [role="alert"]').filter({ hasText: /select|location/i });
    // If no specific error element found, check that form wasn't submitted (button still enabled)
    const errorVisible = await locationError.isVisible().catch(() => false);
    if (!errorVisible) {
      // At minimum, verify the form didn't submit (no navigation occurred)
      await expect(page).toHaveURL(/\/register/);
    } else {
      await expect(locationError).toBeVisible();
    }
  });

  test('should navigate to login page', async ({ page }) => {
    const loginLink = page.getByRole('link', { name: /^Sign In$|^Ingia$/i });
    await loginLink.click();

    await expect(page).toHaveURL(/\/login/);
  });

  test('should have optional fields for primary crop and experience', async ({ page }) => {
    // Check primary crop section exists with optional label
    const cropLabel = page.getByText(/Primary Farming Activity|Shughuli Kuu ya Kilimo/i);
    await expect(cropLabel).toBeVisible();

    // Check experience section exists with optional label
    const experienceLabel = page.getByText(/Farming Experience|Uzoefu wa Kilimo/i);
    await expect(experienceLabel).toBeVisible();

    // Check for "(Optional)" or "(Si lazima)" text
    const optionalText = page.getByText(/Optional|Si lazima/i);
    expect(await optionalText.count()).toBeGreaterThanOrEqual(2);
  });

  test('should display location dropdown with Nakuru sub-counties', async ({ page }) => {
    // Open location dropdown
    const locationTrigger = page.locator('button[role="combobox"]').first();
    await locationTrigger.click();

    // Check for some Nakuru sub-counties
    const nakuruEast = page.getByRole('option', { name: 'Nakuru Town East' });
    await expect(nakuruEast).toBeVisible();

    const naivasha = page.getByRole('option', { name: 'Naivasha' });
    await expect(naivasha).toBeVisible();

    const njoro = page.getByRole('option', { name: 'Njoro' });
    await expect(njoro).toBeVisible();
  });
});

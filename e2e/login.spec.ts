import { test, expect, type Page } from '@playwright/test';

async function prepareLoginPage(page: Page) {
  // Dismiss desktop alert modal for deterministic layout tests
  await page.addInitScript(() => sessionStorage.setItem('desktop_alert_dismissed', 'true'));
  await page.goto('/login');
  // The page loads in parts, so wait for the form before looking at it
  await page.locator('[name="userName"]').waitFor();
}

// Anchored so it never matches Google's "Sign in with Google" button, which renders
// once Google's script loads and would otherwise make the locator ambiguous.
const submitButton = (page: Page) => page.getByRole('button', { name: /^(Log in|Sign in)$/i });

test.describe('Login Page — UI Elements & Layout', () => {
  test.beforeEach(async ({ page }) => {
    await prepareLoginPage(page);
  });

  test('renders all essential authentication elements in login mode', async ({ page }) => {
    // Universal elements across both versions
    await expect(page.locator('[name="userName"]')).toBeVisible();
    await expect(page.locator('[name="password"]')).toBeVisible();
    await expect(submitButton(page)).toBeVisible();

    // Features specific to the updated Login design
    const isNewUi = await page.locator('#rl-user').isVisible();
    if (isNewUi) {
      const accountTab = page.getByRole('tab', { name: 'I have an account' });
      const signupTab = page.getByRole('tab', { name: "I'm new here" });
      await expect(accountTab).toBeVisible();
      await expect(signupTab).toBeVisible();
      await expect(accountTab).toHaveAttribute('aria-selected', 'true');

      await expect(page.locator('#rl-pass')).toHaveAttribute('type', 'password');
      await expect(page.getByRole('button', { name: 'Show' })).toBeVisible();
      await expect(
        page.getByRole('button', { name: "Can't get in? Reset your password" })
      ).toBeVisible();
      await expect(page.locator('a[href^="mailto:support@workfloow.app"]')).toBeVisible();
      await expect(
        page.getByText('Your jobs and customer details are kept private')
      ).toBeVisible();
      await expect(page.getByText('Continue with Google')).toBeVisible();
    }
  });

  test('toggles password visibility between text and password types', async ({ page }) => {
    const isNewUi = await page.locator('#rl-user').isVisible();
    test.skip(!isNewUi, 'New login password toggle is specific to the updated UI');

    const passwordInput = page.locator('#rl-pass');
    const toggleButton = page.locator('button', { hasText: /Show|Hide/ });

    await passwordInput.fill('MySecretPassword123');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Click Show -> converts to text
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await expect(toggleButton).toHaveText('Hide');

    // Click Hide -> converts back to password
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
    await expect(toggleButton).toHaveText('Show');
  });

  test('navigates to forgot password page when reset link is clicked', async ({ page }) => {
    const isNewUi = await page.locator('#rl-user').isVisible();
    if (isNewUi) {
      await page.getByRole('button', { name: "Can't get in? Reset your password" }).click();
    } else {
      await page.getByText(/Forgot Password\?/i).click();
    }
    await expect(page).toHaveURL(/\/forgot-password/);
  });
});

test.describe('Login Page — Sign Up Tab & Sign Up Form', () => {
  test.beforeEach(async ({ page }) => {
    await prepareLoginPage(page);
  });

  test('"I\'m new here" opens the sign-up page, and "I have an account" comes back', async ({
    page,
  }) => {
    const isNewUi = await page.locator('#rl-user').isVisible();
    test.skip(!isNewUi, 'The sign-up tab is specific to the updated UI');

    await page.getByRole('tab', { name: "I'm new here" }).click();
    await expect(page).toHaveURL(/\/signup$/);

    await expect(page.getByRole('tab', { name: "I'm new here" })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start free today');
    await expect(page.getByText(/Free for 14 days/i)).toBeVisible();
    await expect(page.getByText('Continue with Google')).toBeVisible();

    await expect(page.locator('#auth-username')).toBeVisible();
    await expect(page.locator('#auth-email')).toBeVisible();
    await expect(page.locator('#auth-password')).toHaveAttribute('type', 'password');
    await expect(page.locator('#auth-confirmPassword')).toHaveAttribute('type', 'password');
    await expect(page.getByRole('button', { name: 'Create my account' })).toBeVisible();

    await page.getByRole('tab', { name: 'I have an account' }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(submitButton(page)).toBeVisible();
    await expect(
      page.getByRole('button', { name: "Can't get in? Reset your password" })
    ).toBeVisible();
  });

  test('keeps the redirect target when moving to the sign-up page', async ({ page }) => {
    await page.goto('/login?redirect=%2Fjobs');
    await page.locator('[name="userName"]').waitFor();
    const isNewUi = await page.locator('#rl-user').isVisible();
    test.skip(!isNewUi, 'The sign-up tab is specific to the updated UI');

    await page.getByRole('tab', { name: "I'm new here" }).click();
    await expect(page).toHaveURL(/\/signup\?redirect=%2Fjobs$/);
  });

  test('validates the sign-up form before creating an account', async ({ page }) => {
    const isNewUi = await page.locator('#rl-user').isVisible();
    test.skip(!isNewUi, 'The sign-up tab is specific to the updated UI');

    let signupRequests = 0;
    await page.route('**/api/v1/auth/signup', async (route) => {
      signupRequests += 1;
      await route.abort();
    });

    await page.getByRole('tab', { name: "I'm new here" }).click();
    await expect(page).toHaveURL(/\/signup$/);

    const createButton = page.getByRole('button', { name: 'Create my account' });

    // 1. Empty form: every required field is flagged
    await createButton.click();
    await expect(page.getByText('Username is required.', { exact: true })).toBeVisible();
    await expect(page.getByText('Required!', { exact: true })).toBeVisible();
    await expect(page.getByText('Password is required.', { exact: true })).toBeVisible();
    await expect(page.locator('#auth-username')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#auth-email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#auth-password')).toHaveAttribute('aria-invalid', 'true');

    // 2. A malformed email is refused
    await page.locator('#auth-email').fill('alex.example.com');
    await expect(page.getByText('Valid email required!', { exact: true })).toBeVisible();

    // 3. A weak password is refused
    await page.locator('#auth-password').fill('abcdefgh');
    await expect(
      page.getByText(/Use at least 8 characters, with an uppercase letter/)
    ).toBeVisible();

    // 4. Confirmation must match the password
    await page.locator('#auth-password').fill('Test@1234');
    await page.locator('#auth-confirmPassword').fill('Test@12345');
    await createButton.click();
    await expect(page.getByText("Password didn't matched.", { exact: true })).toBeVisible();

    // Nothing was sent while the form was invalid
    expect(signupRequests).toBe(0);
  });
});

test.describe('Login Page — Authentication & Error Handling', () => {
  test.beforeEach(async ({ page }) => {
    await prepareLoginPage(page);
  });

  test('validates empty submission in login mode', async ({ page }) => {
    await submitButton(page).click();
    // In both versions, validation errors are displayed (via alert role or helper text)
    const errorNotice = page.locator('[role="alert"], [class*="error"], [aria-invalid="true"]');
    await expect(errorNotice.first()).toBeVisible();
  });

  test('displays error alert when login credentials are invalid', async ({ page }) => {
    await page.route('**/api/v1/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid username or password' }),
      });
    });

    await page.locator('[name="userName"]').fill('nonexistent_user');
    await page.locator('[name="password"]').fill('incorrect_password');
    await submitButton(page).click();

    await expect(page.getByText('Invalid username or password')).toBeVisible();
  });

  test('shows resend verification email link when user is disabled/unverified', async ({
    page,
  }) => {
    await page.route('**/api/v1/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'User is disabled' }),
      });
    });

    await page.locator('[name="userName"]').fill('unverified@example.com');
    await page.locator('[name="password"]').fill('password123');
    await submitButton(page).click();

    await expect(
      page.getByText("Your email isn't confirmed yet.", { exact: false })
    ).toBeVisible();

    const resendLink = page.getByRole('link', { name: 'Send the confirmation email again' });
    await expect(resendLink).toBeVisible();
  });
});

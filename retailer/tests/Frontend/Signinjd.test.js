import { test, expect } from '@playwright/test';

test.describe('Positive Sign In Test Cases', () => {

  // =========================================================
  // URL VARIABLES
  // =========================================================

  const loginUrl = 'https://rtstage.jdwebnship.com/login';
  const forgotPasswordUrl = 'https://rtstage.jdwebnship.com/forget-password';
  const signupUrl = 'https://rtstage.jdwebnship.com/register';

  // =========================================================
  // TEST DATA VARIABLES
  // =========================================================

  const email = 'shushil123@gmail.com';
  const password = 'Mahesh@123';

  test.beforeEach(async ({ page }) => {

    await page.goto(loginUrl);

    await page.waitForLoadState('networkidle');

  });

  // =========================================================
  // EMAIL OR PHONE NUMBER FIELD
  // =========================================================

  test('Verify valid email accepted', async ({ page }) => {

    await page
      .getByPlaceholder('Email or Phone Number')
      .fill(email);

    await expect(
      page.getByPlaceholder('Email or Phone Number')
    ).toHaveValue(email);

  });

  // =========================================================
  // PASSWORD FIELD
  // =========================================================

  test('Verify password accepted', async ({ page }) => {

    await page
      .getByPlaceholder('Password')
      .fill(password);

    await expect(
      page.getByPlaceholder('Password')
    ).toHaveValue(password);

  });

  // =========================================================
  // PASSWORD TOGGLE ICON
  // =========================================================

// =========================================================
// PASSWORD TOGGLE ICON
// =========================================================


test('Verify password field hidden by default', async ({ page }) => {

  await expect(
    page.getByPlaceholder('Password')
  ).toHaveAttribute('type', 'password');

});

  // =========================================================
  // REMEMBER ME CHECKBOX
  // =========================================================

  test('Verify Remember Me checkbox visible', async ({ page }) => {

    await expect(
      page.locator('input[type="checkbox"]')
    ).toBeVisible();

  });

  test('Verify user can check Remember Me checkbox', async ({ page }) => {

    await page
      .locator('input[type="checkbox"]')
      .check();

    await expect(
      page.locator('input[type="checkbox"]')
    ).toBeChecked();

  });

  // =========================================================
  // FORGOT PASSWORD LINK
  // =========================================================

  test('Verify Forgot Password link visible', async ({ page }) => {

    await expect(
      page.getByText('Forgot Password')
    ).toBeVisible();

  });

  test('Verify user navigates to Forgot Password page', async ({ page }) => {

    await page
      .getByText('Forgot Password')
      .click();

    await expect(page)
      .toHaveURL(forgotPasswordUrl);

  });

  // =========================================================
  // SIGN IN BUTTON
  // =========================================================

  test('Verify Sign in button disabled by default', async ({ page }) => {

    await expect(
      page.getByRole('button', { name: 'Sign in' })
    ).toBeDisabled();

  });

  test('Verify Sign in button enabled after entering valid data', async ({ page }) => {

    await page
      .getByPlaceholder('Email or Phone Number')
      .fill(email);

    await page
      .getByPlaceholder('Password')
      .fill(password);

    await expect(
      page.getByRole('button', { name: 'Sign in' })
    ).toBeEnabled();

  });

  // =========================================================
  // SIGN UP LINK
  // =========================================================

  test('Verify Sign up link visible', async ({ page }) => {

    await expect(
      page.getByText('Sign up')
    ).toBeVisible();

  });

  test('Verify user navigates to Sign up page', async ({ page }) => {

    await page
      .getByText('Sign up')
      .click();

    await expect(page)
      .toHaveURL(signupUrl);

  });

  // =========================================================
  // COMPLETE SIGN IN
  // =========================================================

  test('Verify user can sign in with valid credentials', async ({ page }) => {

    await page
      .getByPlaceholder('Email or Phone Number')
      .fill(email);

    await page
      .getByPlaceholder('Password')
      .fill(password);

    await page
      .getByRole('button', { name: 'Sign in' })
      .click();

  });

});
import { test, expect } from '@playwright/test';

test.describe('Forgot Password Positive Test Cases', () => {

  // =========================================================
  // URL VARIABLES
  // ========================================================= git add

  const forgotPasswordUrl =
    'https://rtstage.jdwebnship.com/forget-password';

  const loginUrl =
    'https://rtstage.jdwebnship.com/login';

  // =========================================================
  // TEST DATA VARIABLES
  // =========================================================

  const validPhoneNumber = '7069999594';
  const invalidPhoneNumber = '12345';
  const unregisteredPhoneNumber = '9123456789';

  test.beforeEach(async ({ page }) => {

    await page.goto(forgotPasswordUrl);

    await page.waitForLoadState('networkidle');

  }); 

  // =========================================================
  // PHONE NUMBER FIELD
  // =========================================================

  test('Verify phone number field visible', async ({ page }) => {

    await expect(
      page.getByPlaceholder('Phone number')
    ).toBeVisible();

  });

  test('Verify user can enter valid phone number', async ({ page }) => {

    await page
      .getByPlaceholder('Phone number')
      .fill(validPhoneNumber);

    await expect(
      page.getByPlaceholder('Phone number')
    ).toHaveValue(validPhoneNumber);

  });

  // =========================================================
  // SEND OTP BUTTON
  // =========================================================

  test('Verify Send OTP button disabled by default', async ({ page }) => {

    await expect(
      page.getByRole('button', { name: 'Send OTP' })
    ).toBeDisabled();

  });

  test('Verify Send OTP button disabled for invalid phone number', async ({ page }) => {

    await page
      .getByPlaceholder('Phone number')
      .fill(invalidPhoneNumber);

    await expect(
      page.getByRole('button', { name: 'Send OTP' })
    ).toBeDisabled();

  });

  test('Verify Send OTP button enabled after entering valid phone number', async ({ page }) => {

    await page
      .getByPlaceholder('Phone number')
      .fill(validPhoneNumber);

    await expect(
      page.getByRole('button', { name: 'Send OTP' })
    ).toBeEnabled();

  });

  // =========================================================
  // UNREGISTERED PHONE NUMBER
  // =========================================================

test('Verify toast message displayed if phone number is not registered', async ({ page }) => {

  await page
    .getByPlaceholder('Phone number')
    .fill(unregisteredPhoneNumber);

  await page
    .getByRole('button', { name: 'Send OTP' })
    .click();

  await expect(page.locator('body'))
    .toContainText('This phone number is not registered with us.');

});

  // =========================================================
  // REGISTERED PHONE NUMBER
  // =========================================================

  test('Verify OTP sent and user navigates to reset password page with registered phone number', async ({ page }) => {

    await page
      .getByPlaceholder('Phone number')
      .fill(validPhoneNumber);

    await page
      .getByRole('button', { name: 'Send OTP' })
      .click();

    // Verify reset password page opened

    await expect(page)
      .toHaveURL(/reset-password/);

    // Verify exact page path

    await expect(page.url())
      .toContain(
        'https://rtstage.jdwebnship.com/retailer/reset-password/'
      );

  });

  // =========================================================
  // SIGN IN LINK
  // =========================================================

  test('Verify Sign In link visible', async ({ page }) => {

    await expect(
      page.getByText('Sign In')
    ).toBeVisible();

  });

  test('Verify user navigates to login page', async ({ page }) => {

    await page
      .getByText('Sign In')
      .click();

    await expect(page)
      .toHaveURL(loginUrl);

  });

});

page.on('alert', async (dialog) => {
});
console.log(dialog.type());

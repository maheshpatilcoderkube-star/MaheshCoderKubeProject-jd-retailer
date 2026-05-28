import { test, expect } from '@playwright/test';

test.describe('Positive Sign Up Test Cases', () => {

  // =========================================================
  // URL VARIABLES
  // =========================================================

  const signupUrl = 'https://rtstage.jdwebnship.com/register';
  const loginUrl = 'https://rtstage.jdwebnship.com/login';

  // =========================================================
  // TEST DATA VARIABLES
  // =========================================================

  const firstName = 'Sushil';
  const lastName = 'Patil';
  const storeName = 'ClothStore';
  const mobileNumber = '7069999594';
  const email = 'shushil123@gmail.com';
  const password = 'Mahesh@123';

  test.beforeEach(async ({ page }) => {

    await page.goto(signupUrl);

    await page.waitForLoadState('networkidle');

  });

  // =========================================================
  // FIRST NAME
  // =========================================================

  test('Verify valid first name accepted', async ({ page }) => {

    await page.getByPlaceholder('First Name').fill(firstName);  // find the input and fill the value

    await expect(page.getByPlaceholder('First Name'))     // check filed and value both are correct
      .toHaveValue(firstName);

  });

  // =========================================================
  // LAST NAME
  // =========================================================

  test('Verify valid last name accepted', async ({ page }) => {

    await page.getByPlaceholder('Last Name').fill(lastName);

    await expect(page.getByPlaceholder('Last Name'))
      .toHaveValue(lastName);

  });

  // =========================================================
  // STORE NAME
  // =========================================================

  test('Verify valid store name accepted', async ({ page }) => {

    await page.getByPlaceholder('Store Name').fill(storeName);

    await expect(page.getByPlaceholder('Store Name'))
      .toHaveValue(storeName);

  });

  // =========================================================
  // MOBILE NUMBER
  // =========================================================

  test('Verify valid mobile number accepted', async ({ page }) => {

    await page.getByPlaceholder('Phone Number').fill(mobileNumber);

    await expect(page.getByPlaceholder('Phone Number'))
      .toHaveValue(mobileNumber);

  });

  // =========================================================
  // EMAIL
  // =========================================================

  test('Verify valid email accepted', async ({ page }) => {

    await page.getByPlaceholder('Email').fill(email);

    await expect(page.getByPlaceholder('Email'))
      .toHaveValue(email);

  });

  // =========================================================
  // PASSWORD
  // =========================================================

  test('Verify strong password accepted', async ({ page }) => {

    await page.getByPlaceholder('Password')
      .first()
      .fill(password);

    await expect(
      page.getByPlaceholder('Password').first()
    ).toHaveValue(password);

  });

  // =========================================================
  // CONFIRM PASSWORD
  // =========================================================

  test('Verify confirm password matches password', async ({ page }) => {

    await page.getByPlaceholder('Password')
      .first()
      .fill(password);

    await page.getByPlaceholder('Repeat Password')
      .fill(password);

    await expect(
      page.getByPlaceholder('Repeat Password')
    ).toHaveValue(password);

  });

  // =========================================================
  // TERMS & CONDITIONS
  // =========================================================

  test('Verify Terms & Conditions checkbox visible', async ({ page }) => {

    await expect(page.locator('input[type="checkbox"]'))
      .toBeVisible();

  });

  test('Verify user can check Terms & Conditions checkbox', async ({ page }) => {

    await page.locator('input[type="checkbox"]')
      .check();

    await expect(page.locator('input[type="checkbox"]'))
      .toBeChecked();

  });

  // =========================================================
  // SIGN IN LINK
  // =========================================================

  test('Verify Sign in link visible', async ({ page }) => {

    await expect(page.getByText('Sign in'))
      .toBeVisible();

  });

  test('Verify user navigates to login page', async ({ page }) => {

    await page.getByText('Sign in').click();

    await expect(page)
      .toHaveURL(loginUrl);

  });

  // =========================================================
  // COMPLETE SIGNUP
  // =========================================================

  test('Verify user can signup with valid details', async ({ page }) => {

    await page.getByPlaceholder('First Name')
      .fill(firstName);

    await page.getByPlaceholder('Last Name')
      .fill(lastName);

    await page.getByPlaceholder('Store Name')
      .fill(storeName);

    await page.getByPlaceholder('Phone Number')
      .fill(mobileNumber);

    await page.getByPlaceholder('Email')
      .fill(email);

    await page.getByPlaceholder('Password')
      .first()
      .fill(password);

    await page.getByPlaceholder('Repeat Password')
      .fill(password);

    await page.locator('input[type="checkbox"]')
      .check();

    await page.getByRole('button', { name: 'Send OTP' })
      .click();

  });

});
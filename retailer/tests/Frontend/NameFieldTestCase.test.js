import { test, expect } from '@playwright/test';

test.describe('Name Field Validation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.awwwards.com/contact-us/');
  });

  // =========================
  // LOCATORS
  // =========================

  const nameField = page =>
    page.locator('input[name="contact[name]"]');

  const submitButton = page =>
    page.getByRole('button', { name: 'SEND MESSAGE' });

  const nameFieldContainer = page =>
    nameField(page)
      .locator('xpath=ancestor::div[contains(@class,"form-field")][1]');

  // =========================
  // HELPER
  // =========================
const verifyErrorMessage = async (page, expectedMessage) => {
  await page.waitForTimeout(1000);

  const nameContainer = page
    .locator('input[name="contact[name]"]')
    .locator('xpath=ancestor::div[contains(@class,"form-field")][1]');

  const className = await nameContainer.getAttribute('class');

  expect(
    className,
    `Developer has not implemented validation for Name field.
Expected validation message: "${expectedMessage}"`
  ).toContain('is-invalid');

  const errorMessageLocator =
    nameContainer.locator('.form-field__msg li');

  await expect(
    errorMessageLocator,
    'Validation container exists but error message is missing.'
  ).toBeVisible();

  const actualMessage = (
    await errorMessageLocator.textContent()
  )?.trim();

  expect(
    actualMessage,
    `Expected: "${expectedMessage}"
Actual: "${actualMessage}"`
  ).toBe(expectedMessage);
};

  // =========================
  // TEST CASES
  // =========================

  test('Blank Validation', async ({ page }) => {
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'This value should not be blank.'
    );
  });

  test('Only Spaces Validation', async ({ page }) => {
    await nameField(page).fill('     ');
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'This value should not be blank.'
    );
  });

  test('Valid Name', async ({ page }) => {
    await nameField(page).fill('Mahesh Patil');

    await expect(nameField(page))
      .toHaveValue('Mahesh Patil');
  });

  test('Minimum Length (2 Characters)', async ({ page }) => {
    await nameField(page).fill('M');
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'first name should be at least 2 charactes.'
    );
  });

  test('Maximum Length', async ({ page }) => {
    await nameField(page).fill('MaheshPatilTestingName');
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'first name should be at most 15 characters.'
    );
  });

  test('Numbers Only Validation', async ({ page }) => {
    await nameField(page).fill('123456789');
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'Only Characters are allowed.'
    );
  });

  test('Special Characters Validation', async ({ page }) => {
    await nameField(page).fill('@#$%^&*');
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'Only Characters are allowed.'
    );
  });

  test('Multiple Spaces Between Words', async ({ page }) => {
    await nameField(page).fill('Mahesh     Patil');
    await submitButton(page).click();

    await verifyErrorMessage(
      page,
      'adding space between words is not allowed.'
    );
  });

  test('Copy Paste Valid Name', async ({ page }) => {
    await nameField(page).fill('Mahesh');

    await expect(nameField(page))
      .toHaveValue('Mahesh');
  });

});
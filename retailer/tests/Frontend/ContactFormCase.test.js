import { test, expect } from '@playwright/test';

test.describe('Awwwards Contact Form Validation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.awwwards.com/contact-us/');
  });

  // =========================================
  // LOCATORS
  // =========================================

  const nameField = page =>
    page.locator('input[name="contact[name]"]');

  const emailField = page =>
    page.locator('input[name="contact[email]"]');

  const websiteField = page =>
    page.locator('input[name="contact[url]"]');

  const commentField = page =>
    page.locator('textarea[name="contact[comment]"]');

  const whatsUpDropdown = page =>
    page.locator('.choices__item choices__placeholder choices__item--selectable');

  const submitButton = page =>
    page.getByRole('button', { name: 'SEND MESSAGE' });

  // =========================================s
  // HELPERS
  // =========================================

  // 🔥 RANDOM DROPDOWN SELECT FIXED
 const selectAnyWhatsUpOption = async (page) => {

  // 🎯 STEP 1: click ONLY stable dropdown container
  const dropdownTrigger = page.locator('.choices__inner');

  await expect(dropdownTrigger).toBeVisible();
  await dropdownTrigger.click();

  // 🎯 STEP 2: WAIT for dropdown OPEN state
  const dropdownList = page.locator('.choices__list--dropdown');

  await expect(dropdownList).toBeVisible();

  // 🎯 STEP 3: select ONLY real options (exclude placeholder)
  const options = dropdownList.locator(
    '.choices__item--choice:not(.choices__placeholder)'
  );

  const count = await options.count();

  if (count === 0) {
    throw new Error('No selectable options found in dropdown');
  }

  // 🎯 STEP 4: RANDOM selection (1,2,3,4,5,6...)
  const index = Math.floor(Math.random() * count);

  const option = options.nth(index);

  const text = await option.textContent();
  console.log('Selected WhatsUp:', text?.trim());

  await option.click();

  // 🎯 STEP 5: VERIFY dropdown closed (optional but best practice)
  await expect(dropdownList).not.toBeVisible();
};

  // 🔥 IMPROVED ERROR VALIDATION HELPER
  const verifyFieldError = async (page, fieldLocator, fieldName, expectedMessage) => {

    await page.waitForTimeout(1000);

    const fieldContainer = fieldLocator.locator(
      'xpath=ancestor::div[contains(@class,"form-field")][1]'
    );

    const className = await fieldContainer.getAttribute('class');

    expect(
      className,
      `❌ Developer has not implemented validation for "${fieldName}" field.
Expected: "${expectedMessage}"`
    ).toContain('is-invalid');

    const errorMessageLocator =
      fieldContainer.locator('.form-field__msg li');

    await expect(
      errorMessageLocator,
      `❌ Error message not visible for "${fieldName}"`
    ).toBeVisible();

    const actualMessage = (await errorMessageLocator.textContent())?.trim();

    expect(
      actualMessage,
      `❌ Validation mismatch for "${fieldName}"
Expected: "${expectedMessage}"
Actual: "${actualMessage}"`
    ).toBe(expectedMessage);
  };

  // =========================================
  // NAME FIELD TESTS
  // =========================================

  test('Name Blank Validation', async ({ page }) => {
    await submitButton(page).click();

    await verifyFieldError(page, nameField(page), 'Name', 'This value should not be blank.');
  });

  test('Name Spaces Validation', async ({ page }) => {
    await nameField(page).fill('     ');
    await submitButton(page).click();

    await verifyFieldError(page, nameField(page), 'Name', 'This value should not be blank.');
  });

  test('Name Numbers Validation', async ({ page }) => {
    await nameField(page).fill('123456');
    await submitButton(page).click();

    await verifyFieldError(page, nameField(page), 'Name', 'Only Characters are allowed.');
  });

  test('Name Special Character Validation', async ({ page }) => {
    await nameField(page).fill('@#$%^');
    await submitButton(page).click();

    await verifyFieldError(page, nameField(page), 'Name', 'Only Characters are allowed.');
  });

  test('Valid Name', async ({ page }) => {
    await nameField(page).fill('Mahesh Patil');
    await expect(nameField(page)).toHaveValue('Mahesh Patil');
  });

  // =========================================
  // EMAIL FIELD TESTS
  // =========================================

  test('Email Blank Validation', async ({ page }) => {
    await submitButton(page).click();

    await verifyFieldError(page, emailField(page), 'Email', 'This value should not be blank.');
  });

  test('Invalid Email Validation', async ({ page }) => {
    await emailField(page).fill('mahesh');
    await submitButton(page).click();

    await verifyFieldError(page, emailField(page), 'Email', 'This value is not a valid email address.');
  });

  test('Email Without Domain', async ({ page }) => {
    await emailField(page).fill('mahesh@');
    await submitButton(page).click();

    await verifyFieldError(page, emailField(page), 'Email', 'This value is not a valid email address.');
  });

  test('Valid Email', async ({ page }) => {
    await emailField(page).fill('mahesh@test.com');
    await expect(emailField(page)).toHaveValue('mahesh@test.com');
  });

  // =========================================
  // WEBSITE FIELD TESTS
  // =========================================

  test('Website Blank Validation', async ({ page }) => {
    await submitButton(page).click();

    await verifyFieldError(page, websiteField(page), 'Website', 'This value should not be blank.');
  });

  test('Invalid Website Validation', async ({ page }) => {
    await websiteField(page).fill('mahesh');
    await submitButton(page).click();

    await verifyFieldError(page, websiteField(page), 'Website', 'This value is not a valid URL.');
  });

  test('Valid Website', async ({ page }) => {
    await websiteField(page).fill('https://www.google.com');
    await expect(websiteField(page)).toHaveValue('https://www.google.com');
  });

  // =========================================
  // WHAT'S UP DROPDOWN TESTS
  // =========================================

  test('Select Any Whats Up Option', async ({ page }) => {
    await selectAnyWhatsUpOption(page);
  });

  // =========================================
  // COMMENT FIELD TESTS
  // =========================================

  test('Comment Blank Validation', async ({ page }) => {
    await submitButton(page).click();

    await verifyFieldError(page, commentField(page), 'Comment', 'This value should not be blank.');
  });

  test('Comment Spaces Validation', async ({ page }) => {
    await commentField(page).fill('      ');
    await submitButton(page).click();

    await verifyFieldError(page, commentField(page), 'Comment', 'This value should not be blank.');
  });

  test('Comment Minimum Length Validation', async ({ page }) => {
    await commentField(page).fill('Hi');
    await submitButton(page).click();

    await verifyFieldError(page, commentField(page), 'Comment', 'Comment should be at least 10 characters.');
  });

  test('Valid Comment', async ({ page }) => {
    const comment =
      'This is a sample comment for automation testing.';

    await commentField(page).fill(comment);
    await expect(commentField(page)).toHaveValue(comment);
  });

  // =========================================
  // FINAL POSITIVE SUBMISSION TEST
  // =========================================

  test('Submit Form Successfully With Valid Data', async ({ page }) => {

    await nameField(page).fill('Mahesh Patil');
    await emailField(page).fill('mahesh.test@example.com');
    await websiteField(page).fill('https://www.google.com');

    await selectAnyWhatsUpOption(page);

    await commentField(page).fill(
      'This is a valid automation test message for contact form submission.'
    );

    await submitButton(page).click();

    // Verify no validation errors
    const errorBoxes = page.locator('.form-field.is-invalid');
    await expect(errorBoxes).toHaveCount(0);
  });

});

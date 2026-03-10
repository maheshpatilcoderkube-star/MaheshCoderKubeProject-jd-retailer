const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('JD Retailer Login - Save Session', async ({ page }) => {

  const authDir = path.join(__dirname, '..', 'auth');
  const authFile = path.join(authDir, 'auth.json');

  // Create auth folder if not exists
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  // Go to login page
  await page.goto('https://retailer.jdwebnship.com/login', {
    waitUntil: 'networkidle',
  });

  // Fill credentials
  await page.getByRole('textbox', { name: /email/i }).fill('navdeep@yopmail.com');
  await page.getByRole('textbox', { name: /password/i }).fill('Test@123');

  await page.getByRole('button', { name: /sign in/i }).click();

  // Wait for dashboard
  await page.waitForURL('**/dashboard', { timeout: 60000 });

  // Extra safety: confirm something visible on dashboard
  await expect(page).toHaveURL(/dashboard/);

  // Save storage state
await page.context().storageState({
  path: 'retailer/auth/auth.json'
});

  console.log('✅ Login successful & session saved to retailer/auth/auth.json');
});

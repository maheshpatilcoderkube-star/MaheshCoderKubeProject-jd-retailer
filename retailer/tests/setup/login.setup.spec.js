const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('JD Retailer Login - Save Session', async ({ page }) => {
  const authDir = path.join(process.cwd(), 'auth');
  const authFile = path.join(authDir, 'auth.json');

  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  await page.goto('https://rtstage.jdwebnship.com/login', {
    waitUntil: 'networkidle',
  });

  await page.waitForSelector('input[name="login"], input[type="password"]', {
    timeout: 60000,
  });

  const emailField = page.locator('input[name="login"]');
  const passwordField = page.locator('input[type="password"], input[name="password"], input[id*="password"]').first();
  const signInButton = page.locator('button:has-text("Sign In")').first();

  await emailField.fill('mshpatil34@gmail.com');
  await passwordField.fill('Mshpatil369!');
  await signInButton.click();

  await page.waitForURL(/dashboard|home|portal/, { timeout: 60000 });
  await expect(page).toHaveURL(/dashboard/);

  await page.context().storageState({ path: authFile });

  console.log('✅ Login successful & session saved to auth/auth.json');
});

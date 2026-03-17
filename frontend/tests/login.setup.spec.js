import { test } from '@playwright/test';

test('Manual OTP login and save session', async ({ page }) => {

  await page.context().clearCookies(); // ✅ clear session

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });

  // ✅ Auto click profile icon (SVG fix)
  await page.locator('svg.lucide-circle-user-round').first().click();

  const frame = page.frameLocator('#headless-iframe');

  await frame.getByRole('textbox', { name: /mobile number/i }).fill('8511332868');

  console.log('👉 Enter OTP manually within 20 seconds...');

  const toastPromise = page.waitForSelector('text=/login.*success/i', {
    timeout: 60000
  });

  await page.waitForTimeout(20000);

  await toastPromise;

  console.log('✅ Login successful detected');

  await page.context().storageState({
    path: 'auth/user.json'
  });

  console.log('✅ Session saved');

});
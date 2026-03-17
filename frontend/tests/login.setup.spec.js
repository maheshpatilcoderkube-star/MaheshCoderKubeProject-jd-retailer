import { test, expect } from '@playwright/test';

const MOBILE_NUMBER = '8511332868';

async function clearBrowserState(page) {
  await page.context().clearCookies();

  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
}

async function openLoginModal(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });

  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.locator('svg.lucide-circle-user-round').first().click();

  const retryLink = page.locator('#redirect-text-fastrr a.retry_custom').first();
  if (await retryLink.isVisible({ timeout: 5000 }).catch(() => false)) {
    await retryLink.click();
    await page.waitForLoadState('domcontentloaded');
    await page.locator('svg.lucide-circle-user-round').first().click();
  }
}

test('Manual OTP login and save session', async ({ page }) => {
  await clearBrowserState(page);
  await openLoginModal(page);

  const frame = page.frameLocator('#headless-iframe');
  const mobileNumberInput = frame.getByRole('textbox', { name: /mobile number/i });

  await expect(mobileNumberInput).toBeVisible({ timeout: 30000 });
  await mobileNumberInput.fill(MOBILE_NUMBER);

  console.log('Enter OTP manually within 20 seconds...');

  const toastPromise = page.waitForSelector('text=/login.*success/i', {
    timeout: 60000
  });

  await page.waitForTimeout(20000);
  await toastPromise;

  console.log('Login successful detected');

  await page.context().storageState({
    path: 'auth/user.json'
  });

  console.log('Session saved');
});

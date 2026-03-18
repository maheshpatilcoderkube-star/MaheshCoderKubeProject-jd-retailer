import { test, expect } from '@playwright/test';

const MOBILE_NUMBER = '8511332868';
const AUTH_TIMEOUT_MS = 120000;
const TOAST_TIMEOUT_MS = 120000;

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

async function waitForAuthenticatedSession(page, timeout = AUTH_TIMEOUT_MS) {
  await expect(page.locator('#headless-iframe')).toBeHidden({ timeout: 30000 }).catch(() => {});

  await expect
    .poll(async () => {
      if (page.isClosed()) {
        return false;
      }

      return page.evaluate(() => {
        try {
          const authRaw = window.localStorage.getItem('persist:root');
          if (!authRaw) return false;

          const parsedRoot = JSON.parse(authRaw);
          if (!parsedRoot.auth) return false;

          const authState = JSON.parse(parsedRoot.auth);
          return Boolean(authState?.isAuthenticated && authState?.user?.token);
        } catch {
          return false;
        }
      }).catch(() => false);
    }, {
      timeout,
      intervals: [1000, 2000, 3000]
    })
    .toBeTruthy();
}

async function waitForLoginSuccessToast(page, timeout = TOAST_TIMEOUT_MS) {
  const successToast = page.getByText(/login successful/i).first();
  await expect(successToast).toBeVisible({ timeout });
}

test('Manual OTP login and save session', async ({ page }) => {
  test.setTimeout(3 * 60 * 1000);

  await clearBrowserState(page);
  await openLoginModal(page);

  const frame = page.frameLocator('#headless-iframe');
  const mobileNumberInput = frame.getByRole('textbox', { name: /mobile number/i });

  await expect(mobileNumberInput).toBeVisible({ timeout: 30000 });
  await mobileNumberInput.fill(MOBILE_NUMBER);

  const keepLoggedInCheckbox = page.getByRole('checkbox', { name: /keep me logged in/i });
  if (await keepLoggedInCheckbox.isVisible().catch(() => false)) {
    await keepLoggedInCheckbox.check({ force: true });
  }

  console.log('Complete OTP in the opened window. Waiting for Login successful message...');

  await waitForLoginSuccessToast(page);
  await waitForAuthenticatedSession(page, 15000).catch(() => {});

  console.log('Login successful detected from toast');

  await page.context().storageState({
    path: 'auth/user.json'
  });

  console.log('Session saved');
});

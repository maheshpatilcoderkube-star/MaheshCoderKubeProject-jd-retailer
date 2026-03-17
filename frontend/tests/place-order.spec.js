import { test, expect } from '@playwright/test';

test('Place order from shop page (random product)', async ({ page }) => {
  await page.goto('/shop?sort_by=recently_added');
  await page.waitForLoadState('networkidle');
  await page.mouse.wheel(0, 2000);

  const products = page.locator('button:has-text("Add"), button:has-text("Cart")');
  await expect(products.first()).toBeVisible({ timeout: 15000 });

  const count = await products.count();
  const startIndex = Math.floor(Math.random() * count);
  const placeOrderBtn = page.locator('button').filter({ hasText: /place order/i }).first();
  let orderReady = false;

  for (let offset = 0; offset < Math.min(count, 5); offset += 1) {
    const currentIndex = (startIndex + offset) % count;
    console.log(`Trying product index: ${currentIndex}`);

    await products.nth(currentIndex).click();

    try {
      await expect(placeOrderBtn).toBeVisible({ timeout: 20000 });
      orderReady = true;
      break;
    } catch {
      // Try another product if this click does not open the cart drawer.
    }
  }

  expect(orderReady).toBeTruthy();
  await placeOrderBtn.click();

  const inlineCashOnDeliveryButton = page.getByRole('button', { name: /cash on delivery/i }).first();
  const iframeCashOnDeliveryButton = page
    .frameLocator('#__uc_iframe')
    .getByRole('button', { name: /cash on delivery/i });

  try {
    await expect(inlineCashOnDeliveryButton).toBeVisible({ timeout: 15000 });
    await inlineCashOnDeliveryButton.click();
  } catch {
    await expect(iframeCashOnDeliveryButton).toBeVisible({ timeout: 30000 });
    await iframeCashOnDeliveryButton.click();
  }

  const confirmingText = page.getByText(/confirming your order/i);
  const successText = page.getByText(/order placed successfully/i);

  await Promise.race([
    confirmingText.waitFor({ timeout: 20000 }).catch(() => null),
    successText.waitFor({ timeout: 20000 }).catch(() => null)
  ]);

  await expect(successText).toBeVisible({ timeout: 20000 });
  console.log('Order placed successfully');
});

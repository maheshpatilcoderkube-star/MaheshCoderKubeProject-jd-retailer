import { test, expect } from '@playwright/test';

test('Place order from shop page (random product)', async ({ page }) => {

  await page.goto('/shop?sort_by=recently_added');

  // ✅ Wait for proper load
  await page.waitForLoadState('networkidle');

  // ✅ Scroll (lazy load fix)
  await page.mouse.wheel(0, 2000);

  // ✅ Flexible selector (FIX)
  const products = page.locator('button:has-text("Add"), button:has-text("Cart")');

  await expect(products.first()).toBeVisible({ timeout: 15000 });

  const count = await products.count();
  const randomIndex = Math.floor(Math.random() * count);

  console.log(`👉 Selecting product index: ${randomIndex}`);

  await products.nth(randomIndex).click();

  const placeOrderBtn = page.getByRole('button', { name: /place order/i });
  await expect(placeOrderBtn).toBeVisible();

  await placeOrderBtn.click();

  const checkoutFrame = page.frameLocator('#__uc_iframe');

  await checkoutFrame.getByText(/cash on delivery/i).click();

  await page.getByText(/confirming your order/i).waitFor({ timeout: 15000 });

  const successText = page.getByText(/order placed successfully/i);

  await expect(successText).toBeVisible({ timeout: 20000 });

  console.log('✅ Order placed successfully');

});

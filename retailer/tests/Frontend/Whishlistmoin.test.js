import { test, expect } from '@playwright/test';

test('wishlist add and remove flow', async ({ page }) => {

  // ----------------------------
  // LOGIN
  // ----------------------------

  await page.goto('https://moinjd.jdwebnship.com/signin');

  await page.fill('input[type="tel"]', '7069999594');

  await page.click("button:has-text('Send OTP')");

  console.log("Enter OTP manually");

  await page.pause();

  // ----------------------------
  // SHOP PAGE
  // ----------------------------

  await page.goto('https://moinjd.jdwebnship.com/shop?sort_by=recently_added');

  await page.waitForLoadState('networkidle');

  // ----------------------------
  // FIND PRODUCT CARD
  // ----------------------------

  const productCard = page.locator(
    '.product-card',
    {
      has: page.locator('h3:text("Linen shirt")')
    }
  ).first();

  await expect(productCard).toBeVisible();

  // ----------------------------
  // WISHLIST BUTTON
  // ----------------------------

  const wishlistButton = productCard.locator(
    'button[aria-label="icon-wishlist"]'
  );

  const heartSvg = wishlistButton.locator('svg');

  // ----------------------------
  // CHECK CURRENT STATE
  // ----------------------------

  const fillBefore = await heartSvg.getAttribute('fill');
  const strokeBefore = await heartSvg.getAttribute('stroke');

  console.log('Before:', fillBefore, strokeBefore);

  // ----------------------------
  // ADD TO WISHLIST
  // ----------------------------

  if (fillBefore !== 'red') {

    console.log('Adding to wishlist');

    await wishlistButton.click();

    // verify red
    await expect(heartSvg).toHaveAttribute('fill', 'red');
    await expect(heartSvg).toHaveAttribute('stroke', 'red');

    console.log('Added successfully');

  } else {

    console.log('Already added');
  }

  // ----------------------------
  // GO TO WISHLIST PAGE
  // ----------------------------

  await page.goto('https://moinjd.jdwebnship.com/my-account/wishlist');

  await page.waitForLoadState('networkidle');

  // ----------------------------
  // FIND SAME PRODUCT
  // ----------------------------

  const wishlistProduct = page.locator(
    '.product-card',
    {
      has: page.locator('h3:text("Linen shirt")')
    }
  ).first();

  await expect(wishlistProduct).toBeVisible();

  // ----------------------------
  // REMOVE FROM WISHLIST
  // ----------------------------

  const removeBtn = wishlistProduct.locator(
    'button[aria-label="icon-wishlist"]'
  );

  const removeSvg = removeBtn.locator('svg');

  await removeBtn.click();

  // wait until removed / white
  await expect(removeSvg).not.toHaveAttribute('fill', 'red');

  console.log('Removed from wishlist');

});
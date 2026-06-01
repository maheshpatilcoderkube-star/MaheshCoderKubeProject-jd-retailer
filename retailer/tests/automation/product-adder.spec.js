import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// This spec mirrors the positive Add Product flow used in ProductAdder.test.js

async function restoreAuth(page) {
  const authPath = path.join(process.cwd(), 'auth', 'auth.json');
  if (!fs.existsSync(authPath)) return;
  let raw;
  try { raw = JSON.parse(fs.readFileSync(authPath, 'utf8')); } catch { return; }
  if (raw.cookies && raw.cookies.length) {
    const cookies = raw.cookies.map(c => ({
      name: c.name, value: c.value, domain: c.domain, path: c.path,
      httpOnly: Boolean(c.httpOnly), secure: Boolean(c.secure), sameSite: c.sameSite || 'Lax',
      expires: c.expires ? Math.floor(c.expires) : undefined
    }));
    try { await test.info().project.use?.addCookies?.(cookies); } catch (e) {}
    try { await page.context().addCookies(cookies); } catch (e) {}
  }
  if (raw.origins && raw.origins.length) {
    for (const origin of raw.origins) {
      if (!origin.origin) continue;
      try {
        await page.goto(origin.origin, { waitUntil: 'domcontentloaded' });
        if (origin.localStorage && origin.localStorage.length) {
          for (const item of origin.localStorage) {
            await page.evaluate(([k, v]) => window.localStorage.setItem(k, v), [item.name, item.value]);
          }
        }
      } catch (e) {}
    }
  }
}

test('Authenticated: Add product positive flow', async ({ page }) => {
  test.setTimeout(3 * 60 * 1000);

  // Restore auth into context
  await restoreAuth(page);

  // Navigate to my-product
  await page.goto('https://rtstage.jdwebnship.com/my-product', { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('domcontentloaded');

  // Click Add Product
  await page.getByRole('link', { name: 'Add Product' }).click();
  await page.getByRole('textbox', { name: /Only letters, numbers, spaces/i }).waitFor({ timeout: 60000 });

  const productName = `Spec Product ${Date.now()}`;
  await page.getByRole('textbox', { name: 'Only letters, numbers, spaces' }).fill(productName);

  // Fill description if present
  const editorSelector = '.ql-editor, .note-editable, .ck-editor__editable';
  const editor = page.locator(editorSelector);
  if (await editor.count() > 0) {
    await editor.first().fill('Automated spec product description');
  } else {
    const tx = page.locator('textarea');
    if (await tx.count() > 0) await tx.first().fill('Automated spec product description');
  }

  // Category
  {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await page.locator('#select2-subCategory-container').click({ timeout: 5000 });
        await page.waitForSelector('.select2-results__option', { state: 'visible', timeout: 5000 });
        const opt = page.locator('.select2-results__option', { hasText: 'Tshirts' }).first();
        if (await opt.count() > 0) { await opt.scrollIntoViewIfNeeded(); await opt.click({ force: true }); break; }
        const search = page.locator('.select2-search__field');
        if (await search.count() > 0) { await search.fill('Tshirts'); await page.waitForTimeout(300); const byText = page.locator('.select2-results__option', { hasText: 'Tshirts' }).first(); if (await byText.count() > 0) { await byText.click({ force: true }); break; } }
        const any = page.locator('.select2-results__option').first();
        if (await any.count() > 0) { await any.click({ force: true }); break; }
      } catch (e) {
        if (attempt === maxAttempts) throw e;
        await page.waitForTimeout(500);
      }
    }
  }

  // Price and qty
  await page.locator('input[name="new_price"]').fill('1500');
  await page.locator('input[name="quantity"]').fill('5');

  // Brand
  {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await page.locator('#select2-kt_ecommerce_add_product_brand_select-container').click({ timeout: 5000 });
        await page.waitForSelector('.select2-results__option', { state: 'visible', timeout: 5000 });
        const opt = page.locator('.select2-results__option', { hasText: 'Puma' }).first();
        if (await opt.count() > 0) { await opt.scrollIntoViewIfNeeded(); await opt.click({ force: true }); break; }
        const search = page.locator('.select2-search__field');
        if (await search.count() > 0) { await search.fill('Puma'); await page.waitForTimeout(300); const byText = page.locator('.select2-results__option', { hasText: 'Puma' }).first(); if (await byText.count() > 0) { await byText.click({ force: true }); break; } }
        const any = page.locator('.select2-results__option').first();
        if (await any.count() > 0) { await any.click({ force: true }); break; }
      } catch (e) {
        if (attempt === maxAttempts) throw e;
        await page.waitForTimeout(500);
      }
    }
  }

  await page.selectOption('select[name="status"]', 'active').catch(() => {});

  // Upload tiny image
  const imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';
  const imagePath = path.join(process.cwd(), 'tests', 'automation', `tmp_${Date.now()}.png`);
  fs.writeFileSync(imagePath, Buffer.from(imageBase64, 'base64'));
  await page.locator('input[name="images[]"]').setInputFiles(imagePath).catch(() => {});

  // Submit
  await page.locator('button:has-text("Add Product")').last().click();
  await page.locator('text=Product added successfully!').waitFor({ timeout: 60000 });

  try { fs.unlinkSync(imagePath); } catch (e) {}
});

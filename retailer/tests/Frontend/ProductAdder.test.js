import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

async function restoreAuth(page) {
  const authPath = path.join(process.cwd(), 'auth', 'auth.json');
  if (!fs.existsSync(authPath)) return;
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(authPath, 'utf8'));
  } catch (e) {
    return;
  }

  if (raw.cookies && raw.cookies.length) {
    const cookies = raw.cookies.map(c => ({
      name: c.name,
      value: c.value,
      domain: c.domain,
      path: c.path,
      httpOnly: Boolean(c.httpOnly),
      secure: Boolean(c.secure),
      sameSite: c.sameSite || 'Lax',
      expires: c.expires ? Math.floor(c.expires) : undefined
    }));
    try {
      await page.context().addCookies(cookies);
    } catch (e) {}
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

test.describe('Positive Product Add Test Cases', () => {

  const dashboardUrl = 'https://rtstage.jdwebnship.com/dashboard';
  const myProductUrl = 'https://rtstage.jdwebnship.com/my-product';

  // Test data (aligned with retailer/data/products.json)
  const category = 'Tshirts';
  const brand = 'Puma';
  const price = '1500';
  const qty = '5';
  const productName = `AutoTest Product ${Date.now()}`;
  const description = 'Automated positive test product description.';

  async function openAddProduct(page) {
    await page.goto(dashboardUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('domcontentloaded');
    if (!page.url().includes('/my-product')) {
      try {
        const productAccordion = page.locator('.menu-item.menu-accordion', { hasText: 'Product' });
        const cls = await productAccordion.getAttribute('class').catch(() => '');
        const isExpanded = cls && cls.includes('show');
        if (!isExpanded) {
          await productAccordion.locator('.menu-link').click().catch(() => {});
          await page.waitForTimeout(400);
        }
        await page.getByRole('link', { name: /my product/i }).click().catch(() => {});
      } catch (e) {
        await page.goto(myProductUrl, { waitUntil: 'domcontentloaded' });
      }
    }

    await page.waitForLoadState('domcontentloaded');
    if (!page.url().includes('/my-product')) {
      await page.goto(myProductUrl, { waitUntil: 'domcontentloaded' });
    }

    await page.getByRole('link', { name: 'Add Product' }).click();
    await page.getByRole('textbox', { name: /Only letters, numbers, spaces/i }).waitFor({ timeout: 60000 });
  }

  async function select2Choose(page, containerSelector, text) {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await page.locator(containerSelector).click({ timeout: 5000 });
        await page.waitForSelector('.select2-results__option', { state: 'visible', timeout: 5000 });
        // try exact match first
        const opt = page.locator('.select2-results__option', { hasText: text }).first();
        if (await opt.count() > 0) {
          await opt.scrollIntoViewIfNeeded();
          await opt.click({ force: true });
          return;
        }

        // fallback: try typing into search box inside select2 if present
        const search = page.locator('.select2-search__field');
        if (await search.count() > 0) {
          await search.fill(text);
          await page.waitForTimeout(300);
          const byText = page.locator('.select2-results__option', { hasText: text }).first();
          if (await byText.count() > 0) {
            await byText.click({ force: true });
            return;
          }
        }

        // final fallback: click first visible option
        const any = page.locator('.select2-results__option').first();
        if (await any.count() > 0) {
          await any.click({ force: true });
          return;
        }
      } catch (e) {
        if (attempt === maxAttempts) throw e;
        await page.waitForTimeout(500);
      }
    }
  }

  test.beforeEach(async ({ page }) => {
    await restoreAuth(page);
    await openAddProduct(page);
  });

  test('Verify product name accepted', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Only letters, numbers, spaces' }).fill(productName);
    await expect(page.getByRole('textbox', { name: 'Only letters, numbers, spaces' })).toHaveValue(productName);
  });

  test('Verify description accepted', async ({ page }) => {
    const editorSelector = '.ql-editor, .note-editable, .ck-editor__editable';
    const editor = page.locator(editorSelector);
    if (await editor.count() > 0) {
      await editor.first().fill(description);
      await expect(editor.first()).toHaveText(description);
    } else {
      const tx = page.locator('textarea');
      if (await tx.count() > 0) {
        await tx.first().fill(description);
        await expect(tx.first()).toHaveValue(description);
      }
    }
  });

  test('Verify category can be selected', async ({ page }) => {
    await select2Choose(page, '#select2-subCategory-container', category);
    await expect(page.locator('#select2-subCategory-container')).toHaveText(/Tshirts|tshirts|Tshirt/i);
  });

  test('Verify price and quantity accepted', async ({ page }) => {
    await page.locator('input[name="new_price"]').fill(price);
    await page.locator('input[name="quantity"]').fill(qty);
    await expect(page.locator('input[name="new_price"]').first()).toHaveValue(price);
    await expect(page.locator('input[name="quantity"]').first()).toHaveValue(qty);
  });

  test('Verify brand selection', async ({ page }) => {
    await select2Choose(page, '#select2-kt_ecommerce_add_product_brand_select-container', brand);
    await expect(page.locator('#select2-kt_ecommerce_add_product_brand_select-container')).toHaveText(/Puma|puma/i);
  });

  test('Verify status set to active', async ({ page }) => {
    await page.selectOption('select[name="status"]', 'active');
    const val = await page.locator('select[name="status"]').inputValue();
    expect(val).toBe('active');
  });

  test('Verify image upload works', async ({ page }) => {
    const imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';
    const imageBuffer = Buffer.from(imageBase64, 'base64');
    const imagePath = path.join(currentDir, `tmp_img_${Date.now()}.png`);
    fs.writeFileSync(imagePath, imageBuffer);

    const input = page.locator('input[name="images[]"]');
    await input.setInputFiles(imagePath);
    const filesCount = await input.evaluate(el => el.files ? el.files.length : 0);
    expect(filesCount).toBeGreaterThan(0);

    try { fs.unlinkSync(imagePath); } catch (e) {}
  });

  test('Complete: Add product positive flow', async ({ page }) => {
    // Fill all fields
    await page.getByRole('textbox', { name: 'Only letters, numbers, spaces' }).fill(productName);
    const editorSelector = '.ql-editor, .note-editable, .ck-editor__editable';
    const editor = page.locator(editorSelector);
    if (await editor.count() > 0) {
      await editor.first().fill(description);
    } else {
      const tx = page.locator('textarea');
      if (await tx.count() > 0) await tx.first().fill(description);
    }

    await select2Choose(page, '#select2-subCategory-container', category);
    const confirmButton = page.getByRole('button', { name: /yes, add it/i });
    if (await confirmButton.isVisible().catch(() => false)) await confirmButton.click();

    await page.locator('input[name="new_price"]').fill(price);
    await page.locator('input[name="quantity"]').fill(qty);

    // Variation handling (best-effort)
    await page.waitForTimeout(500);
    const variationSection = page.locator('text=Variation').locator('..').locator('..');
    if (await variationSection.count() > 0) {
      const inputs = variationSection.locator('input[type="number"]:visible');
      const count = await inputs.count();
      for (let i = 0; i < count; i += 3) {
        if (i < count) await inputs.nth(i).fill(qty).catch(() => {});
        if (i + 1 < count) await inputs.nth(i + 1).fill(price).catch(() => {});
      }
    }

    await select2Choose(page, '#select2-kt_ecommerce_add_product_brand_select-container', brand);
    await page.selectOption('select[name="status"]', 'active').catch(() => {});

    // image upload
    const imageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';
    const imageBuffer = Buffer.from(imageBase64, 'base64');
    const imagePath = path.join(process.cwd(), 'tests', 'Frontend', `tmp_img_${Date.now()}.png`);
    fs.writeFileSync(imagePath, imageBuffer);
    await page.locator('input[name="images[]"]').setInputFiles(imagePath).catch(() => {});

    // Submit
    await page.locator('button:has-text("Add Product")').last().click();
    await page.locator('text=Product added successfully!').waitFor({ timeout: 60000 });

    try { fs.unlinkSync(imagePath); } catch (e) {}
  });

});

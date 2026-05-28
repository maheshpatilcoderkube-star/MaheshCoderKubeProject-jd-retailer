const fs = require("fs");
const path = require("path");

const getRandomProductName = require("./productNames");
const downloadImage = require("../../imageDownloader");
const generateProducts = require("./productGenerator");

async function selectDropdownOption(page, containerSelector, optionText) {
  await page.locator(containerSelector).click({ timeout: 5000 });
  await page.waitForSelector('.select2-results__option', { state: 'visible', timeout: 5000 });
  await page.waitForTimeout(500);
  
  const options = page.locator('.select2-results__option');
  const texts = await options.allTextContents();
  let matchedIndex = -1;
  const cleanSearch = optionText.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i] || "";
    const cleanText = text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (cleanText === cleanSearch || (cleanText && cleanSearch && (cleanText.includes(cleanSearch) || cleanSearch.includes(cleanText)))) {
      matchedIndex = i;
      break;
    }
  }
  
  if (matchedIndex !== -1) {
    const el = options.nth(matchedIndex);
    await el.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
    await el.click({ force: true, timeout: 5000 });
  } else {
    // fallback
    const el = page.locator('.select2-results__option', { hasText: optionText }).last();
    await el.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
    await el.click({ force: true, timeout: 5000 });
  }
}

async function addProducts(page, maxProducts = Infinity) {
  const filePath = path.join(__dirname, "..", "..", "..", "data", "products.json");

  let products = JSON.parse(fs.readFileSync(filePath, "utf8"));

  if (products.length === 0) {
    console.log("⚠ products.json empty. Generating new products...");
    await generateProducts();
    products = JSON.parse(fs.readFileSync(filePath, "utf8"));
  }

  let addedCount = 0;
  while (products.length > 0 && !page.isClosed() && addedCount < maxProducts) {
    const product = products[0];
    console.log(`Adding product for category: ${product.category}`);

    let success = false;

    for (let attempt = 1; attempt <= 2; attempt++) {
      let imagePath = null;
      try {
        console.log(`Attempt ${attempt} for ${product.category}`);

        await page.goto("https://rtstage.jdwebnship.com/dashboard", {
          waitUntil: "domcontentloaded"
        });

        // ---------------- NAVIGATION ----------------
        console.log("Navigating to My Product page...");

        const currentUrl = page.url();
        if (!currentUrl.includes("/my-product")) {
          try {
            const productAccordion = page.locator('.menu-item.menu-accordion', { hasText: 'Product' });
            const isExpanded = await productAccordion.getAttribute('class').then(cls => cls.includes('show'));

            if (!isExpanded) {
              await productAccordion.locator('.menu-link').click();
              await page.waitForTimeout(500);
            }
            await page.getByRole("link", { name: /my product/i }).click();
          } catch (navError) {
            console.log("Sidebar navigation failed, trying direct redirection...");
            await page.goto("https://rtstage.jdwebnship.com/my-product", { waitUntil: "domcontentloaded" });
          }
        }

        await page.waitForLoadState("domcontentloaded");

        if (!page.url().includes("/my-product")) {
          await page.goto("https://rtstage.jdwebnship.com/my-product", { waitUntil: "domcontentloaded" });
        }

        await page.getByRole("link", { name: "Add Product" }).click();

        await page
          .getByRole("textbox", { name: /Only letters, numbers, spaces/i })
          .waitFor({ timeout: 60000 });

        // ---------------- PRODUCT NAME ----------------
        const productName = product.name || getRandomProductName(product.category);

        await page
          .getByRole("textbox", { name: "Only letters, numbers, spaces" })
          .fill(productName);

        // ---------------- DESCRIPTION ----------------
        if (product.description) {
          console.log("Filling product description...");
          try {
            const editorSelector = '.ql-editor, .note-editable, .ck-editor__editable';
            const editor = page.locator(editorSelector);

            if (await editor.count() > 0) {
              await editor.first().fill(product.description);
            } else {
              const textareas = page.locator('textarea');
              if (await textareas.count() > 0) {
                await textareas.first().fill(product.description);
              }
            }
          } catch (e) {
            console.log("Warning: Could not fill description field:", e.message);
          }
        }

        // ---------------- CATEGORY ----------------
        const categoryText = product.category.trim();
        await selectDropdownOption(page, '#select2-subCategory-container', categoryText);
        
        const confirmButton = page.getByRole('button', { name: /yes, add it/i });
        if (await confirmButton.isVisible().catch(() => false)) {
          await confirmButton.click();
        }

        // ---------------- PRICE ----------------
        await page.locator('input[name="new_price"]').fill(product.price.toString());

        // ---------------- QUANTITY ----------------
        await page.locator('input[name="quantity"]').fill(product.qty.toString());

        // ---------------- VARIATION ----------------
        await page.waitForSelector("text=Variation", { timeout: 15000 });
        const variationSection = page.locator("text=Variation").locator("..").locator("..");
        const inputs = variationSection.locator('input[type="number"]:visible');
        const count = await inputs.count();
        await page.waitForTimeout(500);
        for (let i = 0; i < count; i += 3) {
          await inputs.nth(i).fill(product.qty.toString());
          await inputs.nth(i + 1).fill(product.price.toString());
        }

        // ---------------- BRAND ----------------
        console.log(`Selecting brand: ${product.brand}`);
        await selectDropdownOption(page, '#select2-kt_ecommerce_add_product_brand_select-container', product.brand);

        // ---------------- QUALITY ----------------
        const qualitySection = page.locator("text=Quality").locator("..");
        await qualitySection.locator("text=Select an option").click();
        await page.locator("text=Normal").last().click();

        // ---------------- STATUS ----------------
        await page.selectOption('select[name="status"]', "active");

        // ---------------- IMAGE ----------------
        imagePath = await downloadImage(productName, product.category);
        await page.locator('input[name="images[]"]').setInputFiles(imagePath);
        console.log("Image selected:", imagePath);

        // ---------------- SUBMIT ----------------
        await page.locator("text=Add Product").last().scrollIntoViewIfNeeded();
        await page.locator('button:has-text("Add Product")').click();

        // ---------------- SUCCESS CHECK ----------------
        await page.locator("text=Product added successfully!").waitFor({ timeout: 60000 });
        console.log(`✅ Product added successfully: ${productName}`);

        success = true;
        break;
      } catch (error) {
        console.log(`❌ Attempt ${attempt} failed: ${error.message}`);
        if (attempt === 2) {
          console.log(`⚠ Skipping product after 2 failed attempts`);
        }
      } finally {
        if (imagePath && fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
          console.log("Cleaned up temp image:", imagePath);
        }
      }
    }

    if (success) {
      products.shift();
      fs.writeFileSync(filePath, JSON.stringify(products, null, 2));
      console.log(`Queue updated. Remaining products: ${products.length}`);
    } else {
      // If it failed after both attempts, remove it from queue anyway to avoid infinite loops
      products.shift();
      fs.writeFileSync(filePath, JSON.stringify(products, null, 2));
    }

    addedCount += 1;
  }
}

module.exports = addProducts;

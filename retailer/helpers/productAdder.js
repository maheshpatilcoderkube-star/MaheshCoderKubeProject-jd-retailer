const fs = require("fs");
const path = require("path");

const getRandomProductName = require("./productNames");
const getRandomImage = require("./imagePicker");

async function addProducts(page) {

  const filePath = path.join(__dirname, "..", "data", "products.json");

  const products = JSON.parse(fs.readFileSync(filePath, "utf8"));

  while (products.length > 0) {

    const product = products[0]; // Step 1: Peek product instead of removing

    console.log(`Adding product for category: ${product.category}`);

    let success = false;

    for (let attempt = 1; attempt <= 2; attempt++) {

      try {

        console.log(`Attempt ${attempt} for ${product.category}`);

        await page.goto("https://retailer.jdwebnship.com/dashboard", {
          waitUntil: "networkidle"
        });

        // ---------------- NAVIGATION ----------------

        await page.getByRole("link", { name: /my product/i }).click();
        await page.waitForLoadState("networkidle");
        await page.getByRole("link", { name: "Add Product" }).click();

        await page
          .getByRole("textbox", { name: /Only letters, numbers, spaces/i })
          .waitFor({ timeout: 60000 });

        // ---------------- PRODUCT NAME ----------------

        const productName = getRandomProductName(product.category);

        await page
          .getByRole("textbox", { name: "Only letters, numbers, spaces" })
          .fill(productName);

        // ---------------- CATEGORY ----------------

        await page.getByRole("combobox", { name: "Select an option" }).first().click();

        await page.getByRole("option", {
          name: product.category,
          exact: true
        }).click();

        // ---------------- PRICE ----------------

        await page.locator('input[name="new_price"]').fill(product.price.toString());

        // ---------------- VARIATION ----------------

        await page.waitForSelector("text=Variation", { timeout: 15000 });

        const variationSection = page.locator("text=Variation").locator("..").locator("..");
        const inputs = variationSection.locator('input[type="number"]:visible');

        const count = await inputs.count();

        await page.waitForTimeout(500);

        for (let i = 0; i < count; i += 3) {

          await inputs.nth(i).fill(product.qty.toString());       // Quantity
          await inputs.nth(i + 1).fill(product.price.toString()); // New Price

        }

        // ---------------- BRAND ----------------

        const brandSection = page.locator("text=Brand Name").locator("..");

        await brandSection.locator("text=Select an option").click();
        await page.locator(`text=${product.brand}`).last().click();

        // ---------------- QUALITY ----------------

        const qualitySection = page.locator("text=Quality").locator("..");

        await qualitySection.locator("text=Select an option").click();
        await page.locator("text=Normal").last().click();

        // ---------------- STATUS ----------------

        await page.selectOption('select[name="status"]', "active");

        // ---------------- IMAGE ----------------

        const imagePath = getRandomImage(product.category);

        await page.locator('input[name="images[]"]').setInputFiles(imagePath);

        console.log("Uploaded image:", imagePath);

        // ---------------- SUBMIT ----------------

        await page.locator("text=Add Product").last().scrollIntoViewIfNeeded();
        await page.locator('button:has-text("Add Product")').click();

        // ---------------- SUCCESS CHECK ----------------

        await page.locator("text=Product added successfully!")
          .waitFor({ timeout: 60000 });

        console.log(`✅ Product added successfully: ${productName}`);

        // Step 2: mark success
        success = true;

        break;

      } catch (error) {

        // Step 3: catch errors and retry
        console.log(`❌ Attempt ${attempt} failed: ${error.message}`);

        if (attempt === 2) {
          console.log(`⚠ Skipping product after 2 failed attempts`);
        }

      }

    }

    // Step 4: remove from queue only after success
    if (success) {

      products.shift();

      fs.writeFileSync(filePath, JSON.stringify(products, null, 2));

      console.log(`Queue updated. Remaining products: ${products.length}`);

    }

  }

}

module.exports = addProducts;
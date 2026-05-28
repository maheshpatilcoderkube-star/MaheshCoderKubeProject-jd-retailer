const { test } = require("@playwright/test");

const addProducts = require("../../helpers/product/myproduct/productAdder");

test("Add Products - Auto", async ({ page }) => {
  test.setTimeout(0); // Disable timeout for bulk product addition

  // Only add one product after login.
  await addProducts(page, 1);

});

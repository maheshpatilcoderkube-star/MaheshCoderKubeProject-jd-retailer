const { test } = require("@playwright/test");

const addProducts = require("../../retailer/helpers/productAdder");

test("Add Products - Auto", async ({ page }) => {

  await addProducts(page);

});

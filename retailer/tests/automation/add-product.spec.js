const { test } = require("@playwright/test");

const addProducts = require("../../helpers/product/myproduct/productAdder");

test("Add Products - Auto", async ({ page }) => {

  await addProducts(page);

});

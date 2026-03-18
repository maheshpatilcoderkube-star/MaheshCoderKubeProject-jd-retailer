const { test } = require('@playwright/test');
const { fetchNewOrders } = require('../../helpers/customerorders/fetchOrderHelper');
const { cancelOrders } = require('../../helpers/customerorders/cancelOrderHelper');

test('Fetch and Cancel Orders', async ({ page }) => {
  test.setTimeout(10 * 60 * 1000);

  // Step 1: Fetch orders
  await fetchNewOrders(page);

  // Step 2: Cancel orders
  await cancelOrders(page);

});

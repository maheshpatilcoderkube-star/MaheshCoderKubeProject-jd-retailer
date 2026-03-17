const { test } = require('@playwright/test');
const { fetchApprovedOrders } = require('../../helpers/fetchOrderHelper');
const { cancelOrders } = require('../../helpers/cancelOrderHelper');

test('Fetch and Cancel Orders', async ({ page }) => {

  // Step 1: Fetch orders
  await fetchApprovedOrders(page);

  // Step 2: Cancel orders
  await cancelOrders(page);

});

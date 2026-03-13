import { test } from '@playwright/test';
import { fetchApprovedOrders } from '../../retailer/helpers/fetchOrderHelper.js';
import { cancelOrders } from '../../retailer/helpers/cancelOrderHelper.js';

test('Fetch and Cancel Orders', async ({ page }) => {

  // Step 1: Fetch orders
  await fetchApprovedOrders(page);

  // Step 2: Cancel orders
  await cancelOrders(page);

});

import { test } from '@playwright/test';
import { fetchNewOrders } from '../helpers/fetchOrderHelper.js';
import { cancelOrders } from '../helpers/cancelOrderHelper.js';

test('Fetch and Cancel Orders', async ({ page }) => {

  // Step 1: Fetch orders
  await fetchNewOrders(page);

  // Step 2: Cancel orders
  await cancelOrders(page);

});
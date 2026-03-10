import fs from 'fs';
import path from 'path';
import { expect } from '@playwright/test';

export async function cancelOrders(page) {

  const filePath = path.join(process.cwd(), 'retailer', 'data', 'orderIds.json');

  while (true) {

    const fileData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    if (!fileData.orders.length) {
      console.log('✅ No orders left to cancel');
      break;
    }

    const ORDER_ID = fileData.orders[0];
    console.log(`Cancelling Order ID: ${ORDER_ID}`);

    await page.goto('https://retailer.jdwebnship.com/dashboard');

    await page.getByRole('link', { name: /Customer Orders/i }).click();
    await page.waitForLoadState('networkidle');

    await page.click('#kt_app_sidebar_toggle');

    const newTab = page.locator('.nav-tabs').getByText('New');
    if (await newTab.isVisible()) {
      await newTab.click();
    }

    await page.waitForSelector('#order_search');

    const searchBox = page.locator('#order_search');
    await searchBox.fill(String(ORDER_ID));
    await searchBox.press('Enter');

    const orderRow = page.locator('table tbody tr', { hasText: ORDER_ID });

    await expect(orderRow).toBeVisible();

    await orderRow.getByRole('button', { name: /Action/i }).click();

    const orderActionModal = page.locator('.modal.show');
    await expect(orderActionModal).toBeVisible();

    await orderActionModal
      .getByRole('radio', { name: /cancel/i })
      .check();

    const reasonDropdown = orderActionModal.getByRole('combobox', {
      name: '-- Select Reason --'
    });

    await reasonDropdown.click();

    await page.getByRole('option', { name: 'Out of Stock' }).click();

    await orderActionModal
      .getByRole('button', { name: /Submit Action/i })
      .click();

    const confirmModal = page.locator('.swal2-popup:visible');
    await expect(confirmModal).toBeVisible();

    const confirmButton = confirmModal.getByRole('button', {
      name: /Yes, Reject it!/i
    });

    await confirmButton.click();

    await expect(
      page.getByText(/Order has been cancelled./i)
    ).toBeVisible();

    fileData.orders.shift();

    fs.writeFileSync(filePath, JSON.stringify(fileData, null, 2));

    console.log(`✅ Order ${ORDER_ID} removed from file`);
  }
}
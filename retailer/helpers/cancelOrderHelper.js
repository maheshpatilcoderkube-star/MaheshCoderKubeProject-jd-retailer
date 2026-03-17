const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');

async function cancelOrders(page) {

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

    // ---------------- ULTRA-AGGRESSIVE SIDEBAR NEUTRALIZATION ----------------
    // Forcefully hide the sidebar and toggle from the layout to ensure zero interference
    await page.evaluate(() => {
      const sidebar = document.querySelector('#kt_app_sidebar');
      const toggle = document.querySelector('#kt_app_sidebar_toggle');
      if (sidebar) sidebar.style.display = 'none';
      if (toggle) toggle.style.display = 'none';
      document.body.setAttribute('data-kt-app-sidebar-minimize', 'on');
    }).catch(() => { });

    if (page.isClosed()) return;

    // Move mouse to far bottom-right corner to clear ANY accidental hover states
    await page.mouse.move(1200, 800).catch(() => { });
    await page.waitForTimeout(500);

    const approvedTab = page.locator('.nav-tabs').getByText('Approved');
    if (await approvedTab.isVisible()) {
      await approvedTab.click({ force: true });
    }

    await page.waitForSelector('#order_search');

    const searchBox = page.locator('#order_search');
    await searchBox.fill(String(ORDER_ID));
    await searchBox.press('Enter');

    const orderRow = page.locator('table tbody tr', { hasText: ORDER_ID });

    await expect(orderRow).toBeVisible();

    await orderRow.getByRole('button', { name: /Action/i }).click({ force: true });

    const orderActionModal = page.locator('.modal.show');
    await expect(orderActionModal).toBeVisible();

    await orderActionModal
      .getByRole('radio', { name: /cancel/i })
      .click({ force: true, noWaitAfter: true });

    const reasonDropdown = orderActionModal.getByRole('combobox', {
      name: '-- Select Reason --'
    });

    await reasonDropdown.click({ force: true });

    await page.getByRole('option', { name: 'Out of Stock' }).click({ force: true, noWaitAfter: true });

    await orderActionModal
      .getByRole('button', { name: /Submit Action/i })
      .click({ force: true, noWaitAfter: true });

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

module.exports = {
  cancelOrders
};

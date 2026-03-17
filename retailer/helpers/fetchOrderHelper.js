const fs = require('fs');
const path = require('path');

async function fetchApprovedOrders(page) {

  const filePath = path.join(process.cwd(), 'retailer', 'data', 'orderIds.json');

  await page.goto('https://retailer.jdwebnship.com/dashboard');

  await page.getByRole('link', { name: /Customer Orders/i }).click();
  await page.waitForLoadState('networkidle');

  // ---------------- ULTRA-AGGRESSIVE SIDEBAR NEUTRALIZATION ----------------
  await page.evaluate(() => {
    const sidebar = document.querySelector('#kt_app_sidebar');
    const toggle = document.querySelector('#kt_app_sidebar_toggle');
    if (sidebar) sidebar.style.display = 'none';
    if (toggle) toggle.style.display = 'none';
    document.body.setAttribute('data-kt-app-sidebar-minimize', 'on');
  }).catch(() => { });

  if (page.isClosed()) return;

  await page.mouse.move(1200, 800).catch(() => { });
  await page.waitForTimeout(500);

  // Click on Approved Tab
  const approvedTab = page.locator('.nav-tabs').getByText('Approved');

  if (await approvedTab.isVisible()) {
    await approvedTab.click({ force: true });
  }

  // Wait for either orders OR empty message
  await page.waitForTimeout(2000);

  const orderLocator = page.locator('span[data-order-id="main"]');
  const emptyMessage = page.getByText(/no matching records|orders not found/i);

  if (await emptyMessage.isVisible().catch(() => false)) {
    console.log('⚠️ No Orders Found');

    fs.writeFileSync(
      filePath,
      JSON.stringify({ orders: [] }, null, 2),
      'utf-8'
    );

    return;
  }

  if (!(await orderLocator.first().isVisible().catch(() => false))) {
    console.log('⚠️ No Orders Found');

    fs.writeFileSync(
      filePath,
      JSON.stringify({ orders: [] }, null, 2),
      'utf-8'
    );

    return;
  }

  const allOrderIds = [];

  let pageNumber = 1;
  let hasNext = true;

  while (hasNext) {

    console.log(`📄 Scraping New Page ${pageNumber}`);

    const orderIdsOnPage = await page
      .locator('span[data-order-id="main"]')
      .allInnerTexts();

    allOrderIds.push(...orderIdsOnPage.map(id => id.trim()));

    const nextButton = page.locator('button.page-link.next');

    if (await nextButton.isVisible()) {

      const ariaDisabled = await nextButton.getAttribute('aria-disabled');

      if (ariaDisabled === 'true') {
        hasNext = false;
      } else {

        const firstOrderBefore = await page
          .locator('span[data-order-id="main"]')
          .first()
          .innerText();

        await nextButton.click();

        await page.waitForFunction(
          (oldValue) => {
            const el = document.querySelector('span[data-order-id="main"]');
            return el && el.innerText !== oldValue;
          },
          firstOrderBefore
        );

        pageNumber++;
      }

    } else {
      hasNext = false;
    }
  }

  const uniqueOrderIds = [...new Set(allOrderIds)];

  fs.writeFileSync(
    filePath,
    JSON.stringify({ orders: uniqueOrderIds }, null, 2),
    'utf-8'
  );

  console.log(`✅ Total New Orders Saved: ${uniqueOrderIds.length}`);
}

module.exports = {
  fetchApprovedOrders
};

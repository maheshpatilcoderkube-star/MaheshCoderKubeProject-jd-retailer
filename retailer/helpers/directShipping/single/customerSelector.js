export async function selectCustomer(page, index = 1) {
    console.log(`👤 Selecting customer #${index}`);

    await page.locator('#customerDetails').click({ force: true });

    await page.waitForSelector('#customerCardsContainer');

    const customerCard = page.locator(`.badge:has-text("#${index}")`).locator('..').locator('..');

    await customerCard.locator('button:has-text("Select")').click();

    await page.waitForTimeout(1000);
}
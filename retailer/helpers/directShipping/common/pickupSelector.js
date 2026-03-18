export async function selectPickupLocation(page) {
    console.log('📍 Selecting Pickup Location');

    await page.locator('#select2-pickup_addressid-container').click();

    await page.waitForSelector('.select2-results__option');

    await page.locator('.select2-results__option')
        .filter({ hasText: '📍' })
        .first()
        .click();
}
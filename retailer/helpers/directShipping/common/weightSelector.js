export async function selectWeight(page) {
    console.log('⚖️ Selecting Weight');

    await page.locator('#select2-product_weight-container').click();

    await page.waitForSelector('.select2-results__option');

    await page.locator('.select2-results__option:has-text("500G")').click();
}
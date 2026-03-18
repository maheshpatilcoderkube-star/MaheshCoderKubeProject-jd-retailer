export async function selectCourier(page) {
    try {
        console.log('🚚 Selecting Courier');

        // Click button
        await page.locator('#selectCourierBtn').click();

        // Wait for modal
        const modal = page.locator('.modal.show');
        await modal.waitFor();

        // ✅ Wait until loading disappears
        await page.waitForFunction(() => {
            const rows = document.querySelectorAll('#courierDetailsBody tr');
            return rows.length > 0 && !rows[0].innerText.includes('Loading');
        });

        // ✅ NOW define rows (THIS WAS MISSING)
        const rows = modal.locator('#courierDetailsBody tr');

        const count = await rows.count();
        console.log(`🔍 Total courier rows: ${count}`);

        // 🔥 Loop through rows
        for (let i = 0; i < count; i++) {
            const row = rows.nth(i);

            const rowText = await row.innerText();
            console.log(`🧾 Row ${i}: ${rowText}`);

            if (
                rowText.toLowerCase().includes('surface') &&
                rowText.toLowerCase().includes('bluedart')
            ) {
                await row.locator('button.select-courier').click();
                console.log('✅ Selected Surface + Bluedart');
                return;
            }
        }

        // 🔥 Fallback
        console.log('⚠️ Exact match not found, selecting first courier');
        await rows.first().locator('button.select-courier').click();

    } catch (error) {
        console.error('❌ Error in selectCourier:', error.message);
        throw error;
    }
}
export async function submitOrder(page, type = 'create') {
    try {
        console.log(`🧾 Submitting Order: ${type}`);

        if (type === 'create') {
            const createBtn = page.locator('#submitBtn1');

            await createBtn.waitFor({ state: 'visible' });
            await createBtn.click();

            console.log('✅ Create Order clicked');

        } else if (type === 'ship') {
            const shipBtn = page.locator('#submitBtn');

            await shipBtn.waitFor({ state: 'visible' });
            await shipBtn.click();

            console.log('🚚 Ship Order clicked');
        }

    } catch (error) {
        console.error('❌ Error in submitOrder:', error.message);
        throw error;
    }
}
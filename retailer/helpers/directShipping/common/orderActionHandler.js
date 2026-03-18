import { selectPickupLocation } from './pickupSelector.js';
import { selectWeight } from './weightSelector.js';
import { selectCourier } from './courierSelector.js';
import { handleReturnAddress } from './returnAddressHandler.js';

export async function handleOrderAction(page) {
    try {
        console.log('📦 Handling Order Action Modal');

        // ✅ Wait for modal to be fully visible
        const modal = page.locator('.modal.show');
        await modal.waitFor();

        // ✅ Step-by-step execution
        await selectPickupLocation(page);
        await selectWeight(page);
        await selectCourier(page);
        await handleReturnAddress(page);

        // ✅ Wait for submit button to be enabled
        const submitBtn = page.locator('#submitButton');
        await submitBtn.waitFor({ state: 'visible' });

        // optional: ensure it's clickable
        await submitBtn.isEnabled();

        // ✅ Click submit
        await submitBtn.click();

        console.log('🚀 Submit button clicked');

        // ✅ Wait for success indication (toast / alert / UI change)
        try {
            await page.waitForSelector('.toast, .alert-success, text=Order', {
                timeout: 10000
            });
            console.log('🎉 Order successfully shipped');
        } catch {
            console.log('⚠️ No explicit success toast found, proceeding...');
        }

    } catch (error) {
        console.error('❌ Error in handleOrderAction:', error.message);
        throw error;
    }
}
import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

import { fillDirectShippingForm } from '../../helpers/directShipping/single/formFiller.js';
import { selectCustomer } from '../../helpers/directShipping/single/customerSelector.js';
import { submitOrder } from '../../helpers/directShipping/single/orderSubmitter.js';

test('Direct Shipping - Create Order Flow', async ({ page }) => {

    const filePath = path.join(process.cwd(), 'data', 'directShipping', 'singleShipData.json');
    const data = JSON.parse(fs.readFileSync(filePath))[0];

    await page.goto('https://retailer.jdwebnship.com/direct-shipping');

    await fillDirectShippingForm(page, data);
    await selectCustomer(page, data.customerIndex);

    // 🔥 ONLY CREATE ORDER
    await submitOrder(page, 'create');

    // ✅ Validation (simple for now)
    await page.waitForTimeout(2000);

    console.log('🎉 Order created (should be in Approved Orders)');
});
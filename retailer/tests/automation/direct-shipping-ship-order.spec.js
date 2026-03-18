import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

import { fillDirectShippingForm } from '../../helpers/directShipping/single/formFiller.js';
import { selectCustomer } from '../../helpers/directShipping/single/customerSelector.js';
import { submitOrder } from '../../helpers/directShipping/single/orderSubmitter.js';
import { handleOrderAction } from '../../helpers/directShipping/common/orderActionHandler.js';

test('Direct Shipping - Ship Order Flow', async ({ page }) => {

    const filePath = path.join(process.cwd(), 'data', 'directShipping', 'singleShipData.json');
    const data = JSON.parse(fs.readFileSync(filePath))[0];

    await page.goto('https://retailer.jdwebnship.com/direct-shipping');

    await fillDirectShippingForm(page, data);
    await selectCustomer(page, data.customerIndex);

    await submitOrder(page, 'ship');

    await handleOrderAction(page);

});
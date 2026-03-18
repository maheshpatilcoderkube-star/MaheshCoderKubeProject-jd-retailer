import { test } from '@playwright/test';

import { uploadBulkFile } from '../../helpers/directShipping/bulk/bulkUploader.js';
import { handleOrderAction } from '../../helpers/directShipping/common/orderActionHandler.js';

test('Direct Shipping - Bulk Flow', async ({ page }) => {

    await page.goto('https://retailer.jdwebnship.com/direct-shipping');

    await uploadBulkFile(page, 'bulk-orders.xlsx');

    await handleOrderAction(page);

});
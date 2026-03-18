import path from 'path';

export async function uploadBulkFile(page, fileName) {
    await page.click('text=Bulk Ship');

    const filePath = path.join(process.cwd(), 'data', 'files', fileName);

    await page.setInputFiles('input[type="file"]', filePath);

    await page.waitForTimeout(2000);
}
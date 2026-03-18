import fs from 'fs';

// ✅ Import your existing downloader (CommonJS)
import downloadImage from '../../imageDownloader.js';

// 🔁 Category mapping
const categoryImageMap = {
    SHIRTS: 'men shirt fashion',
    'T-SHIRTS': 'tshirt clothing',
    DENIMS: 'jeans denim',
    'TRACK PANTS': 'track pants',
    SHOES: 'running shoes',
    PERFUMES: 'perfume bottle luxury',
    HANDBAGS: 'women handbag',
    WATCH: 'wrist watch luxury'
};

export async function fillDirectShippingForm(page, data) {
    try {
        console.log('📝 Filling Direct Shipping Form...');

        // ✅ Product Name
        await page.fill('#product_name', data.productName);

        // 🔥 IMAGE FROM PEXELS
        try {
            const query =
                categoryImageMap[data.subcategory] ||
                data.subcategory ||
                data.productName;

            console.log(`📸 Fetching image for: ${query}`);

            const imagePath = await downloadImage(data.productName, query);

            if (imagePath && fs.existsSync(imagePath)) {
                await page.setInputFiles('#product_image', imagePath);
                console.log('✅ Image uploaded');
            } else {
                console.log('⚠️ Image not found, skipping upload');
            }

        } catch (err) {
            console.log('⚠️ Image fetch failed:', err.message);
        }

        // ✅ Price
        await page.fill('#price', data.price);

        // ✅ Quantity
        await page.fill('#qty', data.qty);

        // ✅ Subcategory (Select2 FIXED + STABLE)
        if (data.subcategory) {
            console.log(`📂 Selecting category: ${data.subcategory}`);

            // wait for element
            await page.waitForSelector('#select2-subCategory-container');

            // click visible Select2
            await page.locator('#select2-subCategory-container').click({ force: true });

            // wait for dropdown render
            await page.waitForSelector('.select2-results__option');

            // small stability wait (important for Select2)
            await page.waitForTimeout(300);

            // select option
            await page.locator('.select2-results__option')
                .filter({ hasText: data.subcategory })
                .first()
                .click();
        }

        console.log('✅ Form filled successfully');

    } catch (error) {
        console.error('❌ Error in formFiller:', error);
        throw error;
    }
}
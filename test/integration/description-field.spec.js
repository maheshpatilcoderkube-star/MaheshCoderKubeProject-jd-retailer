const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
    const browser = await chromium.launch({ headless: false }); 
    const authPath = path.join(process.cwd(), 'auth', 'auth.json');
    const contextOptions = fs.existsSync(authPath) ? { storageState: authPath } : {};
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();

    try {
        console.log("Navigating...");
        await page.goto("https://retailer.jdwebnship.com/my-product", { waitUntil: "networkidle" });
        console.log("On page:", page.url());
        
        if (page.url().includes('login')) {
            console.log("Need to login again. Auth state might be expired.");
            return;
        }

        await page.getByRole("link", { name: "Add Product" }).click();
        await page.waitForLoadState('networkidle');
        console.log("On add product page.");

        // Let's just find ALL textareas as a fallback
        const textareas = await page.locator('textarea').all();
        console.log(`Found ${textareas.length} textareas on the page.`);
        
        for (let i = 0; i < textareas.length; i++) {
            const name = await textareas[i].getAttribute('name');
            const placeholder = await textareas[i].getAttribute('placeholder');
            console.log(`Textarea ${i}: name="${name}", placeholder="${placeholder}"`);
        }

        // Specific editors
        const qlFound = await page.locator('.ql-editor').count();
        if (qlFound > 0) console.log("Found Quill editor (.ql-editor)");
        
        const ckFound = await page.locator('.ck-editor__editable').count();
        if (ckFound > 0) console.log("Found CKEditor (.ck-editor__editable)");

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await browser.close();
    }
})();

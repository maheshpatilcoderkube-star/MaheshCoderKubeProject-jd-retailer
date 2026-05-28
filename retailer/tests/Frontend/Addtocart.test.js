import { test, expect } from '@playwright/test';

test('Login -> Find Product -> Add To Cart -> Checkout', async ({ page }) => {

    // ======================================================
    // LOGIN
    // ======================================================

    await page.goto('https://moinjd.jdwebnship.com/signin');

    await page.fill('input[type="tel"]', '7069999594');

    await page.click("button:has-text('Send OTP')");

    console.log("Enter OTP manually");

    // Manual OTP
    await page.pause();

    // ======================================================
    // OPEN SHOP PAGE
    // ======================================================

    await page.goto(
        'https://moinjd.jdwebnship.com/shop?sort_by=recently_added'
    );

    await page.waitForLoadState('networkidle');

    // ======================================================
    // PRODUCT IDS
    // ======================================================

    const productIds = [
        'SKU1768541271163024',
        'SKU1773298484761302',
        'SKU1775025103249516',
        'SKU1773998325643800',
        'SKU1772700692294572'
    ];

    let productFound = false;

    // ======================================================
    // FIND PRODUCT
    // ======================================================

    while (!productFound) {

        for (const productId of productIds) {

            console.log(`Searching Product => ${productId}`);

            const productCard = page.locator(
                `[data-product-id="${productId}"]`
            );

            const count = await productCard.count();

            if (count > 0) {

                console.log(`Product Found => ${productId}`);

                await productCard
                    .locator('.abs_image_wrapper')
                    .first()
                    .click();

                await page.waitForLoadState('networkidle');

                await expect(page).toHaveURL(/products/);

                productFound = true;
                break;
            }
        }

        // ======================================================
        // LOAD MORE
        // ======================================================

        if (!productFound) {

            console.log('Clicking Load More');

            const loadMoreBtn = page.locator(
                'button:has-text("Load More")'
            );

            const visible = await loadMoreBtn.isVisible()
                .catch(() => false);

            if (visible) {

                await loadMoreBtn.click();

                await page.waitForTimeout(3000);

            } else {

                console.log('Load More button not found');
                break;
            }
        }
    }

    // ======================================================
    // RANDOM QUANTITY ADD
    // ======================================================

    const randomQuantity = Math.floor(Math.random() * 5) + 1;

    console.log(`Random Quantity => ${randomQuantity}`);

    const plusButton = page.locator(
        '.quantity-wrapper button'
    ).nth(1);

    for (let i = 1; i < randomQuantity; i++) {

        await plusButton.click();

        await page.waitForTimeout(500);
    }

    console.log(`Quantity Updated => ${randomQuantity}`);

    // ======================================================
    // ADD TO CART
    // ======================================================

    const addToCartButton = page
        .getByRole('button', { name: 'Add to Cart' })
        .first();

    await expect(addToCartButton).toBeVisible();

    await addToCartButton.click();

    console.log('Product Added To Cart');

    await page.waitForTimeout(3000);

    // ======================================================
    // OPEN CART PAGE
    // ======================================================

    await page.goto('https://moinjd.jdwebnship.com/cart');

    await page.waitForLoadState('networkidle');

    await expect(page).toHaveURL(/cart/);

    console.log('Cart Page Opened');

    // ======================================================
    // CLICK CHECKOUT
    // ======================================================

    const checkoutButton = page.locator(
        'button:has-text("Checkout")'
    );

    await expect(checkoutButton).toBeVisible();

    await checkoutButton.click();

    await page.waitForLoadState('networkidle');

    await expect(page).toHaveURL(/checkout/);

    console.log('Checkout Page Opened');

    // ======================================================
    // CLICK ADD NEW ADDRESS
    // ======================================================

    const addAddressButton = page.locator(
        'button[name="Add New Address"]'
    );

    await expect(addAddressButton).toBeVisible();

    await addAddressButton.click();

    console.log('Address Form Opened');

    // ======================================================
    // WAIT FOR MODAL
    // ======================================================

    await page.waitForSelector('#firstname');

    // ======================================================
    // RANDOM ADDRESS DATA ARRAY
    // ======================================================

    const addressData = [
        {
            firstName: 'Rahul',
            lastName: 'Sharma',
            email: 'rahul@gmail.com',
            altPhone: '9876543211',
            address: 'MG Road Near City Mall',
            zip: '380001'
        },
        {
            firstName: 'Amit',
            lastName: 'Patel',
            email: 'amit@gmail.com',
            altPhone: '9876543221',
            address: 'Satellite Road Ahmedabad',
            zip: '380015'
        },
        {
            firstName: 'Vikas',
            lastName: 'Singh',
            email: 'vikas@gmail.com',
            altPhone: '9876543231',
            address: 'Connaught Place Delhi',
            zip: '110001'
        },
        {
            firstName: 'Rohit',
            lastName: 'Verma',
            email: 'rohit@gmail.com',
            altPhone: '9876543241',
            address: 'Andheri West Mumbai',
            zip: '400053'
        }
    ];

    // ======================================================
    // RANDOM ADDRESS SELECT
    // ======================================================

    const randomAddress =
        addressData[Math.floor(Math.random() * addressData.length)];

    console.log('Selected Random Address =>', randomAddress);

    // ======================================================
    // FILL ADDRESS FORM
    // ======================================================

    await page.locator('#firstname').fill(
        randomAddress.firstName
    );

    await page.locator('#lastname').fill(
        randomAddress.lastName
    );

    await page.locator('#email').fill(
        randomAddress.email
    );

    // PHONE FIELD REMOVE KIYA

    await page.locator('#alt_phone_number').fill(
        randomAddress.altPhone
    );

    await page.locator('#address').fill(
        randomAddress.address
    );

    await page.locator('#pincode').fill(
        randomAddress.zip
    );

    console.log('Address Form Filled');

    // ======================================================
    // WAIT AUTO LOAD
    // ======================================================

    await page.waitForTimeout(3000);

    // ======================================================
    // RANDOM ADDRESS TYPE
    // ======================================================

    const addressTypes = ['Home', 'Work', 'Other'];

    const randomType =
        addressTypes[Math.floor(Math.random() * addressTypes.length)];

    await page.locator(
        `label:has-text("${randomType}")`
    ).click();

    console.log(`Selected Address Type => ${randomType}`);

    // ======================================================
    // RANDOM TOGGLE
    // ======================================================

    const defaultToggle = page.locator(
        'button[role="switch"]'
    );

    const shouldEnableDefault =
        Math.random() > 0.5;

    if (shouldEnableDefault) {

        const checked =
            await defaultToggle.getAttribute('aria-checked');

        if (checked === 'false') {

            await defaultToggle.click();
        }

        console.log('Default Address => ON');

    } else {

        console.log('Default Address => OFF');
    }

    // ======================================================
    // SAVE ADDRESS
    // ======================================================

    const saveAddressButton = page.locator(
        'button:has-text("Save Address")'
    );

    await expect(saveAddressButton).toBeVisible();

    await saveAddressButton.click();

    console.log('Address Saved');

    await page.waitForTimeout(3000);

    // ======================================================
    // PLACE ORDER
    // ======================================================

    const placeOrderButton = page.locator(
        'button:has-text("Place Order")'
    );

    await expect(placeOrderButton).toBeVisible();

    await placeOrderButton.click();

    console.log('Order Placed Successfully');

    await page.waitForLoadState('networkidle');

});
export async function handleReturnAddress(page) {
    console.log('🔁 Handling Return Address');

    const toggle = page.locator('#sameAsReturnAddress');

    if (!(await toggle.isChecked())) {
        await toggle.click();
    }
}
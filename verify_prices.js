const generateProducts = require("./retailer/helpers/productGenerator");
const fs = require("fs");
const path = require("path");

async function verify() {
    console.log("Starting verification...");
    process.env.GEMINI_API_KEY = "";
    try {
        await generateProducts();
        console.log("Products generated successfully.");
        const filePath = path.join(__dirname, "retailer", "data", "products.json");
        console.log("Reading products from:", filePath);
        const products = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        console.log("Generated Prices:", products.map(p => p.price));

        const allRounded = products.every(p => p.price % 500 === 0);
        if (allRounded && products.length > 0) {
            console.log("✅ All prices are correctly rounded to multiples of 500.");
        } else if (products.length === 0) {
            console.error("❌ No products were generated.");
        } else {
            console.error("❌ Some prices are not rounded correctly.");
        }
    } catch (err) {
        console.error("❌ Verification failed with error:", err);
        process.exit(1);
    }
}

verify();

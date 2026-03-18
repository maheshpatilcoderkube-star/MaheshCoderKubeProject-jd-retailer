const fs = require("fs");
const path = require("path");
const categories = require("./categories");
const { generateDescription } = require("../../aiHelper");
const getRandomProductName = require("./productNames");

async function generateProducts() {

  const filePath = path.join(__dirname, "..", "..", "..", "data", "products.json");

  const brands = ["Nike", "Adidas", "Puma", "Reebok"];

  const categoryList = Object.values(categories);

  const products = [];
  const usedNames = new Set();

  console.log("Generating products and AI descriptions...");

  while (products.length < 5) {

    const category = categoryList[Math.floor(Math.random() * categoryList.length)];
    const productName = getRandomProductName(category.name);

    // Ensure uniqueness
    if (usedNames.has(productName)) continue;
    usedNames.add(productName);

    const description = await generateDescription(productName, category.name);

    products.push({
      category: category.name,
      name: productName,
      description: description,
      price: (Math.floor(Math.random() * 10) + 1) * 500,
      qty: (Math.floor(Math.random() * 5) + 1) * 10,
      brand: brands[Math.floor(Math.random() * brands.length)]
    });

    console.log(`- Prepared: ${productName} (AI Description: ${description.substring(0, 30)}...)`);
  }

  fs.writeFileSync(filePath, JSON.stringify(products, null, 2));

  console.log(`✅ Generated ${products.length} products with AI descriptions in products.json`);
}

module.exports = generateProducts;

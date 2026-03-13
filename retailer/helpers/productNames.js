const categories = require("./categories");

function getRandomProductName(categoryName) {

  const category = Object.values(categories).find(
    c => c.name.toLowerCase() === categoryName.toLowerCase()
  );

  if (!category) {
    // Fallback: If category not in list, use categoryName as the product name
    return categoryName;
  }

  const list = category.productNames;
  const index = Math.floor(Math.random() * list.length);

  return list[index];

}

module.exports = getRandomProductName;
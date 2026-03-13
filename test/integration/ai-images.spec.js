const downloadImage = require("../../retailer/helpers/imageDownloader");
const fs = require("fs");

async function test() {
  const testCases = [
    { name: "Classic Gold Plate Dress Watch", cat: "MEN'S - WATCH" },
    { name: "Premium Leather Oxford Shoes", cat: "MEN'S SHOES" },
    { name: "Heavyweight Oversized T-Shirt", cat: "T-SHIRTS" }
  ];

  for (const t of testCases) {
    console.log(`Testing: ${t.name} in ${t.cat}`);
    try {
      const path = await downloadImage(t.name, t.cat);
      console.log(`✅ AI Image Generated: ${path}`);
      // In a real environment we would inspect this, but for now we check existence and size
      const stats = fs.statSync(path);
      console.log(`   Size: ${stats.size} bytes`);
      // fs.unlinkSync(path); // Keep one to check manually if user wants
    } catch (error) {
      console.error(`❌ Failed:`, error.message);
    }
  }
}

test();

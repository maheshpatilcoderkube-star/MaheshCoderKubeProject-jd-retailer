const downloadImage = require("../../retailer/helpers/imageDownloader");
const fs = require("fs");

async function test() {
  const testCases = [
    { name: "Classic Men Shirt", cat: "SHIRTS" },
    { name: "Luxury Watch", cat: "MEN'S - WATCH" }
  ];

  for (const t of testCases) {
    console.log(`Testing: ${t.name} in ${t.cat}`);
    try {
      const path = await downloadImage(t.name, t.cat);
      console.log(`✅ Pexels Image Downloaded: ${path}`);
      const stats = fs.statSync(path);
      console.log(`   Size: ${stats.size} bytes`);
      // Keep one to check manually
    } catch (error) {
      console.error(`❌ Failed:`, error.message);
    }
  }
}

test();

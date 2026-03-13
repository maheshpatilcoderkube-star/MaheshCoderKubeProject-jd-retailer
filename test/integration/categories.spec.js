const downloadImage = require("../../retailer/helpers/imageDownloader");
const fs = require("fs");

async function test() {
  const categories = ["watch", "classic shirt", "tshirt", "shoes"];

  for (const cat of categories) {
    console.log(`Testing category: ${cat}`);
    try {
      const path = await downloadImage(cat);
      console.log(`✅ Success for ${cat}! Image: ${path}`);
      const stats = fs.statSync(path);
      console.log(`   File size: ${stats.size} bytes`);
      if (fs.existsSync(path)) fs.unlinkSync(path);
    } catch (error) {
      console.error(`❌ Failed for ${cat}:`, error.message);
    }
  }
}

test();

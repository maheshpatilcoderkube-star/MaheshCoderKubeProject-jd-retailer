const downloadImage = require("../../retailer/helpers/imageDownloader");
const fs = require("fs");

async function test() {
  console.log("Starting image download test...");
  try {
    const path = await downloadImage("mens tshirt");
    console.log(`Success! Image downloaded to: ${path}`);
    const stats = fs.statSync(path);
    console.log(`File size: ${stats.size} bytes`);

    // Cleanup
    // fs.unlinkSync(path);
    // console.log("Test file cleaned up.");
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exit(1);
  }
}

test();

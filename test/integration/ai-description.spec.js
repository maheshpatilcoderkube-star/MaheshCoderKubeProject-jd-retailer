const { generateDescription } = require("../../retailer/helpers/aiHelper");

async function testConnectivity() {
  console.log("Testing Gemini API connectivity...");
  try {
    const description = await generateDescription("Men's Running Shoes", "FOOTWEAR");
    console.log("\n--- API Test Result ---");
    console.log(`Generated Description: ${description}`);
    console.log("\n✅ Success! The AI is working correctly.");
  } catch (err) {
    console.error("❌ API Test Failed:", err);
  }
}

testConnectivity();

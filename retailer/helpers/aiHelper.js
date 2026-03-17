const path = require("path");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

// Ensure the API key is available
const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

/**
 * Generates an SEO-friendly product description using Gemini.
 * @param {string} productName - The name of the product.
 * @param {string} category - The category of the product.
 * @returns {Promise<string>} The generated description.
 */
async function generateDescription(productName, category) {
  if (!genAI) {
      console.warn("⚠ GEMINI_API_KEY is missing in .env file. Returning default description.");
      return `${productName} is a premium product in the ${category} category.`;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Write a professional, catchy, and SEO-friendly single-paragraph product description for an e-commerce website.
      Product Name: "${productName}"
      Category: "${category}"
      Do not include any formatting like bolding or bullet points. Just return the text.
      Keep it between 2 to 4 sentences.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();
    
    // Clean up any potential markdown or quotes the AI might still include
    text = text.replace(/^["']|["']$/g, '').trim();

    return text;
  } catch (error) {
    console.error("❌ Failed to generate AI description:", error.message);
    return `${productName} is a high-quality product perfect for your needs.`;
  }
}

module.exports = {
  generateDescription
};

const fs = require("fs");
const path = require("path");
const https = require("https");
const { pipeline } = require("stream/promises");

const PEXELS_API_KEY = "Xpbu6f565e1irkDj05JPMXYnNJFNv3BBXoG3mO3bEnXny6tD6rmgrHx5";

/**
 * Downloads a product image using Pexels API.
 * @param {string} name Product name
 * @param {string} category Category name
 * @returns {Promise<string>} Path to the downloaded image
 */
async function downloadImage(name, category) {
  const tempDir = path.join(process.cwd(), "retailer", "temp");
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const fileName = `temp_${Date.now()}.jpg`;
  const filePath = path.join(tempDir, fileName);

  const query = encodeURIComponent(`${name} ${category}`);

  async function getPexelsImageUrl() {
    return new Promise((resolve, reject) => {
      // Pick a random page and increase per_page for better variety
      const randomPage = Math.floor(Math.random() * 5) + 1;
      const options = {
        hostname: "api.pexels.com",
        path: `/v1/search?query=${query}&per_page=15&page=${randomPage}`,
        headers: {
          Authorization: PEXELS_API_KEY
        }
      };

      https.get(options, (res) => {
        let data = "";
        res.on("data", (chunk) => data += chunk);
        res.on("end", () => {
          try {
            const json = JSON.parse(data);
            if (json.photos && json.photos.length > 0) {
              // Pick a random photo from the results
              const randomIndex = Math.floor(Math.random() * json.photos.length);
              const photo = json.photos[randomIndex];
              resolve(photo.src.large2x || photo.src.medium);
            } else {
              reject(new Error("No photos found on Pexels for this query."));
            }
          } catch (e) {
            reject(new Error("Failed to parse Pexels API response."));
          }
        });
      }).on("error", reject);
    });
  }


  async function fetchWithRedirect(url, depth = 0) {
    if (depth > 5) {
      throw new Error(`Too many redirects for URL: ${url}`);
    }

    return new Promise((resolve, reject) => {
      https.get(url, (res) => {
        const { statusCode } = res;

        // Handle redirects
        if (statusCode >= 300 && statusCode < 400 && res.headers.location) {
          const nextUrl = new URL(res.headers.location, url).href;
          return resolve(fetchWithRedirect(nextUrl, depth + 1));
        }

        if (statusCode !== 200) {
          res.resume();
          return reject(new Error(`Request Failed. Status Code: ${statusCode}`));
        }

        // Validate content type
        const contentType = res.headers["content-type"];
        if (!contentType || !contentType.startsWith("image/")) {
          res.resume();
          return reject(new Error(`Invalid content-type: ${contentType}. Expected an image.`));
        }

        resolve(res);
      }).on("error", reject);
    });
  }

  try {
    console.log(`Searching Pexels for: ${name}...`);
    const imageUrl = await getPexelsImageUrl();

    const responseBody = await fetchWithRedirect(imageUrl);
    const fileStream = fs.createWriteStream(filePath);

    await pipeline(responseBody, fileStream);

    // Check file size to ensure it's not empty
    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      throw new Error("Downloaded image is 0 bytes.");
    }

    return filePath;
  } catch (error) {
    // Cleanup partial file if it exists
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (unlinkError) {
        // Ignore unlink errors
      }
    }
    throw new Error(`Failed to download Pexels image for ${name}: ${error.message}`);
  }
}


module.exports = downloadImage;
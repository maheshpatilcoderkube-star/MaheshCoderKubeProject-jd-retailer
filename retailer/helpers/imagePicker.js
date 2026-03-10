const fs = require("fs");
const path = require("path");

function getRandomImage(category) {

  let folder;

  if (category === "SHIRTS") {
    folder = "Shirts";
  } else if (category === "T-SHIRTS") {
    folder = "Tshirts";
  } else {
    throw new Error(`Unknown category: ${category}`);
  }

  const imagesDir = path.join(
    __dirname,
    "..",
    "assets",
    "images",
    folder
  );

  const files = fs.readdirSync(imagesDir);

  const validImages = files.filter(file =>
    /\.(jpg|jpeg|png|webp)$/i.test(file)
  );

  if (!validImages.length) {
    throw new Error(`No images found in ${folder}`);
  }

  const randomIndex = Math.floor(Math.random() * validImages.length);

  return path.join(imagesDir, validImages[randomIndex]);
}

module.exports = getRandomImage;
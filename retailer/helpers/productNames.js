const shirtNames = [
  "Classic Oxford Button-Down Shirt",
  "Slim Fit Formal Dress Shirt",
  "Premium Linen Casual Shirt",
  "Checked Cotton Casual Shirt",
  "Striped Business Formal Shirt",
  "Mandarin Collar Summer Shirt",
  "Textured Dobby Work Shirt",
  "Vintage Denim Western Shirt",
  "Grandad Collar Poplin Shirt",
  "Printed Rayon Resort Shirt",
  "Heavyweight Flannel Plaid Shirt",
  "Micro-Print Slim Fit Shirt",
  "Classic Chambray Utility Shirt",
  "Herringbone Weave Dress Shirt",
  "Stretch Twill Smart-Casual Shirt",
  "Tapered Fit Seersucker Shirt",
  "Midnight Navy Evening Shirt",
  "Satin Finish Tuxedo Shirt",
  "Indigo Washed Worker Shirt",
  "Lightweight Gauze Travel Shirt"
];

const tshirtNames = [
  "Heavyweight Oversized T-Shirt",
  "Textured Slub Cotton Tee",
  "Vintage Washed Pocket T-Shirt",
  "Modern V-Neck Slim Tee",
  "Striped Nautical Crew Neck",
  "Carbon Black Essential Tee",
  "Athletic Fit Performance Tee",
  "Heathered Charcoal Crew Neck",
  "Vintage Graphic Streetwear Tee",
  "Boxy Oversized Heavy Tee",
  "Double-Stitch Premium T-Shirt",
  "Luxe Modal Blend Tee",
  "Retro Contrast Ribbed T-Shirt",
  "Sun-Faded Pastel Summer Tee",
  "Minimalist Pocket Detail Tee",
  "Acid Wash Streetwear T-Shirt",
  "Classic Raglan Sleeve Tee",
  "Garment-Dyed Comfort T-Shirt",
  "Brushed Organic Cotton Tee",
  "Breathable Mesh Sport Tee"
];

function getRandomProductName(category) {

  let list;

  if (category === "SHIRTS") {
    list = shirtNames;
  } else if (category === "T-SHIRTS") {
    list = tshirtNames;
  } else {
    throw new Error(`Unknown category: ${category}`);
  }

  const index = Math.floor(Math.random() * list.length);
  return list[index];
}

module.exports = getRandomProductName;
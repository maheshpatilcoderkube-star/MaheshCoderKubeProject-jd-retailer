export const categories = {
  "FROCK": {
    products: [
      { name: "Floral Frock", oldPrice: 1200 },
      { name: "Party Frock", oldPrice: 1500 },
      { name: "Kids Cotton Frock", oldPrice: 1000 }
    ]
  },

  "T-SHIRTS": {
    products: [
      { name: "Oversized Tee", oldPrice: 800 },
      { name: "Printed Tee", oldPrice: 900 },
      { name: "Plain Tee", oldPrice: 700 }
    ]
  },

  "SHOES": {
    products: [
      { name: "Running Shoes", oldPrice: 2500 },
      { name: "Casual Sneakers", oldPrice: 2200 },
      { name: "Formal Shoes", oldPrice: 2000 }
    ]
  }
};

export const brands = [
  "NIKE",
  "ADIDAS",
  "PUMA",
  "REEBOK",
  "GUCCI",
  "NEW BALANCE",
  "ON CLOUD"
];

export const statuses = ["published", "draft"];

export const randomItem = (arr) => {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("randomItem got invalid array");
  }
  return arr[Math.floor(Math.random() * arr.length)];
};
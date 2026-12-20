const mongoose = require("mongoose");

const MAIN_CATEGORIES = [
  "Sarees",
  "Suit Dupatta",
  "Kurti",
  "Handicrafts",
  "Kurta Pajama",
  "Sherwani",
  "Lehenga",
  "Fabrics",
];

const sareeSchema = new mongoose.Schema(
  {
    name: String,
    sareeImg: String, // cover image (shop cards use this)
    images: { type: [String], default: [] }, // extra photos for the product page
    price: Number,
    stock: Number,
    fabric: String,
    mainCategory: { type: String, enum: MAIN_CATEGORIES }, // old products have none
    category: String, // sub-category
    description: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

sareeSchema.index({ stock: 1 });
const Saree = mongoose.model("saree", sareeSchema);
module.exports = Saree;
module.exports.MAIN_CATEGORIES = MAIN_CATEGORIES;
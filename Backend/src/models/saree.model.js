const mongoose = require("mongoose");

const sareeSchema = new mongoose.Schema(
  {
    name: String,
    sareeImg: String, // cover image (shop cards use this)
    images: { type: [String], default: [] }, // extra photos for the product page
    price: Number,
    stock: Number,
    fabric: String,
    category: String,
    description: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

sareeSchema.index({ stock: 1 });
const Saree = mongoose.model("saree", sareeSchema);
module.exports = Saree;
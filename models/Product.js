const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String },
        price: { type: Number, required: true },
        stock: { type: Number, required: true, default: 0 },
        category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
        images: [String], // array of image URLs
        brand: String,
        ratings: {
            average: { type: Number, default: 0 },
            count: { type: Number, default: 0 },
        },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // optional
    },
    { timestamps: true }
);

productSchema.index({ name: "text", description: "text" });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ seller: 1 });


const Product = mongoose.model("Product", productSchema);

module.exports = Product;
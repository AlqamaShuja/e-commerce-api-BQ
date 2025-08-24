const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        description: String,
    },
    { timestamps: true }
);

categorySchema.index({ name: 1 }, { unique: true });


const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
const Category = require("../models/Category");

// ---------------- CREATE CATEGORY ----------------
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: "Category name is required" });
        }

        // Check duplicate
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            return res.status(400).json({ success: false, message: "Category already exists" });
        }

        const category = new Category({ name, description });
        await category.save();

        return res.status(201).json({ success: true, data: category });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error creating category", error });
    }
};

// ---------------- GET ALL CATEGORIES ----------------
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 }); // sorted A-Z
        return res.json({ success: true, data: categories });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching categories", error });
    }
};

// ---------------- GET CATEGORY BY ID ----------------
const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        return res.json({ success: true, data: category });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching category", error });
    }
};

// ---------------- UPDATE CATEGORY ----------------
const updateCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        return res.json({ success: true, data: category });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error updating category", error });
    }
};

// ---------------- DELETE CATEGORY ----------------
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }
        return res.json({ success: true, message: "Category deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error deleting category", error });
    }
};

module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
};

const express = require("express");
const {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");
const authMiddleware = require("../middleware/authMiddleware");
const roleChecking = require("../middleware/roleChecking");


const router = express.Router();

// Public
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// Protected (Admin only)
router.post("/", authMiddleware, roleChecking(["admin"]), createCategory);
router.put("/:id", authMiddleware, roleChecking(["admin"]), updateCategory);
router.delete("/:id", authMiddleware, roleChecking(["admin"]), deleteCategory);

module.exports = router;

const express = require("express");
const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");
const roleChecking = require("../middleware/roleChecking");



const router = express.Router();

// Public Routes
router.get("/", getProducts);
router.get("/:id", getProductById);

// Protected Routes (only admin/seller can manage products)
router.post("/", authMiddleware, roleChecking(["admin"]), createProduct);
router.put("/:id", authMiddleware, roleChecking(["admin"]), updateProduct);
router.delete("/:id", authMiddleware, roleChecking(["admin"]), deleteProduct);

module.exports = router;

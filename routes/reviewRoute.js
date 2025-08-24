const express = require("express");
const {
    createReview,
    getReviewsByProduct,
    updateReview,
    deleteReview
} = require("../controllers/reviewController");
const authMiddleware = require("../middleware/authMiddleware");


const router = express.Router();

// Public
router.get("/product/:productId", getReviewsByProduct);

// Protected
router.post("/", authMiddleware, createReview);
router.put("/:id", authMiddleware, updateReview);
router.delete("/:id", authMiddleware, deleteReview);

module.exports = router;

const express = require("express");
const {
    createOrder,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder
} = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");
const roleChecking = require("../middleware/roleChecking");

const router = express.Router();

// Customer
router.post("/", authMiddleware, createOrder);
router.get("/", authMiddleware, getUserOrders);
router.get("/:id", authMiddleware, getOrderById);
router.delete("/:id", authMiddleware, cancelOrder);

// Admin
router.put("/:id", authMiddleware, roleChecking(["admin"]), updateOrderStatus);

module.exports = router;

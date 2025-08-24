const Order = require("../models/Order");
const Product = require("../models/Product");

// ---------------- CREATE ORDER ----------------
const createOrder = async (req, res) => {
    try {
        const { items, shippingAddress } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: "No items in order" });
        }

        // calculate total price
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({ success: false, message: `Not enough stock for ${product.name}` });
            }

            // reduce stock
            product.stock -= item.quantity;
            await product.save();

            orderItems.push({
                product: product._id,
                quantity: item.quantity,
                price: product.price, // snapshot of price
            });

            totalAmount += product.price * item.quantity;
        }

        const order = new Order({
            user: req.user._id,
            items: orderItems,
            totalAmount,
            shippingAddress,
            paymentStatus: "pending",
            orderStatus: "processing",
        });

        await order.save();

        return res.status(201).json({ success: true, data: order });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error creating order", error });
    }
};

// ---------------- GET USER ORDERS ----------------
const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate("items.product", "name price images")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: orders });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching orders", error });
    }
};

// ---------------- GET SINGLE ORDER ----------------
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("user", "name email")
            .populate("items.product", "name price images");

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // only owner or admin can view
        if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        return res.json({ success: true, data: order });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching order", error });
    }
};

// ---------------- UPDATE ORDER STATUS (Admin) ----------------
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus, paymentStatus } = req.body;

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        if (orderStatus) order.orderStatus = orderStatus;
        if (paymentStatus) order.paymentStatus = paymentStatus;

        await order.save();

        return res.json({ success: true, data: order });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error updating order", error });
    }
};

// ---------------- CANCEL ORDER ----------------
const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        // only owner can cancel if processing
        if (req.user.role !== "admin" && order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Not authorized to cancel this order" });
        }

        if (order.orderStatus !== "processing" && req.user.role !== "admin") {
            return res.status(400).json({ success: false, message: "Order cannot be cancelled now" });
        }

        order.orderStatus = "cancelled";
        await order.save();

        return res.json({ success: true, message: "Order cancelled successfully", data: order });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error cancelling order", error });
    }
};

module.exports = {
    createOrder,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder,
};

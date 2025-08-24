const Review = require("../models/Review");
const Product = require("../models/Product");

// ---------------- CREATE REVIEW ----------------
const createReview = async (req, res) => {
    try {
        const { product, rating, comment } = req.body;

        if (!product || !rating) {
            return res.status(400).json({ success: false, message: "Product and rating are required" });
        }

        // check product exists
        const productExists = await Product.findById(product);
        if (!productExists) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // check if user already reviewed this product
        const existingReview = await Review.findOne({ user: req.user._id, product });
        if (existingReview) {
            return res.status(400).json({ success: false, message: "You already reviewed this product" });
        }

        const review = new Review({
            user: req.user._id,
            product,
            rating,
            comment,
        });

        await review.save();

        // update product rating
        const reviews = await Review.find({ product });
        const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

        productExists.ratings.average = avgRating;
        productExists.ratings.count = reviews.length;
        await productExists.save();

        return res.status(201).json({ success: true, data: review });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error creating review", error });
    }
};

// ---------------- GET REVIEWS BY PRODUCT ----------------
const getReviewsByProduct = async (req, res) => {
    try {
        const reviews = await Review.find({ product: req.params.productId })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: reviews });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching reviews", error });
    }
};

// ---------------- UPDATE REVIEW ----------------
const updateReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        // only owner or admin
        if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Not authorized" });
        }

        review.rating = req.body.rating || review.rating;
        review.comment = req.body.comment || review.comment;
        await review.save();

        // update product rating
        const product = await Product.findById(review.product);
        const reviews = await Review.find({ product: review.product });
        const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

        product.ratings.average = avgRating;
        product.ratings.count = reviews.length;
        await product.save();

        return res.json({ success: true, data: review });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error updating review", error });
    }
};

// ---------------- DELETE REVIEW ----------------
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        // only owner or admin
        if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Not authorized" });
        }

        await review.remove();

        // update product rating
        const product = await Product.findById(review.product);
        const reviews = await Review.find({ product: review.product });
        if (reviews.length > 0) {
            const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
            product.ratings.average = avgRating;
            product.ratings.count = reviews.length;
        } else {
            product.ratings.average = 0;
            product.ratings.count = 0;
        }
        await product.save();

        return res.json({ success: true, message: "Review deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error deleting review", error });
    }
};

module.exports = {
    createReview,
    getReviewsByProduct,
    updateReview,
    deleteReview,
};

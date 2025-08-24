const Product = require("../models/Product");
const Review = require("../models/Review");

// ---------------- CREATE PRODUCT ----------------
const createProduct = async (req, res) => {
    try {
        const { name, description, price, stock, category, images, brand } = req.body;

        if (!name || !price || !stock) {
            return res.status(400).json({ success: false, message: "Name, price, and stock are required" });
        }

        const product = new Product({
            name,
            description,
            price,
            stock,
            category,
            images,
            brand,
            seller: req.user._id, // from auth middleware
        });

        await product.save();

        return res.status(201).json({ success: true, data: product });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error creating product", error });
    }
};

// ---------------- GET ALL PRODUCTS ----------------
const getProducts = async (req, res) => {
    try {
        const { keyword, category, minPrice, maxPrice, sort, page = 1, limit = 10 } = req.query;

        const filter = {};

        // keyword search (name + description)
        if (keyword) {
            filter.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        // filter by category
        if (category) {
            filter.category = category;
        }

        // price range
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        // pagination
        const skip = (Number(page) - 1) * Number(limit);

        // query builder
        let query = Product.find(filter)
            .populate("category", "name")
            .populate("seller", "name email")
            .skip(skip)
            .limit(Number(limit));

        // sorting
        if (sort) {
            query = query.sort(sort); // e.g. ?sort=price or ?sort=-price
        } else {
            query = query.sort("-createdAt"); // default newest first
        }

        const products = await query;
        const total = await Product.countDocuments(filter);

        return res.json({
            success: true,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            data: products,
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching products", error });
    }
};

// ---------------- GET PRODUCT BY ID ----------------
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate("category", "name")
            .populate("seller", "name email");

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // get reviews for this product
        const reviews = await Review.find({ product: product._id })
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            data: {
                ...product.toObject(),
                reviews,  // attach reviews
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error fetching product", error });
    }
};

// ---------------- UPDATE PRODUCT ----------------
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        return res.json({ success: true, data: product });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error updating product", error });
    }
};

// ---------------- DELETE PRODUCT ----------------
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        return res.json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error deleting product", error });
    }
};

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
};

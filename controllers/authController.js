const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// ------------------- SIGN UP -------------------
const signUpController = async (req, res) => {
    try {
        const { name, email, password, phone, address, role } = req.body;

        // 1. Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, Email & Password are required." });
        }

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists." });
        }

        // 3. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Create new user
        const user = new User({
            name,
            email,
            password: hashedPassword,
            phone,
            address,
            role: role || "customer", // default customer
        });

        await user.save();

        // 5. Generate token
        const token = jwt.sign(
            { _id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // 6. Send response without password
        const userObj = user.toObject();
        delete userObj.password;

        return res.status(201).json({ success: true, data: { ...userObj, token } });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal Server Error", error });
    }
};

// ------------------- SIGN IN -------------------
const signInController = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Please provide Email & Password." });
        }

        // 2. Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        // 3. Compare password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ success: false, message: "Invalid credentials." });
        }

        // 4. Generate token
        const token = jwt.sign(
            { _id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // 5. Return user without password
        const userObj = user.toObject();
        delete userObj.password;

        return res.json({ success: true, data: { ...userObj, token } });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Internal Server Error", error });
    }
};

module.exports = {
    signUpController,
    signInController,
};

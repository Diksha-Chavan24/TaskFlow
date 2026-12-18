const jwt = require("jsonwebtoken");
const User = require("../models/User");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createAuthError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const signToken = (userId) => {
    if (!process.env.JWT_SECRET) {
        throw createAuthError("Server authentication configuration is missing", 500);
    }

    return jwt.sign(
        { userId: String(userId) },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};

// @desc    Register a new user
// @route   POST /api/auth/register
const registerUser = async (req, res, next) => {
    try {
        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw createAuthError("Request body must be an object");
        }

        const name = typeof body.name === "string" ? body.name.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";
        const confirmPassword =
            typeof body.confirmPassword === "string" ? body.confirmPassword : "";

        if (!name || name.length < 2) {
            throw createAuthError("Full name must be at least 2 characters");
        }
        if (name.length > 80) {
            throw createAuthError("Full name must be 80 characters or fewer");
        }
        if (!email || !EMAIL_REGEX.test(email)) {
            throw createAuthError("Please enter a valid email address");
        }
        if (!password || password.length < 6) {
            throw createAuthError("Password must be at least 6 characters");
        }
        if (password.length > 128) {
            throw createAuthError("Password must be 128 characters or fewer");
        }
        if (confirmPassword !== password) {
            throw createAuthError("Passwords do not match");
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        const user = await User.create({
            name,
            email,
            password
        });

        const token = signToken(user._id);

        res.status(201).json({
            success: true,
            message: "Account created successfully",
            token,
            user: user.toSafeObject()
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }
        next(error);
    }
};

// @desc    Log in an existing user
// @route   POST /api/auth/login
const loginUser = async (req, res, next) => {
    try {
        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw createAuthError("Request body must be an object");
        }

        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";

        if (!email || !EMAIL_REGEX.test(email)) {
            throw createAuthError("Please enter a valid email address");
        }
        if (!password) {
            throw createAuthError("Password is required");
        }

        // Explicitly select password since it is hidden by default on the schema
        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = signToken(user._id);

        res.status(200).json({
            success: true,
            message: "Logged in successfully",
            token,
            user: user.toSafeObject()
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get currently authenticated user profile
// @route   GET /api/auth/me
const getCurrentUser = async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user.toSafeObject()
    });
};

// @desc    Log out current user (stateless JWT confirmation)
// @route   POST /api/auth/logout
const logoutUser = async (req, res) => {
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser
};

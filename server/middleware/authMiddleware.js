const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) {
            const error = new Error("Server authentication configuration is missing");
            error.statusCode = 500;
            return next(error);
        }

        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in."
            });
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please log in."
            });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            const message =
                err.name === "TokenExpiredError"
                    ? "Your session has expired. Please log in again."
                    : "Invalid authentication token. Please log in again.";
            return res.status(401).json({
                success: false,
                message
            });
        }

        if (!decoded?.userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token. Please log in again."
            });
        }

        const user = await User.findById(decoded.userId).select("-password");
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account no longer exists. Please log in again."
            });
        }

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = authMiddleware;

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

dotenv.config();

// Fail fast if JWT_SECRET is missing — never fall back to a hardcoded secret
if (!process.env.JWT_SECRET) {
    console.error("FATAL: JWT_SECRET environment variable is not set in server/.env");
    process.exit(1);
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// MongoDB connection
connectDB();

// Health check route
app.get("/", (req, res) => {
    res.send("TaskFlow API is running!");
});

app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

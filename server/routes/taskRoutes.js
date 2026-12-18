const express = require("express");
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controllers/taskController");
const authMiddleware = require("../middleware/authMiddleware");

// Every task endpoint requires a valid JWT token
router.use(authMiddleware);

// Create a task
router.post("/", createTask);

// Get all tasks for the logged-in user
router.get("/", getTasks);

// Get a single task owned by the logged-in user
router.get("/:id", getTaskById);

// Update a task owned by the logged-in user
router.put("/:id", updateTask);

// Delete a task owned by the logged-in user
router.delete("/:id", deleteTask);

module.exports = router;

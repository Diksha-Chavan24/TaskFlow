
const Task = require("../models/Task");

const createRequestError = (message) => {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
};

const validateTaskId = (id) => {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        throw createRequestError("Invalid task ID");
    }
};

const validateTaskPayload = (body, isCreate = false) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw createRequestError("Request body must be an object");
    }

    if (
        (isCreate || Object.prototype.hasOwnProperty.call(body, "title")) &&
        (typeof body.title !== "string" || body.title.trim().length === 0)
    ) {
        throw createRequestError("Task title is required");
    }

    if (
        Object.prototype.hasOwnProperty.call(body, "title") &&
        typeof body.title === "string" &&
        body.title.trim().length > 150
    ) {
        throw createRequestError("Task title must be 150 characters or fewer");
    }

    if (
        Object.prototype.hasOwnProperty.call(body, "description") &&
        body.description !== null &&
        typeof body.description !== "string"
    ) {
        throw createRequestError("Task description must be text");
    }

    if (
        Object.prototype.hasOwnProperty.call(body, "description") &&
        typeof body.description === "string" &&
        body.description.length > 2000
    ) {
        throw createRequestError("Task description must be 2000 characters or fewer");
    }

    const validStatuses = ["Pending", "In Progress", "Completed"];
    if (
        Object.prototype.hasOwnProperty.call(body, "status") &&
        !validStatuses.includes(body.status)
    ) {
        throw createRequestError("Invalid task status");
    }

    const validPriorities = ["Low", "Medium", "High"];
    if (
        Object.prototype.hasOwnProperty.call(body, "priority") &&
        !validPriorities.includes(body.priority)
    ) {
        throw createRequestError("Invalid task priority");
    }

    if (
        Object.prototype.hasOwnProperty.call(body, "dueDate") &&
        body.dueDate !== null &&
        body.dueDate !== "" &&
        body.dueDate !== undefined &&
        Number.isNaN(Date.parse(body.dueDate))
    ) {
        throw createRequestError("Invalid due date");
    }
};

const normalizeDueDate = (value) => {
    if (value === "" || value === null) {
        return null;
    }
    return value;
};

const buildTaskPayload = (body) => {
    const payload = {};

    if (Object.prototype.hasOwnProperty.call(body, "title")) {
        payload.title = body.title.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "description")) {
        payload.description = body.description === null ? "" : body.description.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "status")) {
        payload.status = body.status;
    }
    if (Object.prototype.hasOwnProperty.call(body, "priority")) {
        payload.priority = body.priority;
    }
    if (Object.prototype.hasOwnProperty.call(body, "dueDate")) {
        payload.dueDate = normalizeDueDate(body.dueDate);
    }

    return payload;
};

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res, next) => {
    try {
        validateTaskPayload(req.body, true);
        const taskData = buildTaskPayload(req.body);

        if (taskData.dueDate === null) {
            delete taskData.dueDate;
        }

        // Always assign task ownership from the verified JWT user, never from req.body
        taskData.user = req.user._id;

        const task = await Task.create(taskData);

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all tasks for the authenticated user
// @route   GET /api/tasks
const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get a single task owned by the authenticated user
// @route   GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
    try {
        validateTaskId(req.params.id);
        const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            task
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
    try {
        validateTaskId(req.params.id);
        validateTaskPayload(req.body);

        const taskData = buildTaskPayload(req.body);
        const updateQuery = {};

        if (taskData.dueDate === null) {
            delete taskData.dueDate;
            updateQuery.$unset = { dueDate: 1 };
        }
        if (Object.keys(taskData).length > 0) {
            updateQuery.$set = taskData;
        }

        if (Object.keys(updateQuery).length === 0) {
            throw createRequestError("No valid fields provided for update");
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            updateQuery,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a task owned by the authenticated user
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
    try {
        validateTaskId(req.params.id);
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};

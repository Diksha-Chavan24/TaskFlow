const errorMiddleware = (error, req, res, next) => {
    let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    let message = statusCode < 500 ? error.message : "Internal server error";

    if (error.name === "ValidationError" || error.name === "CastError") {
        statusCode = 400;
        message = error.name === "ValidationError" ? "Validation failed" : "Invalid input";
    } else if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        statusCode = 400;
        message = "Malformed JSON request body";
    } else if (error.code === 11000) {
        statusCode = 400;
        message = "A resource with that value already exists";
    } else if (statusCode < 400 || statusCode > 599) {
        statusCode = 500;
        message = "Internal server error";
    }

    if (statusCode >= 500) {
        console.error(error);
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;
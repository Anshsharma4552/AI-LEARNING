const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    let message = err.message || "Internal Server Error";

    if (err.name === "CastError") {
        statusCode = 404;
        message = "Resource not found";
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        statusCode = 400;
        message = `${field} already exists`;
    }

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(val => val.message)
            .join(", ");
    }

    if (err.code === "LIMIT_FILE_SIZE") {
        statusCode = 400;
        message = process.env.VERCEL
            ? "File size exceeds the maximum limit of 4MB on the deployed server"
            : "File size exceeds the maximum limit of 10MB";
    }

    if (err.status === 413 || err.statusCode === 413 || err.type === "entity.too.large") {
        statusCode = 413;
        message = "Request or file is too large for the server limit (max ~4.5MB on Vercel).";
    }

    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token";
    }

    if (message === "Only PDF files are allowed") {
        statusCode = 400;
    }

    // Include both `message` and `error` because different frontend components read each
    res.status(statusCode).json({
        success: false,
        message,
        error: message
    });
};

export default errorHandler;

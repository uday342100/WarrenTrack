const { sendError } = require("../utils/responseUtils");

/**
 * Global Express Error Handler Middleware
 */
function errorMiddleware(err, req, res, next) {
  console.error("Unhandled Error:", err);

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return sendError(res, "Validation Error", 422, messages);
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === "CastError") {
    return sendError(res, `Invalid resource ID format: ${err.value}`, 400);
  }

  // Multer file upload errors
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return sendError(res, "Uploaded file exceeds the maximum allowed size of 5 MB.", 400);
    }
    return sendError(res, err.message || "File upload error", 400);
  }

  // General error
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  return sendError(res, message, statusCode);
}

module.exports = errorMiddleware;

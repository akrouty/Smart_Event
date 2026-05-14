import env from "../config/env.js";

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors;

  if (env.NODE_ENV === "development") {
    console.error("Error middleware caught:");
    console.error(err);
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field ? `${field} already exists` : "Duplicate field value";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
    message = errors.map((error) => error.message).join(", ");
  }

  if (err.name === "MulterError") {
    statusCode = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Image size cannot exceed 5MB" : err.message;
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    data: null,
    errors: errors || undefined,
    stack: env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

export default errorMiddleware;

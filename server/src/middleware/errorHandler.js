const env = require("../config/env");

function notFoundHandler(req, res, next) {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error("[Server Error]", err);
  }

  const response = {
    error: statusCode >= 500 ? "Internal Server Error" : "Request Error",
    message:
      statusCode >= 500 && env.nodeEnv === "production"
        ? "An unexpected error occurred"
        : err.message || "Something went wrong",
  };

  if (env.nodeEnv === "development" && err.stack && statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = { notFoundHandler, errorHandler };

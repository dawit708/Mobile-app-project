
const errorMiddleware = (err, req, res, next) => {
  // If response headers have already been sent,
  // delegate the error to Express.
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = Number(err.statusCode || err.status) || 500;

  const isProduction = process.env.NODE_ENV === "production";

  // Log error details on the server.
  if (statusCode >= 500) {
    console.error("Internal Server Error:", {
      message: err.message,
      method: req.method,
      path: req.originalUrl,
      timestamp: new Date().toISOString(),
    });
  } else {
    console.warn("Request Error:", {
      message: err.message,
      method: req.method,
      path: req.originalUrl,
      statusCode,
    });
  }

  // Never expose internal error details in production.
  const message =
    isProduction && statusCode >= 500
      ? "An unexpected server error occurred. Please try again later."
      : err.message || "Something went wrong.";

  res.status(statusCode).json({
    success: false,
    message,
    ...(isProduction
      ? {}
      : {
          error: err.name || "Error",
          path: req.originalUrl,
          timestamp: new Date().toISOString(),
        }),
  });
};

module.exports = errorMiddleware;

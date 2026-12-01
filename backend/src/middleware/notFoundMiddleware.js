
const notFoundMiddleware = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "The requested resource or API endpoint was not found.",
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
};

module.exports = notFoundMiddleware;

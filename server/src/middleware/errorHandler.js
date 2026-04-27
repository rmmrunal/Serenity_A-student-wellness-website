function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-unused-vars
  const status = err.statusCode || err.status || 500;
  const message = err.message || "Internal server error";

  // Basic shape expected by frontend.
  res.status(status).json({
    message,
    // In production, avoid leaking stack traces.
    ...(process.env.NODE_ENV === "production" ? {} : { stack: err.stack }),
  });
}

module.exports = { errorHandler };


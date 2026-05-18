const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  void next;

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  logger.error(message, {
    method: req.method,
    path: req.originalUrl,
    statusCode,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || null,
  });
}

module.exports = errorHandler;

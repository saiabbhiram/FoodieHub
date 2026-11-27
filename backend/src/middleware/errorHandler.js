const logger = require('../config/logger');
const env = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error('Unhandled error', {
      message: err.message,
      stack: err.stack,
      path: req.originalUrl,
      method: req.method
    });
  } else {
    logger.warn('Request error', {
      statusCode,
      message: err.message,
      path: req.originalUrl,
      method: req.method
    });
  }

  const payload = {
    success: false,
    message: isServerError && env.nodeEnv === 'production'
      ? 'An unexpected internal error occurred'
      : err.message || 'Internal server error'
  };

  if (err.details) {
    payload.errors = err.details;
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler
};

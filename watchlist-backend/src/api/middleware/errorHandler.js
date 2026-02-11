/**
 * Error Handling Middleware
 * Centralized error handler for all application errors
 */

const { AppError } = require('../../utils/errors');
const { HTTP_STATUS } = require('../../../common/constants');
const logger = require('../../config/logger');
const config = require('../../config');

/**
 * Global error handler
 */
const errorHandler = (err, req, res, next) => {
  let error = err;
  
  // Log error
  if (err.isOperational) {
    logger.warn({ err, url: req.url, method: req.method }, 'Operational error occurred');
  } else {
    logger.error({ err, url: req.url, method: req.method }, 'Unexpected error occurred');
  }
  
  // Convert non-AppError errors
  if (!(error instanceof AppError)) {
    // Handle specific error types
    if (error.name === 'ValidationError') {
      error = new AppError(error.message, HTTP_STATUS.BAD_REQUEST);
    } else if (error.code === '23505') { // PostgreSQL unique violation
      error = new AppError('Resource already exists', HTTP_STATUS.CONFLICT);
    } else if (error.code === '23503') { // PostgreSQL foreign key violation
      error = new AppError('Referenced resource not found', HTTP_STATUS.BAD_REQUEST);
    } else if (error.code === 'ECONNREFUSED') {
      error = new AppError('Service temporarily unavailable', HTTP_STATUS.SERVICE_UNAVAILABLE);
    } else {
      error = new AppError('An internal error occurred', HTTP_STATUS.INTERNAL_SERVER_ERROR, false);
    }
  }
  
  // Prepare error response
  const response = {
    success: false,
    error: error.message,
    statusCode: error.statusCode
  };
  
  // Include stack trace in development
  if (config.env === 'development' && !error.isOperational) {
    response.stack = error.stack;
  }
  
  res.status(error.statusCode).json(response);
};

/**
 * 404 Not Found handler
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, HTTP_STATUS.NOT_FOUND);
  next(error);
};

module.exports = {
  errorHandler,
  notFound
};

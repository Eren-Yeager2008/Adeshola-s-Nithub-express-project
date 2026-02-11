/**
 * Validation Middleware
 * Validates request data using Joi schemas
 */

const { ValidationError } = require('../../utils/errors');
const { ERROR_MESSAGES } = require('../../../common/constants');
const logger = require('../../config/logger');

/**
 * Create validation middleware for a Joi schema
 * @param {Object} schema - Joi validation schema
 * @param {string} property - Request property to validate (body, query, params)
 * @returns {Function} Express middleware
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false, // Collect all errors
      stripUnknown: true // Remove unknown fields
    });
    
    if (error) {
      const errorMessage = error.details
        .map(detail => detail.message)
        .join(', ');
      
      logger.warn({ errors: error.details }, 'Validation failed');
      return next(new ValidationError(errorMessage));
    }
    
    // Replace request property with validated value
    req[property] = value;
    next();
  };
};

module.exports = { validate };

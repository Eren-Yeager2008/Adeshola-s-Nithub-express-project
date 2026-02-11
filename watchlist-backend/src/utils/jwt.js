/**
 * JWT utility functions
 * Handles token generation and verification
 */

const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../config/logger');

/**
 * Generate JWT token
 * @param {Object} payload - Token payload
 * @param {string} [expiresIn] - Token expiration
 * @returns {string} JWT token
 */
const generateToken = (payload, expiresIn = config.jwt.expiresIn) => {
  try {
    return jwt.sign(payload, config.jwt.secret, { expiresIn });
  } catch (error) {
    logger.error({ err: error }, 'Token generation failed');
    throw error;
  }
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {Object} Decoded payload
 * @throws {Error} If token is invalid or expired
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logger.warn('Token expired');
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      logger.warn('Invalid token');
      throw new Error('Invalid token');
    }
    logger.error({ err: error }, 'Token verification failed');
    throw error;
  }
};

/**
 * Generate authentication token for user
 * @param {Object} user - User object
 * @returns {string} JWT token
 */
const generateAuthToken = (user) => {
  const payload = {
    userId: user.id,
    email: user.email
  };
  return generateToken(payload);
};

/**
 * Decode token without verification (for debugging)
 * @param {string} token - JWT token
 * @returns {Object|null} Decoded payload
 */
const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    logger.error({ err: error }, 'Token decoding failed');
    return null;
  }
};

module.exports = {
  generateToken,
  verifyToken,
  generateAuthToken,
  decodeToken
};

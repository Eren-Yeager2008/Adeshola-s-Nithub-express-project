/**
 * Authentication Middleware
 * Validates JWT tokens and attaches user to request
 */

const { verifyToken } = require('../../utils/jwt');
const { AuthenticationError } = require('../../utils/errors');
const { ERROR_MESSAGES } = require('../../../common/constants');
const logger = require('../../config/logger');

/**
 * Authenticate user via JWT token
 * Expects token in Authorization header: "Bearer <token>"
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError(ERROR_MESSAGES.UNAUTHORIZED);
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify token
    const decoded = verifyToken(token);
    
    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email
    };
    
    logger.debug({ userId: decoded.userId }, 'User authenticated');
    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      next(error);
    } else {
      next(new AuthenticationError(ERROR_MESSAGES.INVALID_TOKEN));
    }
  }
};

/**
 * Optional authentication - doesn't fail if no token
 * Used for routes that work differently for authenticated vs unauthenticated users
 */
const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      
      req.user = {
        userId: decoded.userId,
        email: decoded.email
      };
    }
    
    next();
  } catch (error) {
    // Silently fail - just proceed without user
    next();
  }
};

module.exports = {
  authenticate,
  optionalAuthenticate
};

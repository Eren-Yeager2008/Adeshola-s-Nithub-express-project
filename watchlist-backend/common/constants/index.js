/**
 * Application-wide constants
 * Shared across all layers
 */

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

const ERROR_MESSAGES = {
  // Auth
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_ALREADY_EXISTS: 'Email already registered',
  EMAIL_NOT_VERIFIED: 'Please verify your email before logging in',
  INVALID_TOKEN: 'Invalid or expired token',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'You do not have permission to perform this action',
  
  // User
  USER_NOT_FOUND: 'User not found',
  
  // Watchlist
  ITEM_NOT_FOUND: 'Watchlist item not found',
  ITEM_ALREADY_EXISTS: 'This item is already in your watchlist',
  INVALID_IMDB_ID: 'Invalid IMDb ID',
  
  // General
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'An internal error occurred',
  RESOURCE_NOT_FOUND: 'Resource not found',
  RATE_LIMIT_EXCEEDED: 'Too many requests, please try again later'
};

const SUCCESS_MESSAGES = {
  // Auth
  REGISTRATION_SUCCESS: 'Registration successful. Please check your email to verify your account.',
  LOGIN_SUCCESS: 'Login successful',
  EMAIL_VERIFIED: 'Email verified successfully',
  PASSWORD_RESET_EMAIL_SENT: 'Password reset email sent',
  PASSWORD_RESET_SUCCESS: 'Password reset successful',
  
  // Watchlist
  ITEM_ADDED: 'Item added to watchlist',
  ITEM_UPDATED: 'Item updated successfully',
  ITEM_REMOVED: 'Item removed from watchlist',
  ITEM_MOVED: 'Item moved to watched list'
};

const RATING_RANGE = {
  MIN: 1,
  MAX: 10
};

const TOKEN_EXPIRY = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_RESET: 60 * 60 * 1000 // 1 hour
};

const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};

const SORT_OPTIONS = {
  TITLE_ASC: 'title_asc',
  TITLE_DESC: 'title_desc',
  RATING_ASC: 'rating_asc',
  RATING_DESC: 'rating_desc',
  DATE_ASC: 'date_asc',
  DATE_DESC: 'date_desc'
};

module.exports = {
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  RATING_RANGE,
  TOKEN_EXPIRY,
  PAGINATION,
  SORT_OPTIONS
};

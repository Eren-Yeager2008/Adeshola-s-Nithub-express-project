/**
 * Joi validation schemas
 * Validates incoming request data
 */

const Joi = require('joi');
const { RATING_RANGE } = require('../constants');

// Auth validators
const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  password: Joi.string()
    .min(8)
    .required()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      'any.required': 'Password is required'
    }),
  name: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required'
    })
});

const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required'
    })
});

const verifyEmailSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'any.required': 'Verification token is required'
    })
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    })
});

const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'any.required': 'Reset token is required'
    }),
  password: Joi.string()
    .min(8)
    .required()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      'any.required': 'Password is required'
    })
});

// Watchlist validators
const addToWantToWatchSchema = Joi.object({
  imdbId: Joi.string()
    .required()
    .pattern(/^tt\d{7,8}$/)
    .messages({
      'string.pattern.base': 'Invalid IMDb ID format',
      'any.required': 'IMDb ID is required'
    }),
  title: Joi.string()
    .required()
    .messages({
      'any.required': 'Title is required'
    }),
  year: Joi.string()
    .optional()
    .allow(''),
  poster: Joi.string()
    .uri()
    .optional()
    .allow(''),
  genre: Joi.string()
    .optional()
    .allow(''),
  notes: Joi.string()
    .optional()
    .allow('')
    .allow(null)
});

const addToWatchedSchema = Joi.object({
  imdbId: Joi.string()
    .required()
    .pattern(/^tt\d{7,8}$/)
    .messages({
      'string.pattern.base': 'Invalid IMDb ID format',
      'any.required': 'IMDb ID is required'
    }),
  title: Joi.string()
    .required()
    .messages({
      'any.required': 'Title is required'
    }),
  year: Joi.string()
    .optional()
    .allow(''),
  poster: Joi.string()
    .uri()
    .optional()
    .allow(''),
  genre: Joi.string()
    .optional()
    .allow(''),
  rating: Joi.number()
    .integer()
    .min(RATING_RANGE.MIN)
    .max(RATING_RANGE.MAX)
    .optional()
    .allow(null)
    .messages({
      'number.min': `Rating must be at least ${RATING_RANGE.MIN}`,
      'number.max': `Rating cannot exceed ${RATING_RANGE.MAX}`
    }),
  notes: Joi.string()
    .optional()
    .allow('')
    .allow(null),
  watchedAt: Joi.date()
    .optional()
});

const updateWatchedSchema = Joi.object({
  rating: Joi.number()
    .integer()
    .min(RATING_RANGE.MIN)
    .max(RATING_RANGE.MAX)
    .optional()
    .allow(null)
    .messages({
      'number.min': `Rating must be at least ${RATING_RANGE.MIN}`,
      'number.max': `Rating cannot exceed ${RATING_RANGE.MAX}`
    }),
  notes: Joi.string()
    .optional()
    .allow('')
    .allow(null)
});

const searchQuerySchema = Joi.object({
  q: Joi.string()
    .min(1)
    .required()
    .messages({
      'string.min': 'Search query cannot be empty',
      'any.required': 'Search query is required'
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1),
  type: Joi.string()
    .valid('movie', 'series', 'episode')
    .optional()
});

const watchlistQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .default(20),
  sortBy: Joi.string()
    .valid('title_asc', 'title_desc', 'rating_asc', 'rating_desc', 'date_asc', 'date_desc')
    .optional()
    .default('date_desc'),
  genre: Joi.string()
    .optional(),
  minRating: Joi.number()
    .integer()
    .min(RATING_RANGE.MIN)
    .max(RATING_RANGE.MAX)
    .optional()
});

module.exports = {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  addToWantToWatchSchema,
  addToWatchedSchema,
  updateWatchedSchema,
  searchQuerySchema,
  watchlistQuerySchema
};

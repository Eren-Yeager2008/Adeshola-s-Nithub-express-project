/**
 * Authentication Controller
 * Route handlers for authentication endpoints
 */

const authService = require('../../services/authService');
const asyncHandler = require('../../utils/asyncHandler');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../../../common/constants');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  
  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    data: result.user,
    message: result.message
  });
});

/**
 * Login user
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: {
      user: result.user,
      token: result.token
    },
    message: SUCCESS_MESSAGES.LOGIN_SUCCESS
  });
});

/**
 * Verify email
 * POST /api/auth/verify-email
 */
const verifyEmail = asyncHandler(async (req, res) => {
  const result = await authService.verifyEmail(req.body.token);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

/**
 * Request password reset
 * POST /api/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

/**
 * Reset password
 * POST /api/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body.token, req.body.password);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

/**
 * Get current user
 * GET /api/auth/me
 */
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.userId);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: user
  });
});

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getCurrentUser
};

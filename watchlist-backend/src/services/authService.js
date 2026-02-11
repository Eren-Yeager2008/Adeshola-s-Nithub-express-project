/**
 * Authentication Service
 * Business logic for user authentication and authorization
 */

const bcrypt = require('bcrypt');
const crypto = require('crypto');
const userDal = require('../dal/userDal');
const { generateAuthToken } = require('../utils/jwt');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/email');
const { 
  AuthenticationError, 
  ValidationError, 
  ConflictError, 
  NotFoundError 
} = require('../utils/errors');
const { ERROR_MESSAGES, TOKEN_EXPIRY } = require('../../common/constants');
const logger = require('../config/logger');

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} Created user and message
 */
const register = async ({ email, password, name }) => {
  // Check if user already exists
  const existingUser = await userDal.findByEmail(email);
  if (existingUser) {
    throw new ConflictError(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
  }
  
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);
  
  // Generate verification token
  const verificationToken = crypto.randomBytes(32).toString('hex');

  /*log verification token to console
  userDal.verificationToken =verificationToken;
  await userDal.save();
  if(process.env.NODE_ENV==="development"){
    console.log("Email Verification Token:",verificationToken);
  }*/
  
  // Create user
  const user = await userDal.createUser({
    email,
    password: hashedPassword,
    name,
    verificationToken
  });
  
  // Send verification email (don't await - send async)
  sendVerificationEmail(email, name, verificationToken)
    .catch(error => logger.error({ err: error }, 'Failed to send verification email'));
  
  logger.info({ userId: user.id, email }, 'User registered successfully');
  
  return {
    user: sanitizeUser(user),
    message: 'Registration successful. Please check your email to verify your account.'
  };
};

/**
 * Login user
 * @param {Object} credentials - Login credentials
 * @returns {Promise<Object>} User and JWT token
 */
const login = async ({ email, password }) => {
  // Find user
  const user = await userDal.findByEmail(email);
  if (!user) {
    throw new AuthenticationError(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }
  
  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AuthenticationError(ERROR_MESSAGES.INVALID_CREDENTIALS);
  }
  
  // Check if email is verified
  if (!user.is_verified) {
    throw new AuthenticationError(ERROR_MESSAGES.EMAIL_NOT_VERIFIED);
  }
  
  // Generate token
  const token = generateAuthToken(user);
  
  logger.info({ userId: user.id, email }, 'User logged in successfully');
  
  return {
    user: sanitizeUser(user),
    token
  };
};

/**
 * Verify user email
 * @param {string} token - Verification token
 * @returns {Promise<Object>} Success message
 */
const verifyEmail = async (token) => {
  // Find user by token
  const user = await userDal.findByVerificationToken(token);
  if (!user) {
    throw new ValidationError(ERROR_MESSAGES.INVALID_TOKEN);
  }
  
  // Verify email
  await userDal.verifyEmail(user.id);
  
  logger.info({ userId: user.id, email: user.email }, 'Email verified successfully');
  
  return {
    message: 'Email verified successfully. You can now log in.'
  };
};

/**
 * Request password reset
 * @param {string} email - User email
 * @returns {Promise<Object>} Success message
 */
const forgotPassword = async (email) => {
  // Find user
  const user = await userDal.findByEmail(email);
  if (!user) {
    // Don't reveal if email exists
    return {
      message: 'If an account with that email exists, a password reset link has been sent.'
    };
  }
  
  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY.PASSWORD_RESET);
  
  // Save token
  await userDal.setPasswordResetToken(user.id, resetToken, expiresAt);
  
  // Send reset email (don't await - send async)
  sendPasswordResetEmail(user.email, user.name, resetToken)
    .catch(error => logger.error({ err: error }, 'Failed to send password reset email'));
  
  logger.info({ userId: user.id, email }, 'Password reset requested');
  
  return {
    message: 'If an account with that email exists, a password reset link has been sent.'
  };
};

/**
 * Reset password
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Success message
 */
const resetPassword = async (token, newPassword) => {
  // Find user by reset token
  const user = await userDal.findByResetToken(token);
  if (!user) {
    throw new ValidationError(ERROR_MESSAGES.INVALID_TOKEN);
  }
  
  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  
  // Update password
  await userDal.updatePassword(user.id, hashedPassword);
  
  logger.info({ userId: user.id, email: user.email }, 'Password reset successfully');
  
  return {
    message: 'Password reset successful. You can now log in with your new password.'
  };
};

/**
 * Get current user profile
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User profile
 */
const getCurrentUser = async (userId) => {
  const user = await userDal.findById(userId);
  if (!user) {
    throw new NotFoundError(ERROR_MESSAGES.USER_NOT_FOUND);
  }
  
  return sanitizeUser(user);
};

/**
 * Remove sensitive data from user object
 * @param {Object} user - User object
 * @returns {Object} Sanitized user
 */
const sanitizeUser = (user) => {
  const { password, verification_token, reset_password_token, reset_password_expires, ...safeUser } = user;
  return safeUser;
};

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getCurrentUser
};

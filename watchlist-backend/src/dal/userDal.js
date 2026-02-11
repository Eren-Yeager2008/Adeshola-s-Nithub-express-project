/**
 * User Data Access Layer
 * Handles all database operations for users table
 */

const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const logger = require('../config/logger');

/**
 * Create a new user
 * @param {Object} userData - User data
 * @param {string} userData.email - User email
 * @param {string} userData.password - Hashed password
 * @param {string} userData.name - User name
 * @param {string} userData.verificationToken - Email verification token
 * @returns {Promise<Object>} Created user
 */
const createUser = async ({ email, password, name, verificationToken }) => {
  const id = uuidv4();
  const sql = `
    INSERT INTO users (id, email, password, name, verification_token, is_verified, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
    RETURNING id, email, name, is_verified, created_at, updated_at
  `;
  
  const result = await query(sql, [id, email, password, name, verificationToken, false]);
  return result.rows[0];
};

/**
 * Find user by email
 * @param {string} email - User email
 * @returns {Promise<Object|null>} User or null
 */
const findByEmail = async (email) => {
  const sql = `
    SELECT * FROM users WHERE email = $1
  `;
  
  const result = await query(sql, [email]);
  return result.rows[0] || null;
};

/**
 * Find user by ID
 * @param {string} id - User ID
 * @returns {Promise<Object|null>} User or null
 */
const findById = async (id) => {
  const sql = `
    SELECT * FROM users WHERE id = $1
  `;
  
  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

/**
 * Find user by verification token
 * @param {string} token - Verification token
 * @returns {Promise<Object|null>} User or null
 */
const findByVerificationToken = async (token) => {
  const sql = `
    SELECT * FROM users WHERE verification_token = $1
  `;
  
  const result = await query(sql, [token]);
  return result.rows[0] || null;
};

/**
 * Verify user email
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Updated user
 */
const verifyEmail = async (userId) => {
  const sql = `
    UPDATE users 
    SET is_verified = true, verification_token = NULL, updated_at = NOW()
    WHERE id = $1
    RETURNING id, email, name, is_verified, created_at, updated_at
  `;
  
  const result = await query(sql, [userId]);
  return result.rows[0];
};

/**
 * Set password reset token
 * @param {string} userId - User ID
 * @param {string} token - Reset token
 * @param {Date} expiresAt - Token expiration date
 * @returns {Promise<Object>} Updated user
 */
const setPasswordResetToken = async (userId, token, expiresAt) => {
  const sql = `
    UPDATE users 
    SET reset_password_token = $1, reset_password_expires = $2, updated_at = NOW()
    WHERE id = $3
    RETURNING id, email, name
  `;
  
  const result = await query(sql, [token, expiresAt, userId]);
  return result.rows[0];
};

/**
 * Find user by password reset token
 * @param {string} token - Reset token
 * @returns {Promise<Object|null>} User or null
 */
const findByResetToken = async (token) => {
  const sql = `
    SELECT * FROM users 
    WHERE reset_password_token = $1 AND reset_password_expires > NOW()
  `;
  
  const result = await query(sql, [token]);
  return result.rows[0] || null;
};

/**
 * Update user password
 * @param {string} userId - User ID
 * @param {string} hashedPassword - New hashed password
 * @returns {Promise<Object>} Updated user
 */
const updatePassword = async (userId, hashedPassword) => {
  const sql = `
    UPDATE users 
    SET password = $1, reset_password_token = NULL, reset_password_expires = NULL, updated_at = NOW()
    WHERE id = $2
    RETURNING id, email, name, is_verified
  `;
  
  const result = await query(sql, [hashedPassword, userId]);
  return result.rows[0];
};

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated user
 */
const updateProfile = async (userId, updates) => {
  const allowedFields = ['name', 'email'];
  const fields = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fields.length === 0) {
    return findById(userId);
  }
  
  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
  const values = [userId, ...fields.map(field => updates[field])];
  
  const sql = `
    UPDATE users 
    SET ${setClause}, updated_at = NOW()
    WHERE id = $1
    RETURNING id, email, name, is_verified, created_at, updated_at
  `;
  
  const result = await query(sql, values);
  return result.rows[0];
};

/**
 * Delete user
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} Success status
 */
const deleteUser = async (userId) => {
  const sql = `
    DELETE FROM users WHERE id = $1
  `;
  
  const result = await query(sql, [userId]);
  return result.rowCount > 0;
};

module.exports = {
  createUser,
  findByEmail,
  findById,
  findByVerificationToken,
  verifyEmail,
  setPasswordResetToken,
  findByResetToken,
  updatePassword,
  updateProfile,
  deleteUser
};

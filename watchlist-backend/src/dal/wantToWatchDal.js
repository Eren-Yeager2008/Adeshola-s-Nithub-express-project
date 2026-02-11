/**
 * Want To Watch Data Access Layer
 * Handles all database operations for want_to_watch table
 */

const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

/**
 * Add item to want to watch list
 * @param {Object} itemData - Item data
 * @returns {Promise<Object>} Created item
 */
const addItem = async ({ userId, imdbId, title, year, poster, genre, notes }) => {
  const id = uuidv4();
  const sql = `
    INSERT INTO want_to_watch (id, user_id, imdb_id, title, year, poster, genre, notes, added_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
    RETURNING *
  `;
  
  const result = await query(sql, [id, userId, imdbId, title, year || '', poster || '', genre || '', notes || null]);
  return result.rows[0];
};

/**
 * Get all items for a user
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} List of items
 */
const getItemsByUserId = async (userId, options = {}) => {
  const { page = 1, limit = 20, sortBy = 'date_desc', genre } = options;
  const offset = (page - 1) * limit;
  
  let orderClause = 'added_at DESC';
  switch (sortBy) {
    case 'title_asc':
      orderClause = 'title ASC';
      break;
    case 'title_desc':
      orderClause = 'title DESC';
      break;
    case 'date_asc':
      orderClause = 'added_at ASC';
      break;
    case 'date_desc':
      orderClause = 'added_at DESC';
      break;
  }
  
  let sql = `
    SELECT * FROM want_to_watch
    WHERE user_id = $1
  `;
  
  const params = [userId];
  
  if (genre) {
    sql += ` AND genre ILIKE $${params.length + 1}`;
    params.push(`%${genre}%`);
  }
  
  sql += ` ORDER BY ${orderClause} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);
  
  const result = await query(sql, params);
  return result.rows;
};

/**
 * Get total count of items for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Filter options
 * @returns {Promise<number>} Total count
 */
const getCountByUserId = async (userId, filters = {}) => {
  let sql = `SELECT COUNT(*) FROM want_to_watch WHERE user_id = $1`;
  const params = [userId];
  
  if (filters.genre) {
    sql += ` AND genre ILIKE $${params.length + 1}`;
    params.push(`%${filters.genre}%`);
  }
  
  const result = await query(sql, params);
  return parseInt(result.rows[0].count, 10);
};

/**
 * Find item by ID
 * @param {string} itemId - Item ID
 * @param {string} userId - User ID
 * @returns {Promise<Object|null>} Item or null
 */
const findById = async (itemId, userId) => {
  const sql = `
    SELECT * FROM want_to_watch WHERE id = $1 AND user_id = $2
  `;
  
  const result = await query(sql, [itemId, userId]);
  return result.rows[0] || null;
};

/**
 * Find item by IMDb ID for a user
 * @param {string} imdbId - IMDb ID
 * @param {string} userId - User ID
 * @returns {Promise<Object|null>} Item or null
 */
const findByImdbId = async (imdbId, userId) => {
  const sql = `
    SELECT * FROM want_to_watch WHERE imdb_id = $1 AND user_id = $2
  `;
  
  const result = await query(sql, [imdbId, userId]);
  return result.rows[0] || null;
};

/**
 * Update item notes
 * @param {string} itemId - Item ID
 * @param {string} userId - User ID
 * @param {string} notes - Updated notes
 * @returns {Promise<Object>} Updated item
 */
const updateNotes = async (itemId, userId, notes) => {
  const sql = `
    UPDATE want_to_watch 
    SET notes = $1
    WHERE id = $2 AND user_id = $3
    RETURNING *
  `;
  
  const result = await query(sql, [notes, itemId, userId]);
  return result.rows[0];
};

/**
 * Delete item
 * @param {string} itemId - Item ID
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} Success status
 */
const deleteItem = async (itemId, userId) => {
  const sql = `
    DELETE FROM want_to_watch WHERE id = $1 AND user_id = $2
  `;
  
  const result = await query(sql, [itemId, userId]);
  return result.rowCount > 0;
};

/**
 * Delete all items for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Number of deleted items
 */
const deleteAllByUserId = async (userId) => {
  const sql = `
    DELETE FROM want_to_watch WHERE user_id = $1
  `;
  
  const result = await query(sql, [userId]);
  return result.rowCount;
};

module.exports = {
  addItem,
  getItemsByUserId,
  getCountByUserId,
  findById,
  findByImdbId,
  updateNotes,
  deleteItem,
  deleteAllByUserId
};

/**
 * Already Watched Data Access Layer
 * Handles all database operations for already_watched table
 */

const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

/**
 * Add item to already watched list
 * @param {Object} itemData - Item data
 * @returns {Promise<Object>} Created item
 */
const addItem = async ({ userId, imdbId, title, year, poster, genre, rating, notes, watchedAt }) => {
  const id = uuidv4();
  const watchDate = watchedAt || new Date();
  
  const sql = `
    INSERT INTO already_watched (id, user_id, imdb_id, title, year, poster, genre, rating, notes, watched_at, added_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
    RETURNING *
  `;
  
  const result = await query(sql, [
    id, userId, imdbId, title, year || '', poster || '', genre || '', 
    rating || null, notes || null, watchDate
  ]);
  return result.rows[0];
};

/**
 * Get all items for a user with filters and pagination
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} List of items
 */
const getItemsByUserId = async (userId, options = {}) => {
  const { page = 1, limit = 20, sortBy = 'date_desc', genre, minRating } = options;
  const offset = (page - 1) * limit;
  
  let orderClause = 'watched_at DESC';
  switch (sortBy) {
    case 'title_asc':
      orderClause = 'title ASC';
      break;
    case 'title_desc':
      orderClause = 'title DESC';
      break;
    case 'rating_asc':
      orderClause = 'rating ASC NULLS LAST';
      break;
    case 'rating_desc':
      orderClause = 'rating DESC NULLS LAST';
      break;
    case 'date_asc':
      orderClause = 'watched_at ASC';
      break;
    case 'date_desc':
      orderClause = 'watched_at DESC';
      break;
  }
  
  let sql = `
    SELECT * FROM already_watched
    WHERE user_id = $1
  `;
  
  const params = [userId];
  
  if (genre) {
    sql += ` AND genre ILIKE $${params.length + 1}`;
    params.push(`%${genre}%`);
  }
  
  if (minRating) {
    sql += ` AND rating >= $${params.length + 1}`;
    params.push(minRating);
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
  let sql = `SELECT COUNT(*) FROM already_watched WHERE user_id = $1`;
  const params = [userId];
  
  if (filters.genre) {
    sql += ` AND genre ILIKE $${params.length + 1}`;
    params.push(`%${filters.genre}%`);
  }
  
  if (filters.minRating) {
    sql += ` AND rating >= $${params.length + 1}`;
    params.push(filters.minRating);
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
    SELECT * FROM already_watched WHERE id = $1 AND user_id = $2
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
    SELECT * FROM already_watched WHERE imdb_id = $1 AND user_id = $2
  `;
  
  const result = await query(sql, [imdbId, userId]);
  return result.rows[0] || null;
};

/**
 * Update item
 * @param {string} itemId - Item ID
 * @param {string} userId - User ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated item
 */
const updateItem = async (itemId, userId, updates) => {
  const allowedFields = ['rating', 'notes'];
  const fields = Object.keys(updates).filter(key => allowedFields.includes(key));
  
  if (fields.length === 0) {
    return findById(itemId, userId);
  }
  
  const setClause = fields.map((field, index) => `${field} = $${index + 3}`).join(', ');
  const values = [itemId, userId, ...fields.map(field => updates[field])];
  
  const sql = `
    UPDATE already_watched 
    SET ${setClause}
    WHERE id = $1 AND user_id = $2
    RETURNING *
  `;
  
  const result = await query(sql, values);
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
    DELETE FROM already_watched WHERE id = $1 AND user_id = $2
  `;
  
  const result = await query(sql, [itemId, userId]);
  return result.rowCount > 0;
};

/**
 * Get average rating for a user
 * @param {string} userId - User ID
 * @returns {Promise<number|null>} Average rating
 */
const getAverageRating = async (userId) => {
  const sql = `
    SELECT AVG(rating) as avg_rating FROM already_watched 
    WHERE user_id = $1 AND rating IS NOT NULL
  `;
  
  const result = await query(sql, [userId]);
  const avg = result.rows[0].avg_rating;
  return avg ? parseFloat(avg) : null;
};

/**
 * Get genre breakdown for a user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Genre counts
 */
const getGenreBreakdown = async (userId) => {
  const sql = `
    SELECT genre, COUNT(*) as count
    FROM already_watched
    WHERE user_id = $1 AND genre IS NOT NULL AND genre != ''
    GROUP BY genre
    ORDER BY count DESC
  `;
  
  const result = await query(sql, [userId]);
  
  // Parse genres (they may be comma-separated like "Action, Drama")
  const genreCounts = {};
  
  result.rows.forEach(row => {
    const genres = row.genre.split(',').map(g => g.trim());
    genres.forEach(genre => {
      if (genre) {
        genreCounts[genre] = (genreCounts[genre] || 0) + parseInt(row.count, 10);
      }
    });
  });
  
  return genreCounts;
};

/**
 * Get items watched in a date range
 * @param {string} userId - User ID
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Promise<number>} Count
 */
const getCountInDateRange = async (userId, startDate, endDate) => {
  const sql = `
    SELECT COUNT(*) FROM already_watched
    WHERE user_id = $1 AND watched_at BETWEEN $2 AND $3
  `;
  
  const result = await query(sql, [userId, startDate, endDate]);
  return parseInt(result.rows[0].count, 10);
};

/**
 * Delete all items for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Number of deleted items
 */
const deleteAllByUserId = async (userId) => {
  const sql = `
    DELETE FROM already_watched WHERE user_id = $1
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
  updateItem,
  deleteItem,
  getAverageRating,
  getGenreBreakdown,
  getCountInDateRange,
  deleteAllByUserId
};

/**
 * Watchlist Service
 * Business logic for managing want-to-watch and already-watched lists
 */

const wantToWatchDal = require('../dal/wantToWatchDal');
const alreadyWatchedDal = require('../dal/alreadyWatchedDal');
const { NotFoundError, ConflictError } = require('../utils/errors');
const { ERROR_MESSAGES } = require('../../common/constants');
const logger = require('../config/logger');

/**
 * Add item to want to watch list
 */
const addToWantToWatch = async (userId, itemData) => {
  // Check if already exists
  const existing = await wantToWatchDal.findByImdbId(itemData.imdbId, userId);
  if (existing) {
    throw new ConflictError(ERROR_MESSAGES.ITEM_ALREADY_EXISTS);
  }
  
  // Check if already in watched list
  const inWatched = await alreadyWatchedDal.findByImdbId(itemData.imdbId, userId);
  if (inWatched) {
    throw new ConflictError('This item is already in your watched list');
  }
  
  const item = await wantToWatchDal.addItem({ userId, ...itemData });
  logger.info({ userId, imdbId: itemData.imdbId }, 'Item added to want to watch');
  return item;
};

/**
 * Get want to watch list
 */
const getWantToWatch = async (userId, options) => {
  const items = await wantToWatchDal.getItemsByUserId(userId, options);
  const total = await wantToWatchDal.getCountByUserId(userId, { genre: options.genre });
  
  return {
    items,
    pagination: {
      page: options.page || 1,
      limit: options.limit || 20,
      total,
      pages: Math.ceil(total / (options.limit || 20))
    }
  };
};

/**
 * Remove from want to watch
 */
const removeFromWantToWatch = async (userId, itemId) => {
  const item = await wantToWatchDal.findById(itemId, userId);
  if (!item) {
    throw new NotFoundError(ERROR_MESSAGES.ITEM_NOT_FOUND);
  }
  
  await wantToWatchDal.deleteItem(itemId, userId);
  logger.info({ userId, itemId }, 'Item removed from want to watch');
  return { message: 'Item removed successfully' };
};

/**
 * Add item to already watched list
 */
const addToWatched = async (userId, itemData) => {
  // Check if already exists
  const existing = await alreadyWatchedDal.findByImdbId(itemData.imdbId, userId);
  if (existing) {
    throw new ConflictError(ERROR_MESSAGES.ITEM_ALREADY_EXISTS);
  }
  
  const item = await alreadyWatchedDal.addItem({ userId, ...itemData });
  
  // Remove from want to watch if exists
  const inWantList = await wantToWatchDal.findByImdbId(itemData.imdbId, userId);
  if (inWantList) {
    await wantToWatchDal.deleteItem(inWantList.id, userId);
    logger.info({ userId, imdbId: itemData.imdbId }, 'Item moved from want to watch');
  }
  
  logger.info({ userId, imdbId: itemData.imdbId }, 'Item added to watched');
  return item;
};

/**
 * Get already watched list
 */
const getWatched = async (userId, options) => {
  const items = await alreadyWatchedDal.getItemsByUserId(userId, options);
  const total = await alreadyWatchedDal.getCountByUserId(userId, { 
    genre: options.genre, 
    minRating: options.minRating 
  });
  
  return {
    items,
    pagination: {
      page: options.page || 1,
      limit: options.limit || 20,
      total,
      pages: Math.ceil(total / (options.limit || 20))
    }
  };
};

/**
 * Update watched item
 */
const updateWatched = async (userId, itemId, updates) => {
  const item = await alreadyWatchedDal.findById(itemId, userId);
  if (!item) {
    throw new NotFoundError(ERROR_MESSAGES.ITEM_NOT_FOUND);
  }
  
  const updated = await alreadyWatchedDal.updateItem(itemId, userId, updates);
  logger.info({ userId, itemId }, 'Watched item updated');
  return updated;
};

/**
 * Remove from watched
 */
const removeFromWatched = async (userId, itemId) => {
  const item = await alreadyWatchedDal.findById(itemId, userId);
  if (!item) {
    throw new NotFoundError(ERROR_MESSAGES.ITEM_NOT_FOUND);
  }
  
  await alreadyWatchedDal.deleteItem(itemId, userId);
  logger.info({ userId, itemId }, 'Item removed from watched');
  return { message: 'Item removed successfully' };
};

/**
 * Move item from want to watch to watched
 */
const moveToWatched = async (userId, itemId, watchData = {}) => {
  const item = await wantToWatchDal.findById(itemId, userId);
  if (!item) {
    throw new NotFoundError(ERROR_MESSAGES.ITEM_NOT_FOUND);
  }
  
  // Add to watched
  const watchedItem = await alreadyWatchedDal.addItem({
    userId,
    imdbId: item.imdb_id,
    title: item.title,
    year: item.year,
    poster: item.poster,
    genre: item.genre,
    rating: watchData.rating || null,
    notes: watchData.notes || item.notes,
    watchedAt: watchData.watchedAt || new Date()
  });
  
  // Remove from want to watch
  await wantToWatchDal.deleteItem(itemId, userId);
  
  logger.info({ userId, itemId }, 'Item moved to watched');
  return watchedItem;
};

/**
 * Get dashboard statistics
 */
const getDashboardStats = async (userId) => {
  const [
    totalWatched,
    totalWantToWatch,
    averageRating,
    genreBreakdown
  ] = await Promise.all([
    alreadyWatchedDal.getCountByUserId(userId),
    wantToWatchDal.getCountByUserId(userId),
    alreadyWatchedDal.getAverageRating(userId),
    alreadyWatchedDal.getGenreBreakdown(userId)
  ]);
  
  // Get watched this month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const watchedThisMonth = await alreadyWatchedDal.getCountInDateRange(userId, startOfMonth, now);
  
  // Get watched this year
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const watchedThisYear = await alreadyWatchedDal.getCountInDateRange(userId, startOfYear, now);
  
  return {
    totalWatched,
    totalWantToWatch,
    averageRating: averageRating ? parseFloat(averageRating.toFixed(2)) : null,
    genreBreakdown,
    watchedThisMonth,
    watchedThisYear
  };
};

module.exports = {
  addToWantToWatch,
  getWantToWatch,
  removeFromWantToWatch,
  addToWatched,
  getWatched,
  updateWatched,
  removeFromWatched,
  moveToWatched,
  getDashboardStats
};

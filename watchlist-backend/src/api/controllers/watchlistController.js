/**
 * Watchlist Controller
 * Route handlers for watchlist endpoints
 */

const watchlistService = require('../../services/watchlistService');
const asyncHandler = require('../../utils/asyncHandler');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../../../common/constants');

// ===== WANT TO WATCH =====

/**
 * Add to want to watch
 * POST /api/watchlist/want
 */
const addToWantToWatch = asyncHandler(async (req, res) => {
  const item = await watchlistService.addToWantToWatch(req.user.userId, req.body);
  
  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    data: item,
    message: SUCCESS_MESSAGES.ITEM_ADDED
  });
});

/**
 * Get want to watch list
 * GET /api/watchlist/want
 */
const getWantToWatch = asyncHandler(async (req, res) => {
  const result = await watchlistService.getWantToWatch(req.user.userId, req.query);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: result.items,
    pagination: result.pagination
  });
});

/**
 * Remove from want to watch
 * DELETE /api/watchlist/want/:id
 */
const removeFromWantToWatch = asyncHandler(async (req, res) => {
  const result = await watchlistService.removeFromWantToWatch(req.user.userId, req.params.id);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

// ===== ALREADY WATCHED =====

/**
 * Add to watched
 * POST /api/watchlist/watched
 */
const addToWatched = asyncHandler(async (req, res) => {
  const item = await watchlistService.addToWatched(req.user.userId, req.body);
  
  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    data: item,
    message: SUCCESS_MESSAGES.ITEM_ADDED
  });
});

/**
 * Get watched list
 * GET /api/watchlist/watched
 */
const getWatched = asyncHandler(async (req, res) => {
  const result = await watchlistService.getWatched(req.user.userId, req.query);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: result.items,
    pagination: result.pagination
  });
});

/**
 * Update watched item
 * PUT /api/watchlist/watched/:id
 */
const updateWatched = asyncHandler(async (req, res) => {
  const item = await watchlistService.updateWatched(req.user.userId, req.params.id, req.body);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: item,
    message: SUCCESS_MESSAGES.ITEM_UPDATED
  });
});

/**
 * Remove from watched
 * DELETE /api/watchlist/watched/:id
 */
const removeFromWatched = asyncHandler(async (req, res) => {
  const result = await watchlistService.removeFromWatched(req.user.userId, req.params.id);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message
  });
});

/**
 * Move from want to watch to watched
 * POST /api/watchlist/move/:id
 */
const moveToWatched = asyncHandler(async (req, res) => {
  const item = await watchlistService.moveToWatched(req.user.userId, req.params.id, req.body);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: item,
    message: SUCCESS_MESSAGES.ITEM_MOVED
  });
});

module.exports = {
  addToWantToWatch,
  getWantToWatch,
  removeFromWantToWatch,
  addToWatched,
  getWatched,
  updateWatched,
  removeFromWatched,
  moveToWatched
};

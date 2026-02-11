/**
 * Movie Controller
 * Route handlers for movie search endpoints
 */

const movieService = require('../../services/movieService');
const watchlistService = require('../../services/watchlistService');
const asyncHandler = require('../../utils/asyncHandler');
const { HTTP_STATUS } = require('../../../common/constants');

/**
 * Search movies
 * GET /api/movies/search?q=query&page=1&type=movie
 */
const searchMovies = asyncHandler(async (req, res) => {
  const { q, page, type } = req.query;
  const result = await movieService.searchMovies(q, page, type);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: result.results,
    totalResults: result.totalResults,
    page: result.page,
    message: result.message
  });
});

/**
 * Get movie details
 * GET /api/movies/:imdbId
 */
const getMovieDetails = asyncHandler(async (req, res) => {
  const movie = await movieService.getMovieDetails(req.params.imdbId);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: movie
  });
});

/**
 * Dashboard Controller
 * Get dashboard statistics
 * GET /api/dashboard/stats
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await watchlistService.getDashboardStats(req.user.userId);
  
  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: stats
  });
});

module.exports = {
  searchMovies,
  getMovieDetails,
  getDashboardStats
};

/**
 * Movie Service
 * Business logic for interacting with OMDB API
 */

const omdbClient = require('../utils/omdbClient');
const { ExternalServiceError } = require('../utils/errors');
const logger = require('../config/logger');

/**
 * Search movies
 * @param {string} query - Search query
 * @param {number} page - Page number
 * @param {string} type - Type filter
 * @returns {Promise<Object>} Search results
 */
const searchMovies = async (query, page = 1, type = null) => {
  try {
    const result = await omdbClient.searchMovies(query, page, type);
    
    if (!result.success) {
      return {
        results: [],
        totalResults: 0,
        page,
        message: result.error || 'No results found'
      };
    }
    
    return {
      results: result.results,
      totalResults: result.totalResults,
      page: result.page
    };
  } catch (error) {
    logger.error({ err: error, query }, 'Movie search failed');
    throw new ExternalServiceError('Failed to search movies');
  }
};

/**
 * Get movie details by IMDb ID
 * @param {string} imdbId - IMDb ID
 * @returns {Promise<Object>} Movie details
 */
const getMovieDetails = async (imdbId) => {
  try {
    const result = await omdbClient.getMovieById(imdbId);
    
    if (!result.success) {
      throw new ExternalServiceError(result.error || 'Movie not found');
    }
    
    return result.data;
  } catch (error) {
    console.error("SEARCH ERROR",error.message);
    logger.error({ err: error, imdbId }, 'Failed to get movie details');
    throw new ExternalServiceError('Failed to get movie details');
  }
};

module.exports = {
  searchMovies,
  getMovieDetails
};

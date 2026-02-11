/**
 * OMDB API client
 * Handles communication with OMDB API
 */

const axios = require('axios');
const config = require('../config');
const logger = require('../config/logger');

/**
 * OMDB API client instance
 */
const omdbClient = axios.create({
  baseURL: config.omdb.baseUrl,
  timeout: 10000,
  params: {
    apikey: config.omdb.apiKey
  }
});

// Add request interceptor for logging
omdbClient.interceptors.request.use(
  (requestConfig) => {
    logger.debug({ url: requestConfig.url, params: requestConfig.params }, 'OMDB API request');
    return requestConfig;
  },
  (error) => {
    logger.error({ err: error }, 'OMDB API request error');
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
omdbClient.interceptors.response.use(
  (response) => {
    logger.debug({ status: response.status }, 'OMDB API response');
    return response;
  },
  (error) => {
    logger.error({ err: error }, 'OMDB API response error');
    return Promise.reject(error);
  }
);

/**
 * Search movies by title
 * @param {string} query - Search query
 * @param {number} [page=1] - Page number
 * @param {string} [type] - Type filter (movie, series, episode)
 * @returns {Promise<Object>} Search results
 */
const searchMovies = async (query, page = 1, type = null) => {
  try {
    const params = {
      s: query,
      page
    };
    
    if (type) {
      params.type = type;
    }
    
    const response = await omdbClient.get('/', { params });
    
    if (response.data.Response === 'False') {
      return {
        success: false,
        error: response.data.Error,
        results: [],
        totalResults: 0
      };
    }
    
    return {
      success: true,
      results: response.data.Search,
      totalResults: parseInt(response.data.totalResults, 10),
      page
    };
  } catch (error) {
    logger.error({ err: error, query }, 'Failed to search movies');
    throw new Error('Failed to search movies from OMDB');
  }
};

/**
 * Get movie details by IMDb ID
 * @param {string} imdbId - IMDb ID
 * @returns {Promise<Object>} Movie details
 */
const getMovieById = async (imdbId) => {
  try {
    const response = await omdbClient.get('/', {
      params: {
        i: imdbId,
        plot: 'full'
      }
    });
    
    if (response.data.Response === 'False') {
      return {
        success: false,
        error: response.data.Error
      };
    }
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    logger.error({ err: error, imdbId }, 'Failed to get movie details');
    throw new Error('Failed to get movie details from OMDB');
  }
};

/**
 * Get movie details by title
 * @param {string} title - Movie title
 * @param {string} [year] - Release year
 * @returns {Promise<Object>} Movie details
 */
const getMovieByTitle = async (title, year = null) => {
  try {
    const params = {
      t: title,
      plot: 'full'
    };
    
    if (year) {
      params.y = year;
    }
    
    const response = await omdbClient.get('/', { params });
    
    if (response.data.Response === 'False') {
      return {
        success: false,
        error: response.data.Error
      };
    }
    
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    logger.error({ err: error, title }, 'Failed to get movie by title');
    throw new Error('Failed to get movie details from OMDB');
  }
};

module.exports = {
  searchMovies,
  getMovieById,
  getMovieByTitle
};

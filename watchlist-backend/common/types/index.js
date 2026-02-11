/**
 * Shared type definitions using JSDoc
 * Provides type safety across the application
 */

/**
 * @typedef {Object} User
 * @property {string} id - UUID
 * @property {string} email - User email
 * @property {string} password - Hashed password
 * @property {string} name - User name
 * @property {boolean} isVerified - Email verification status
 * @property {string|null} verificationToken - Email verification token
 * @property {string|null} resetPasswordToken - Password reset token
 * @property {Date|null} resetPasswordExpires - Password reset expiry
 * @property {Date} createdAt - Account creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 */

/**
 * @typedef {Object} UserSafeData
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {boolean} isVerified
 * @property {Date} createdAt
 */

/**
 * @typedef {Object} WantToWatchItem
 * @property {string} id - UUID
 * @property {string} userId - User ID
 * @property {string} imdbId - IMDb ID
 * @property {string} title - Movie/show title
 * @property {string} year - Release year
 * @property {string} poster - Poster URL
 * @property {string} genre - Genres
 * @property {string|null} notes - Rich text notes (JSON string)
 * @property {Date} addedAt - Date added to list
 */

/**
 * @typedef {Object} AlreadyWatchedItem
 * @property {string} id - UUID
 * @property {string} userId - User ID
 * @property {string} imdbId - IMDb ID
 * @property {string} title - Movie/show title
 * @property {string} year - Release year
 * @property {string} poster - Poster URL
 * @property {string} genre - Genres
 * @property {number|null} rating - User rating (1-10)
 * @property {string|null} notes - Rich text notes (JSON string)
 * @property {Date} watchedAt - Date marked as watched
 * @property {Date} addedAt - Date added to list
 */

/**
 * @typedef {Object} OMDBMovie
 * @property {string} Title
 * @property {string} Year
 * @property {string} imdbID
 * @property {string} Type
 * @property {string} Poster
 * @property {string} Genre
 * @property {string} Plot
 * @property {string} Director
 * @property {string} Actors
 * @property {string} Runtime
 * @property {string} imdbRating
 */

/**
 * @typedef {Object} DashboardStats
 * @property {number} totalWatched - Total items watched
 * @property {number} totalWantToWatch - Total items in want to watch
 * @property {number|null} averageRating - Average rating of watched items
 * @property {Object.<string, number>} genreBreakdown - Count of movies per genre
 * @property {number} watchedThisMonth - Items watched this month
 * @property {number} watchedThisYear - Items watched this year
 */

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Request success status
 * @property {*} [data] - Response data
 * @property {string} [message] - Response message
 * @property {string} [error] - Error message
 * @property {number} [statusCode] - HTTP status code
 */

/**
 * @typedef {Object} PaginationParams
 * @property {number} page - Page number
 * @property {number} limit - Items per page
 * @property {string} [sortBy] - Sort field
 * @property {string} [genre] - Filter by genre
 * @property {number} [minRating] - Minimum rating filter
 */

/**
 * @typedef {Object} AuthTokenPayload
 * @property {string} userId - User ID
 * @property {string} email - User email
 */

module.exports = {};

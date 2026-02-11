/**
 * Movie Routes
 * Movie search endpoints
 */

const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { searchQuerySchema } = require('../../../common/validators');

// All movie routes require authentication
router.use(authenticate);

router.get('/search', validate(searchQuerySchema, 'query'), movieController.searchMovies);
router.get('/:imdbId', movieController.getMovieDetails);

module.exports = router;

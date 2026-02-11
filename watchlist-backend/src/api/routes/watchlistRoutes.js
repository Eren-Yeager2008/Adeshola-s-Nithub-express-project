/**
 * Watchlist Routes
 * Watchlist management endpoints
 */

const express = require('express');
const router = express.Router();
const watchlistController = require('../controllers/watchlistController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  addToWantToWatchSchema,
  addToWatchedSchema,
  updateWatchedSchema,
  watchlistQuerySchema
} = require('../../../common/validators');

// All watchlist routes require authentication
router.use(authenticate);

// Want to watch routes
router.post('/want', validate(addToWantToWatchSchema), watchlistController.addToWantToWatch);
router.get('/want', validate(watchlistQuerySchema, 'query'), watchlistController.getWantToWatch);
router.delete('/want/:id', watchlistController.removeFromWantToWatch);

// Already watched routes
router.post('/watched', validate(addToWatchedSchema), watchlistController.addToWatched);
router.get('/watched', validate(watchlistQuerySchema, 'query'), watchlistController.getWatched);
router.put('/watched/:id', validate(updateWatchedSchema), watchlistController.updateWatched);
router.delete('/watched/:id', watchlistController.removeFromWatched);

// Move item from want to watch to watched
router.post('/move/:id', watchlistController.moveToWatched);

module.exports = router;

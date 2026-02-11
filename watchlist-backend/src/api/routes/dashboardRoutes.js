/**
 * Dashboard Routes
 * Dashboard statistics endpoints
 */

const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/movieController');
const { authenticate } = require('../middleware/auth');

// All dashboard routes require authentication
router.use(authenticate);

router.get('/stats', getDashboardStats);

module.exports = router;

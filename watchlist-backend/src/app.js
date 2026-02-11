/**
 * Express Application Setup
 * Configures middleware and routes
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const logger = require('./config/logger');
const { errorHandler, notFound } = require('./api/middleware/errorHandler');

// Import routes
const authRoutes = require('./api/routes/authRoutes');
const watchlistRoutes = require('./api/routes/watchlistRoutes');
const movieRoutes = require('./api/routes/movieRoutes');
const dashboardRoutes = require('./api/routes/dashboardRoutes');

const app = express();

// ===== Security Middleware =====
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true
}));

// ===== Body Parser =====
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ===== Request Logging =====
app.use((req, res, next) => {
  logger.info({
    method: req.method,
    url: req.url,
    ip: req.ip
  }, 'Incoming request');
  next();
});

// ===== Rate Limiting =====
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply to all requests
app.use('/api/', limiter);

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many authentication attempts, please try again later',
  skipSuccessfulRequests: true
});

// ===== Health Check =====
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ===== API Routes =====
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ===== Error Handling =====
app.use(notFound); // 404 handler
app.use(errorHandler); // Global error handler

module.exports = app;

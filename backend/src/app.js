const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const tripRoutes = require('./routes/tripRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const errorHandler = require('./middleware/errorHandler');
const { isServerlessDeployment, UPLOAD_DIR } = require('./middleware/upload');

const app = express();

const getAllowedOrigins = () => {
  const origins = new Set(['http://localhost:5173']);

  if (process.env.CLIENT_URL) {
    process.env.CLIENT_URL.split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((origin) => origins.add(origin));
  }

  for (const hostVar of [
    'VERCEL_URL',
    'VERCEL_BRANCH_URL',
    'VERCEL_PROJECT_PRODUCTION_URL',
  ]) {
    const host = process.env[hostVar];
    if (host && host.trim()) {
      const normalized = host.trim().replace(/^https?:\/\//, '');
      origins.add(`https://${normalized}`);
    }
  }

  return origins;
};

// Security middleware - permit cross-origin image loading
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration
app.use(
  cors({
    origin: (requestOrigin, callback) => {
      if (!requestOrigin) {
        return callback(null, true);
      }
      const allowedOrigins = getAllowedOrigins();
      if (allowedOrigins.has(requestOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Serve profile uploads statically only when running with local disk storage
if (!isServerlessDeployment()) {
  app.use('/uploads/profiles', express.static(UPLOAD_DIR));
}

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'TripMate Backend API is operational',
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB connection is initialized cleanly on serverless cold starts
const ensureDatabaseConnection = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
};

// API Routes
app.use('/api/auth', ensureDatabaseConnection, authRoutes);
app.use('/api/trips', ensureDatabaseConnection, tripRoutes);
app.use('/api/destinations', ensureDatabaseConnection, destinationRoutes);
app.use('/api/weather', ensureDatabaseConnection, weatherRoutes);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;

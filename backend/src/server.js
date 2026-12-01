require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB Atlas
connectDB().catch((err) => {
  console.warn(`MongoDB startup notice: ${err.message}`);
});

const server = app.listen(PORT, () => {
  console.log(`TripMate server running on port ${PORT}`);
});

// Graceful shutdown handling
const shutdown = () => {
  console.log('Shutting down TripMate server gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = server;

const mongoose = require('mongoose');

const CACHE_KEY = '__tripMateMongooseCache';

if (!global[CACHE_KEY]) {
  global[CACHE_KEY] = { conn: null, promise: null };
}

/**
 * Connect to MongoDB Atlas using Mongoose with serverless connection reuse.
 * Connection URI is read strictly from process.env.MONGO_URI.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.trim() === '') {
    console.warn('⚠️ WARNING: MONGO_URI is not set in environment variables. Database connection deferred.');
    return null;
  }

  const cache = global[CACHE_KEY];

  if (mongoose.connection.readyState === 1) {
    cache.conn = mongoose;
    return cache.conn;
  }

  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    cache.conn = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10,
      })
      .then((conn) => {
        console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
        cache.conn = conn;
        return conn;
      })
      .catch((error) => {
        cache.promise = null;
        cache.conn = null;
        console.error(`❌ MongoDB Atlas Connection Error: ${error.message}`);
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
};

module.exports = connectDB;

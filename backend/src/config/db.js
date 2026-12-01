const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Connection URI is read strictly from process.env.MONGO_URI.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.trim() === '') {
    console.warn('⚠️ WARNING: MONGO_URI is not set in environment variables. Database connection deferred.');
    return null;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Atlas Connection Error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;

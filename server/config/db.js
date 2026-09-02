const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  let rawUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/roadguard';
  // Automatically strip accidental angle brackets around password if present in Atlas connection string
  const mongoUri = rawUri.replace(/:<([^>]+)>@/, ':$1@');

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000
    });

    console.log('✅ [Database] Successfully connected to MongoDB Atlas.');
    console.log(`📡 [Database] Host: ${mongoose.connection.host}, DB: ${mongoose.connection.name}`);
    return true;
  } catch (err) {
    console.error('❌ [Database] MongoDB Atlas connection error:', err.message);
    console.log('ℹ️  [Database] Using In-Memory/JSON storage fallback.');
    return false;
  }
};

const getDbStatus = () => {
  const connected = mongoose.connection.readyState === 1;
  return {
    isMongoConnected: connected,
    provider: connected ? 'MongoDB Atlas' : 'Active Local Store',
    host: connected ? mongoose.connection.host : 'local',
    dbName: connected ? mongoose.connection.name : 'fallback'
  };
};

module.exports = {
  connectDB,
  getDbStatus,
  get isMongoConnected() {
    return mongoose.connection.readyState === 1;
  }
};

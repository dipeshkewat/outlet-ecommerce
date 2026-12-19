const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI, or fall back to mongodb-memory-server
 * in development when USE_IN_MEMORY_DB=true or MONGO_URI is unreachable/unset.
 */
async function connectDB() {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true' || !process.env.MONGO_URI;

  if (!useMemory) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }
      console.warn(`Local MongoDB connection failed (${err.message}). Falling back to in-memory MongoDB for development...`);
    }
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Memory Server connected: ${uri}`);
  return conn;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };

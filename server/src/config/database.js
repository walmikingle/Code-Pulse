import mongoose from 'mongoose';

let dbConnection = null;

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    dbConnection = conn;
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection error: ', error.message);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  if (dbConnection) {
    await mongoose.connection.close();
    dbConnection = null;
  }
};

// Gracefully exit on failure
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error: ', err);
  process.exit(1);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected');
});

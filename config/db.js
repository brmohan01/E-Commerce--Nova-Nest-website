import mongoose from "mongoose";

let isConnected = false;

const connectDB = async () => {
  if (isConnected) return; // Reuse existing connection in serverless warm starts

  const mongoUri = process.env.MONGO_URL || process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error(
      "[DB ERROR] No MongoDB URI found. Please set MONGO_URL or MONGODB_URI in your environment variables."
    );
    return; // Fail gracefully — don't crash the entire Lambda
  }

  if (mongoUri.includes("127.0.0.1") || mongoUri.includes("localhost")) {
    console.warn(
      "[DB WARNING] MONGO_URL points to localhost. This will not work on Vercel. Use a MongoDB Atlas URI instead."
    );
  }

  try {
    mongoose.set("strictQuery", false);
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    isConnected = true;
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[DB ERROR] MongoDB connection failed: ${error.message}`);
    // Do NOT call process.exit() — let the Lambda handle the error gracefully
  }
};

export default connectDB;

import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// Fix — process.exit(1) forces a clean crash with a clear cause
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected: ${conn.connection.host}`); // ✅ log the host for visibility
    } catch (error) {
        console.error("MongoDB connection error:", error.message); // .message only — not the full stack in prod
        process.exit(1); // ✅ exit code 1 = abnormal termination; deploy platforms read this
    }
};

export default connectDB;
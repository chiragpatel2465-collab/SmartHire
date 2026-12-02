import mongoose, { mongo } from "mongoose";
import "dotenv/config";


const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI;
    if(!mongoURI){
        throw new Error("MONGO URI is missing from environment variables")
    }

    try {
        const conn = await mongoose.connect(mongoURI);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("MongoDB connection error:", error.messag);
        throw error;
    }
};

export default connectDB;
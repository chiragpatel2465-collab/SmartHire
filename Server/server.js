import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";

import authRoutes from "./routes/authRoute.js";
import resumeRoutes from "./routes/resumeRoute.js";
import jobRoutes from "./routes/jobRoute.js";
import matchRoute from "./routes/matchRoute.js";
import applicationRoute from "./routes/applicationRoute.js";

const app = express();
connectDB();

// Security middleware — first
app.use(helmet());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

const corsOptions = {
    origin :  "http://localhost:5000",
    methods : [ 'GET','POST','PUT','DELETE'],
    allowedHeaders : [ 'Content-Type', "Authorization"]
}

// General middleware
app.use(express.json());
app.use(cors(corsOptions));


// Routes
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Server is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/job", jobRoutes);
app.use("/api/match", matchRoute);
app.use("/api/applications", applicationRoute);

// Error handler — must be last
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
import "dotenv/config"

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

// Security middleware — first

const corsOptions = {
    origin :  "http://localhost:5173",
    methods : [ 'GET','POST','PUT','DELETE'],
    allowedHeaders : [ 'Content-Type', "Authorization"]
}

// General middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({limit : "1mb"}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));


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

const startServer = async ()=>{

try{ await connectDB();
     const PORT = process.env.PORT || 3000;
     app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
catch(err){
    console.log("Database connection failed", err);
    process.exit(1);
    
}
}

startServer();
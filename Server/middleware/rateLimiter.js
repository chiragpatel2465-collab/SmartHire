import { rateLimit } from "express-rate-limit";

export const authLimiter = (limit)=>{
  
  return rateLimit({
  windowMs: 15 * 60 * 1000, // 15-minute window
  limit: limit, // Max 10 requests per IP per window
  skipSuccessfulRequests : true,
  standardHeaders: "draft-8", // Sends standard RateLimit headers
  legacyHeaders: false, // Disables older X-RateLimit-* headers
  message: {
    message: "Too many authentication attempts. Please try again in 15 minutes.",
  },
});
};

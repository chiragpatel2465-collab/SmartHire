import { Router } from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/register", authLimiter(5), register);
router.post("/login", authLimiter(10), login);
router.get("/me", protect, getMe);

export default router;

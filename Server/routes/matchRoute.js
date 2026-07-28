import { Router } from "express";
import { protect , restrictTo } from "../middleware/authMiddleware.js";
import { getMatches } from "../controllers/matchController.js";

const router = Router();

router.get("/:jobId", protect, restrictTo("recruiter"), getMatches);

export default router
import { Router } from "express";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { uploadResume, getResume } from "../controllers/resumeController.js";
import {uploadMiddleware} from "../utils/multerConfig.js"

const router = Router();

router.post("/upload", protect,restrictTo("candidate"), uploadMiddleware, uploadResume);
router.get("/me", protect,restrictTo("candidate"), getResume);

export default router;
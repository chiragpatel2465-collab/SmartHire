import { Router } from "express";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { createJob, getAllJobs, getJobById, updateJob, deleteJob } from "../controllers/jobController.js";

const router = Router();
router.post("/", protect, restrictTo("recruiter"), createJob);
router.get("/",  getAllJobs);
router.get("/:id", getJobById);
router.put("/:id", protect,restrictTo("recruiter"), updateJob);
router.delete("/:id", protect,restrictTo("recruiter"), deleteJob);

export default router;
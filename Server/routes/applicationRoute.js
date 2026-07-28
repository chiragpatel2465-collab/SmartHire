import { Router } from "express";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { applyToJob, getJobApplications, getMyApplications, updateApplicationStatus } from "../controllers/applicationController.js";

const router = Router();

router.post("/" ,protect , restrictTo("candidate") ,applyToJob);
router.get("/my" ,protect , restrictTo("candidate") ,getMyApplications);
router.get("/job/:jobId" , protect , restrictTo("recruiter") , getJobApplications);
router.put("/:id" , protect, restrictTo("recruiter") , updateApplicationStatus);
export default router;

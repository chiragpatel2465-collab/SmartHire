import { Resume } from "../models/Resume.js";                   
import { Job } from "../models/job.js";                          
import { matchResumesToJob } from "../services/matchService.js";

export const getMatches = async (req, res) => {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
        return res.status(404).json({ message: "Job not found" });
    }

    if (job.postedBy.toString() !== req.user.id) {  
        return res.status(403).json({ message: "Forbidden - you did not post this job" });
    }

    const resumes = await Resume.find({})
        .populate("candidate", "name email");        

    const matches = await matchResumesToJob(job, resumes); 

    return res.status(200).json(matches);
};
import { Job } from "../models/job.js";

//1. Create JOb
const createJob = async (req, res) => {
    const { title, company, description, requirements, location, salaryRange } =
        req.body;

    const job = await Job.create({
        title,
        company,
        description,
        requirements,
        location,
        salaryRange,
        postedBy: req.user.id
    });

    res.status(201).json(job);

};

//2. Get All JOb
const getAllJobs = async (req, res) => {
    const {page , limit } = req.query;
    const skip = (page - 1) * limit;
    const jobs = await Job.find({ isActive: true }).populate("postedBy", "name").skip(skip).limit(limit);
    res.status(200).json(jobs);
};

//3. Get Job By Id
const getJobById = async (req, res) => {
    const job = await Job.findById(req.params.id).populate("postedBy", "name company");
    if (!job) {
        return res.status(404).json({ message: "Job not found" });
    }
    if(!job.isActive){
        return res.status(404).json({ message: "Job is no longer active" });
    } 
    res.status(200).json(job);
};

//4. Update Job
const updateJob = async (req, res) => {
    const job = await Job.findById(req.params.id);
    const { title, company, description, requirements, location, salaryRange } = req.body;
    const allowedFields = { title, company, description, requirements, location, salaryRange };

    if (!job) {
        return res.status(404).json({ message: "Job not found" });
    }

    if (job.postedBy.toString() !== req.user.id) {
        return res.status(403).json({ message: "Not authorized to update this job" });
    }

    const updatePayload = Object.fromEntries(
        Object.entries(allowedFields).filter(([, value]) => value !== undefined)
    );
    const updatedJob = await Job.findByIdAndUpdate(req.params.id, { $set: updatePayload }, { new: true, runValidators: true });
    if (!updatedJob) {
        return res.status(404).json({ message: "Job not found" });
    }
    res.status(200).json(updatedJob);

};

//5. Delete Job
const deleteJob = async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) {
        return res.status(404).json({ message: "Job not found" });
    }
    if (job.postedBy.toString() !== req.user.id) {
        return res.status(403).json({ message: "Not authorized to delete this job" });
    }
    job.isActive = false;
    await job.save();
    res.status(200).json({ message: "Job deleted successfully" });
};

export {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob
}

import { Job } from "../models/job.js";
import { matchResumesToJob } from "../services/matchService.js";
import { Resume } from "../models/resume.js";
import { Application } from "../models/application.js";

//Apply to Job
const applyToJob = async(req,res)=>{


    const { jobId} = req.body;
    const job = await Job.findById(jobId);
    if(!job){
        return res.status(404).json({
            message : "Job not found"
        })
    }

    if(!job.isActive){
        return res.status(400).json({
            message : "Job is no longer accepting applications"
        })
    }

    const resume = await Resume.findOne({candidate : req.user.id});
    if(!resume){
        return res.status(400).json({
            message : "Resume not uploaded yet."
        })
    }
    const results = await matchResumesToJob(job, [resume]);
const matchScore = results.length > 0 ? results[0].score : 0;

    const application = await Application.create({
       job : jobId,
       candidate : req.user.id,
       matchScore : matchScore
    })

    return res.status(201).json({
        message : "Applicaton Submitted Successfully", application
    })



   
}

//Get my Applications (candidate)
const getMyApplications = async (req,res)=>{
   const applications = await Application.find({candidate : req.user.id}).populate("job");
   if(applications.length === 0){
    return res.status(404).json({
        message : "No applications found"
    })
   }
   return res.status(200).json(applications)
}

const getJobApplications = async (req,res)=>{
   const {jobId} = req.params;
   const job = await Job.findById(jobId);
   if(!job){
    return res.status(404).json({messagee : "job not found"});
   }
   if(job.postedBy.toString() !== req.user.id){
    return res.status(403).json({message : "Not authorized to view this application"})
   }

   const application = await Application.find({job : jobId})
   .populate("candidate" , "name email")
   .sort({matchScore : -1});

   res.status(200).json(application)


}

const updateApplicationStatus = async (req,res)=>{
    
    const application = await Application.findById(req.params.id).populate("job");
    if (!application) {
    return res.status(404).json({ message: "Application not found" });
}
    if(req.user.id !== application.job.postedBy.toString()){
        return res.status(403).json({
            message : "You don't have permission to perform this action"
        })
    }

    application.status = req.body.status;
    await application.save();
    res.status(200).json({
        message : "Application status updated successfully",application
    })
}

export {applyToJob,getMyApplications,getJobApplications,updateApplicationStatus}
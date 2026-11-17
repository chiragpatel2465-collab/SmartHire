import { Resume }            from "../models/resume.js";
import { Job }               from "../models/job.js";
import { Application }       from "../models/application.js";
import { matchResumesToJob } from "../services/matchService.js";
import { llmExplanation }    from "../services/llmexplainService.js";

export const getMatches = async (req, res) => {
 try{
     
    const { jobId } = req.params;
    // 1. Find the job and verify ownership
    const job = await Job.findById(jobId);
    if (!job) {
        return res.status(404).json({ message: "Job not found" });
    }
    if (job.postedBy.toString() !== req.user._id) {
        return res.status(403).json({ message: "Forbidden - you did not post this job" });
    }

    // 2. Find all applications for this job → extract candidate IDs
    const applications = await Application.find({ job : jobId });
    const candidateIds = applications.map(a => a.candidate);

   

        // 3. Find resumes for all applicants
    const resumes = await Resume.find({ candidate: { $in: candidateIds } })
        .populate("candidate", "name email");

    // 4. Build a fast lookup Map: candidateId (string) → Application doc
    const appByCandidate = new Map(
        applications.map(a => [a.candidate.toString(), a])
    );

    // 5. Score and sort resumes by AI similarity
    const matches = await matchResumesToJob(job, resumes);
    const top5Matches = matches.slice(0, 5);

    // 6. Generate (or reuse cached) LLM explanations for top 5
    await Promise.all(
        top5Matches.map(async (match) => {
            const app = appByCandidate.get(match.resume.candidate._id.toString());

            // Cache hit: explanation already saved in DB → reuse it
            if (app?.matchExplanation) {
                match.matchExplanation = app.matchExplanation;
                return;
            }

            // Cache miss: call Gemini LLM for a fresh explanation
            const text = await llmExplanation(
                match.resume.extractedText,
                job.description,
                job.title,
                job.requirements
            );
            match.matchExplanation = text;

            // Persist to DB so next call doesn't hit Gemini again
            if (app && text) {
                app.matchExplanation = text;
                await app.save();
            }
        })
    );

    return res.status(200).json(matches);
 }catch(err){
    console.error(err)
    res.status(500).json({message:"internal server error", err})
 }
};

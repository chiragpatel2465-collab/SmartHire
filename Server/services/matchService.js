import { generateEmbedding } from "./embeddingService.js";
import { cosineSimilarity } from "../utils/cosineSimilarity.js";

export const matchResumesToJob = async (job , resumes)=>{
    const jobText = `${job.title} ${job.description} ${job.requirements.join(" ")}`;
    const jobEmbedding = await generateEmbedding(jobText);
    const validResumes = resumes.filter(r => r.embedding && r.embedding.length > 0);
    const scored = validResumes.map(resume => ({
    resume,
    score: cosineSimilarity(jobEmbedding, resume.embedding),
    matchExplanation : "No Explaination Available",
    
}));
    return scored.sort((a, b) => b.score - a.score); 
}
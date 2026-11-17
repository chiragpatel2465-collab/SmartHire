import {ai} from "./embeddingService.js"
const llmExplanation = async (resumeText, jobDescription, jobTitle, requirements) => {
    const prompt = `You are a technical hiring assistant.
Compare this resume against the job below and explain the match in exactly 2 sentences: the first names the strongest concrete overlap in skills or experience, the second states the most significant gap or reason for the match/mismatch. Do not use generic praise. Return only the 2 sentences as plain text, nothing else.

JOB:
- Title: ${jobTitle}
- Description: ${jobDescription}
- Requirements: ${(requirements || []).join(", ")}

RESUME:
${resumeText}`;
 const candidateModels = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];

  for(const model of candidateModels){
    try{
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text.trim()||null;
  }catch(error){
    console.error(`Error in llmExplanation with model ${model}:`, error.message);
    return null;
  }
}
    
}
export { llmExplanation }
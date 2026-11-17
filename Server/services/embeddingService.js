import { GoogleGenAI } from "@google/genai";

export const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY 
});

export const generateEmbedding = async (text) => {
    if (!text || typeof text !== "string" || !text.trim()) {
        throw new Error("Text must be a non-empty string");
    }

    const result = await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: text.trim()
    });

    return result.embeddings[0].values; // array of numbers
};
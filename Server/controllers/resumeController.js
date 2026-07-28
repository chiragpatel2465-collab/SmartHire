import { PDFParse } from "pdf-parse";
import { Resume } from "../models/resume.js";
import { generateEmbedding } from "../services/embeddingService.js";

const uploadResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  const parser = new PDFParse({ data: req.file.buffer });
  const data = await parser.getText();
  const extractedText = data.text;
  const embedding = await generateEmbedding(extractedText);
  
  const resume = await Resume.findOneAndUpdate(
    { candidate: req.user.id },
    {
      candidate: req.user.id,
      originalName: req.file.originalname,
      extractedText: extractedText,
      fileSize: req.file.size,
      embedding : embedding
    },
    {
      new: true,
      upsert : true
    },
  );
    res.status(201).json({ message: "Resume uploaded successfully", resume });
};

const getResume = async (req, res) => {
    const resume = await Resume.findOne({ candidate: req.user.id });
    if(!resume){
        return res.status(404).json({ message: "Resume not found" });
    }
    res.status(200).json(resume);
};

export { uploadResume, getResume }; 

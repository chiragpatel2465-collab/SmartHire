import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    originalName: {
        type: String,
        required: [true, "Original file name required"]
    },
    extractedText: {
        type: String,
        required: [true, "Extracted text is required"]
    },
    fileSize: {
        type: Number,
        required: [true, "File size in bytes required"]
    },
    embedding: {
        type: [Number],
        default: []
    }
}, {
    timestamps: true
});

export const Resume = mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true
    },
    company: {
        type: String,
        required: [true, "Company is required"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Description is required"]
    },
    requirements: {
        type: [{type : String, trim : true}],
        default: []
    },
    location: {
        type: String,
        default: "Remote"
    },
    salaryRange: {
        min: { type: Number, min:0 },
        max: { type: Number, min:0}
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Posted by is required"]
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

export const Job = mongoose.model("Job", jobSchema);
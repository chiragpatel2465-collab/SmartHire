import mongoose from "mongoose";

const applicationSchema = mongoose.Schema({
    job :{
        type : mongoose.Schema.Types.ObjectId,
        required : true,
        ref : "Job"
    },
    candidate : {
        type : mongoose.Schema.Types.ObjectId,
        required : true,
        ref : "User"
    },
    status : {
        type : String,
        enum : ["applied" , "shortlisted" , "rejected"],
        default : "applied"
    },
    matchScore : {
        type : Number,
        min : 0,
        max : 100
    },
    matchExplanation : {
        type    : Object,
        default : null  
    }
},
{
    timestamps : true
})

applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

export const Application = mongoose.model("Application", applicationSchema);
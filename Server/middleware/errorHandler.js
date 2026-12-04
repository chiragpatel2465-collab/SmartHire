export const errorHandler = (err , req , res , next)=>{
   //Invalid ObjectId
   if(err.name === "CastError"){
    return res.status(400).json({message : "invalid Id Format"})
   }
   //Duplicate Key - compound index violation
   if(err.code === 11000){
   const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({message : `Duplicate value for ${field}`})
   }
   //Mongoose validation error
   if(err.name === "ValidationError"){
      const messages = Object.values(err.errors).map(err=>err.message)
    return res.status(400).json({message : messages})
   }

   //jwt errors
   if(err.name === "JsonWebTokenError"){
      return res.status(401).json({message : "Invalid token"});
      }
   if(err.name === "TokenExpiredError"){
      return res.status(401).json({message : "jwt token expired"});
   }

   //Everything else
   console.error(err);
    res.status(err.statusCode || 500).json({
      //send only a generic message in production for unexpected errors
        message: err.message || "Internal server error"
    });
   
}
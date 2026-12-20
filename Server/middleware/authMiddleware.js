import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/user.js";

export const protect = async (req, res, next) => {
    
    try{
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized - no token provided" });
    }

    const token = authHeader.split(" ")[1];
     if(!token){
       return res.status(401).json({ message: "Unauthorized - no token provided" });     
     }

     const decoded = verifyToken(token);  
     const user = await User.findById(decoded.id).select(
      "_id name email role accountStatus suspensionReason"
    ); 
    if (!user) {
      return res.status(401).json({ message: "User account not found" });
    }
    if (user.accountStatus === "Suspended") {
      return res.status(403).json({
        message: "Your account has been suspended.",
        accountStatus: user.accountStatus,
        suspensionReason: user.suspensionReason || "",
      });
    }
    req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Unauthorized - invalid or expired token" });
    }
};

export const restrictTo = (...roles) => {
    return (req, res, next) => {
        if(!req.user){
       return res.status(401).json({ message: "Unauthorized - invalid or expired token" });      
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden - you do not have permission to perform this action"});
        }
        next();
    };
};
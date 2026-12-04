import { verifyToken } from "../utils/jwt.js";

export const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized - no token provided" });
    }

    const token = authHeader.split(" ")[1];
     if(!token){
       return res.status(401).json({ message: "Unauthorized - no token provided" });     
     }

         try {
        req.user = verifyToken(token);
        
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
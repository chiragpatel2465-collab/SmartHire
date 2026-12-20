import jwt from "jsonwebtoken";
import "dotenv/config"

const generateToken = (userId, role, status) => {
    if(!process.env.JWT_SECRET){
        throw new Error("JWT SECRET is missing from environment variables")
    }
    if (!userId || !role) {
    throw new Error("User ID and role are required");
}
    return jwt.sign(
        { id: userId, role: role , accountStatus : status },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};

const verifyToken = (token) => {
    if(!token){
        throw new Error("token is missing")
    }
    return jwt.verify(token, process.env.JWT_SECRET);
};

export { generateToken, verifyToken };
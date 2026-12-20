import { generateToken } from "../utils/jwt.js";
import { User } from "../models/user.js";
import bcrypt from "bcryptjs";

// register user controller
const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all required fields" });
  }
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: "Email already in use" });
  }
  if (password.length < 8 || password.length > 128) {
    return res
      .status(400)
      .json({
        message:
          "Your password must contain a minimum of 8 and a maximum of 128 characters",
      });
  }
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.create({ name, email : normalizedEmail, password, role , accountStatus : "Active"});

  const token = generateToken(user._id, user.role , user.accountStatus);
  res.status(201).json({ token, user });
};

//login user controller
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide email and password" });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email : normalizedEmail });
  
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  if (password.length < 8 || password.length > 128) {

    return res
      .status(400)
      .json({
        message:
          "Your password must contain a minimum of 8 and a maximum of 128 characters",
      });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  
    if (user.accountStatus === "Suspended") {
      return res.status(403).json({
        message: "Your account is currently suspended.",
        accountStatus: user.accountStatus,
        suspensionReason: user.suspensionReason || "",
      });
    }
  const token = generateToken(user._id, user.role , user.accountStatus);
  res.status(200).json({ token, user });
};

//getme user controller
const getMe = (req, res) => {
  res.status(200).json({ user: req.user });
};

export { register, login, getMe };

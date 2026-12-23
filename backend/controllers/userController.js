import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "express-async-handler";
import { OAuth2Client } from "google-auth-library";
import bcrypt from "bcryptjs";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Name, email and password are required" });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters long" });
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res
      .status(409)
      .json({ message: "An account with this email already exists" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({ name, email, password: hashedPassword });

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    token: generateToken(user._id),
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    preferredRole: user.preferredRole,
    token: generateToken(user._id),
  });
});

export const getUserProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user.toJSON() });
});



const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleLogin = asyncHandler(async (req, res) => {
  const { tokenId } = req.body;

  if (!tokenId) {
    return res.status(400).json({ message: "Token ID is required" });
  }

  const ticket = await client.verifyIdToken({
    idToken: tokenId,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const { email_verified, email, name, sub: googleId } = ticket.getPayload();

  if (!email_verified) {
    res.status(401).json({ message: "Email not verified by Google" });
  }

  if (email_verified) {
    const user = await User.findOne({ email });
    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      } else {
        const newUser = await User.create({
          name,
          email,
          googleId,
          password: null,
        });
        res.status(200).json({
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          preferredRole: newUser.preferredRole,
          token: generateToken(newUser._id),
        });
      }
      if (newUser) {
        res.status(200).json({
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          preferredRole: newUser.preferredRole,
          token: generateToken(newUser._id),
        });
      }else{
        res.status(200);
        throw new Error("Could not process user creation or login via google");
      }
    }
  }
});

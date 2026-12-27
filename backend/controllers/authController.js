import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { createToken } from "../utils/createToken.js";

export const register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password)
    return res
      .status(400)
      .json({
        success: false,
        message: "Name, username, email and password are required.",
      });
  if (password.length < 8)
    return res
      .status(400)
      .json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();
  if (
    await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    })
  )
    return res
      .status(409)
      .json({ success: false, message: "Email or username is already taken." });
  const user = await User.create({
    name,
    username: normalizedUsername,
    email: normalizedEmail,
    password,
  });
  res
    .status(201)
    .json({
      success: true,
      token: createToken(user._id),
      user: user.toSafeObject(),
    });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res
      .status(400)
      .json({ success: false, message: "Email and password are required." });
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await user.comparePassword(password)))
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password." });
  res.json({
    success: true,
    token: createToken(user._id),
    user: user.toSafeObject(),
  });
});

export const getMe = asyncHandler(async (req, res) =>
  res.json({ success: true, user: req.user.toSafeObject() }),
);

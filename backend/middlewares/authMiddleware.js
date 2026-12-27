import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer "))
    return res
      .status(401)
      .json({ success: false, message: "Authentication required." });
  let decoded;
  try {
    decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token." });
  }
  const user = await User.findById(decoded.userId);
  if (!user)
    return res
      .status(401)
      .json({ success: false, message: "Account no longer exists." });
  req.user = user;
  next();
});
export default protect;

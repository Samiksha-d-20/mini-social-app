import User from "../models/User.js";
import Post from "../models/Post.js";
import asyncHandler from "../utils/asyncHandler.js";

const safeProfile = (user, viewerId) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  bio: user.bio,
  avatar: user.avatar,
  followersCount: user.followers.length,
  followingCount: user.following.length,
  isFollowing: viewerId
    ? user.followers.some((id) => id.equals(viewerId))
    : false,
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user)
    return res.status(404).json({ success: false, message: "User not found." });
  res.json({ success: true, user: safeProfile(user, req.user?._id) });
});

export const getUserPosts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).select("_id");
  if (!user)
    return res.status(404).json({ success: false, message: "User not found." });
  const posts = await Post.find({ author: user._id })
    .sort({ createdAt: -1 })
    .populate("author", "name username avatar")
    .populate("comments.user", "name username avatar")
    .populate("likes", "username");
  res.json({ success: true, posts });
});

export const toggleFollow = asyncHandler(async (req, res) => {
  if (req.params.userId === String(req.user._id))
    return res
      .status(400)
      .json({ success: false, message: "You cannot follow yourself." });
  const target = await User.findById(req.params.userId);
  if (!target)
    return res.status(404).json({ success: false, message: "User not found." });
  const alreadyFollowing = req.user.following.some((id) =>
    id.equals(target._id),
  );
  if (alreadyFollowing) {
    req.user.following.pull(target._id);
    target.followers.pull(req.user._id);
  } else {
    req.user.following.addToSet(target._id);
    target.followers.addToSet(req.user._id);
  }
  await Promise.all([req.user.save(), target.save()]);
  res.json({
    success: true,
    following: !alreadyFollowing,
    followersCount: target.followers.length,
    followingCount: req.user.following.length,
  });
});

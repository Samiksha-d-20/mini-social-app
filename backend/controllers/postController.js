import Post from "../models/Post.js";
import { cloudinary, configured } from "../config/cloudinary.js";
import asyncHandler from "../utils/asyncHandler.js";

const populatePost = (query) =>
  query
    .populate("author", "name username avatar")
    .populate("comments.user", "name username avatar")
    .populate("likes", "username");

export const getFeed = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    30,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
  );
  const [posts, total] = await Promise.all([
    populatePost(
      Post.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ),
    Post.countDocuments(),
  ]);
  res.json({
    success: true,
    posts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
});

export const createPost = asyncHandler(async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text && !req.file)
    return res
      .status(400)
      .json({
        success: false,
        message: "Add text or choose an image before posting.",
      });
  let imageUrl = "",
    imagePublicId = "";
  if (req.file) {
    if (!configured)
      return res
        .status(503)
        .json({
          success: false,
          message:
            "Image uploads are not configured. Add Cloudinary credentials to backend/.env.",
        });
    const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    const uploaded = await cloudinary.uploader.upload(dataUri, {
      folder: "mini-social-app",
      resource_type: "image",
    });
    imageUrl = uploaded.secure_url;
    imagePublicId = uploaded.public_id;
  }
  const post = await Post.create({
    author: req.user._id,
    text,
    imageUrl,
    imagePublicId,
  });
  const populated = await populatePost(Post.findById(post._id));
  res.status(201).json({ success: true, post: populated });
});

export const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post)
    return res.status(404).json({ success: false, message: "Post not found." });
  const index = post.likes.findIndex((id) => id.equals(req.user._id));
  const liked = index === -1;
  if (liked) post.likes.push(req.user._id);
  else post.likes.splice(index, 1);
  await post.save();
  res.json({ success: true, liked, likesCount: post.likes.length });
});

export const addComment = asyncHandler(async (req, res) => {
  const text = (req.body.text || "").trim();
  if (!text)
    return res
      .status(400)
      .json({ success: false, message: "Comment cannot be empty." });
  const post = await Post.findById(req.params.postId);
  if (!post)
    return res.status(404).json({ success: false, message: "Post not found." });
  post.comments.push({ user: req.user._id, text });
  await post.save();
  const populated = await populatePost(Post.findById(post._id));
  res.status(201).json({ success: true, post: populated });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post)
    return res.status(404).json({ success: false, message: "Post not found." });
  const comment = post.comments.id(req.params.commentId);
  if (!comment)
    return res
      .status(404)
      .json({ success: false, message: "Comment not found." });
  if (!comment.user.equals(req.user._id))
    return res
      .status(403)
      .json({
        success: false,
        message: "You can delete only your own comments.",
      });
  comment.deleteOne();
  await post.save();
  res.json({ success: true, message: "Comment deleted." });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post)
    return res.status(404).json({ success: false, message: "Post not found." });
  if (!post.author.equals(req.user._id))
    return res
      .status(403)
      .json({ success: false, message: "You can delete only your own posts." });
  if (post.imagePublicId && configured)
    await cloudinary.uploader
      .destroy(post.imagePublicId)
      .catch((error) =>
        console.error("Cloudinary cleanup failed:", error.message),
      );
  await post.deleteOne();
  res.json({ success: true, message: "Post deleted." });
});

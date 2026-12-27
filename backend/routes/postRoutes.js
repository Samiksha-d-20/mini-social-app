import { Router } from "express";
import {
  getFeed,
  createPost,
  toggleLike,
  addComment,
  deleteComment,
  deletePost,
} from "../controllers/postController.js";
import protect from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";
const router = Router();
router.get("/", getFeed);
router.post("/", protect, upload.single("image"), createPost);
router.post("/:postId/like", protect, toggleLike);
router.post("/:postId/comments", protect, addComment);
router.delete("/:postId/comments/:commentId", protect, deleteComment);
router.delete("/:postId", protect, deletePost);
export default router;

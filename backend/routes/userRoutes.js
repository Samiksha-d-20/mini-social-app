import { Router } from "express";
import {
  getProfile,
  getUserPosts,
  toggleFollow,
} from "../controllers/userController.js";
import protect from "../middlewares/authMiddleware.js";
const router = Router();
router.get("/:userId", protect, getProfile);
router.get("/:userId/posts", getUserPosts);
router.post("/:userId/follow", protect, toggleFollow);
export default router;

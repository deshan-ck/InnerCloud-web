import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllRead,
  getUnreadCount,
} from "../controllers/NotificationController.js";

const router = Router();

// Get my notifications
router.get("/", verifyToken, getMyNotifications);

// Get unread count
router.get("/unread-count", verifyToken, getUnreadCount);

// Mark notification as read
router.put("/:id/read", verifyToken, markAsRead);

// Mark all notifications as read
router.put("/read-all", verifyToken, markAllAsRead);

// Delete notification
router.delete("/:id", verifyToken, deleteNotification);

// Delete all read notifications
router.delete("/read-all", verifyToken, deleteAllRead);

export default router;

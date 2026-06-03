import { Router } from "express";
import {
  getAllUsers,
  getUserById,
  suspendUser,
  reactivateUser,
  createAdmin,
  changeUserRole,
  getDashboardStats,
  getAuditLogs,
} from "../controllers/AdminControllers.js";
import { verifyToken, requireAdmin } from "../middlewares/RoleMiddleware.js";

const adminRoutes = Router();

// All admin routes require authentication and admin role
adminRoutes.use(verifyToken);
adminRoutes.use(requireAdmin);

// Dashboard
adminRoutes.get("/stats", getDashboardStats);

// User Management
adminRoutes.get("/users", getAllUsers);
adminRoutes.get("/users/:userId", getUserById);
adminRoutes.post("/users/:userId/suspend", suspendUser);
adminRoutes.post("/users/:userId/reactivate", reactivateUser);
adminRoutes.post("/users/:userId/change-role", changeUserRole);

// Admin Management
adminRoutes.post("/create-admin", createAdmin);

// Audit Logs
adminRoutes.get("/audit-logs", getAuditLogs);

export default adminRoutes;

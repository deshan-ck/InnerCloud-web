import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Enhanced token verification middleware
 * Verifies JWT token and attaches user info including role to request
 */
export const verifyToken = (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) {
      console.log("No token found in cookies");
      return res.status(401).json({ error: "You are not authenticated!" });
    }

    jwt.verify(token, process.env.JWT_KEY, async (err, payload) => {
      if (err) {
        console.log("Token verification failed:", err.message);
        return res.status(403).json({ error: "Token is not valid!" });
      }

      req.userId = payload?.userId ? parseInt(payload.userId) : undefined;
      req.userEmail = payload?.email;
      req.userRole = payload?.role;
      next();
    });
  } catch (error) {
    console.log("Auth middleware error:", error);
    return res.status(401).json({ error: "You are not authenticated!" });
  }
};

/**
 * Middleware to require specific roles
 * Usage: requireRole(['ADMIN', 'FREELANCER'])
 */
export const requireRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // Get user from database to verify current role
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { role: true, accountStatus: true },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if account is active
      if (user.accountStatus !== "ACTIVE") {
        return res.status(403).json({
          error: "Your account is not active. Please contact support.",
        });
      }

      // Check if user has required role
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          error: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
        });
      }

      req.userRole = user.role;
      next();
    } catch (error) {
      console.error("Role verification error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
};

/**
 * Middleware to require ADMIN role
 */
export const requireAdmin = requireRole(["ADMIN"]);

/**
 * Middleware to require FREELANCER role
 */
export const requireFreelancer = requireRole(["FREELANCER"]);

/**
 * Middleware to require BUYER role
 */
export const requireBuyer = requireRole(["BUYER"]);

/**
 * Middleware to require either BUYER or FREELANCER (not admin)
 */
export const requireUser = requireRole(["BUYER", "FREELANCER"]);

/**
 * Middleware to check if user is the owner of a resource or an admin
 */
export const requireOwnerOrAdmin = (getUserIdFromResource) => {
  return async (req, res, next) => {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { role: true },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Admin can access everything
      if (user.role === "ADMIN") {
        return next();
      }

      // Get the resource owner ID using the provided function
      const resourceOwnerId = await getUserIdFromResource(req);

      // Check if user is the owner
      if (req.userId !== resourceOwnerId) {
        return res.status(403).json({
          error: "You don't have permission to access this resource",
        });
      }

      next();
    } catch (error) {
      console.error("Owner verification error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
};

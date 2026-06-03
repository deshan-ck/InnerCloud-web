import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import {
  updateFreelancerProfile,
  getFreelancerProfile,
  getMyFreelancerProfile,
  updateAvailability,
  getFreelancerStats,
  checkPortfolioCompletion,
} from "../controllers/FreelancerController.js";

const router = Router();

// Update freelancer profile
router.put("/profile", verifyToken, updateFreelancerProfile);

// Get my freelancer profile
router.get("/profile/me", verifyToken, getMyFreelancerProfile);

// Get public freelancer profile
router.get("/profile/:userId", getFreelancerProfile);

// Update availability
router.put("/availability", verifyToken, updateAvailability);

// Get freelancer stats
router.get("/stats", verifyToken, getFreelancerStats);

// Check portfolio completion
router.get("/portfolio-completion", verifyToken, checkPortfolioCompletion);

export default router;

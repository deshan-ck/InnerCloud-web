import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import multer from "multer";
import {
  updateFreelancerProfile,
  getFreelancerProfile,
  getMyFreelancerProfile,
  updateAvailability,
  getFreelancerStats,
  checkPortfolioCompletion,
  submitVerification,
} from "../controllers/FreelancerController.js";

const router = Router();

// Configure multer for verification document upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `verification-${Date.now()}-${file.originalname}`);
  },
});

const uploadDocument = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Update freelancer profile
router.put("/profile", verifyToken, updateFreelancerProfile);

// Get my freelancer profile
router.get("/profile/me", verifyToken, getMyFreelancerProfile);

// Submit seller verification documents
router.post(
  "/submit-verification",
  verifyToken,
  uploadDocument.single("document"),
  submitVerification
);

// Get public freelancer profile
router.get("/profile/:userId", getFreelancerProfile);

// Update availability
router.put("/availability", verifyToken, updateAvailability);

// Get freelancer stats
router.get("/stats", verifyToken, getFreelancerStats);

// Check portfolio completion
router.get("/portfolio-completion", verifyToken, checkPortfolioCompletion);


export default router;

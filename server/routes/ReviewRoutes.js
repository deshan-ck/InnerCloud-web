import { Router } from "express";
import { 
  submitReview,
  getGigReviews,
  getMyReviews,
  getFreelancerReviews,
  updateReview,
  deleteReview,
} from "../controllers/ReviewController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const reviewRoutes = Router();

// Submit review after order completion
reviewRoutes.post("/", verifyToken, submitReview);

// Get reviews given by current user
reviewRoutes.get("/my-reviews", verifyToken, getMyReviews);

// Get all reviews for a gig
reviewRoutes.get("/gig/:gigId", getGigReviews);

// Get reviews received by freelancer
reviewRoutes.get("/freelancer/:freelancerId", getFreelancerReviews);

// Update review
reviewRoutes.put("/:id", verifyToken, updateReview);

// Delete review
reviewRoutes.delete("/:id", verifyToken, deleteReview);

export default reviewRoutes;

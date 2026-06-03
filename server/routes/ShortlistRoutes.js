import { Router } from "express";
import { 
  generateShortlist,
  getShortlist,
  selectFreelancer,
  compareFreelancers,
} from "../controllers/ShortlistController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const shortlistRoutes = Router();

// Generate AI-powered shortlist for job request
shortlistRoutes.post("/:id/generate", verifyToken, generateShortlist);

// Get shortlisted freelancers
shortlistRoutes.get("/:id", verifyToken, getShortlist);

// Compare shortlisted freelancers
shortlistRoutes.get("/:id/compare", verifyToken, compareFreelancers);

// Select freelancer from shortlist
shortlistRoutes.post("/:id/select", verifyToken, selectFreelancer);

export default shortlistRoutes;

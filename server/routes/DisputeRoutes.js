import { Router } from "express";
import { 
  uploadEvidenceFiles,
  createDispute,
  getMyDisputes,
  getDisputeDetails,
  getAllDisputes,
  resolveDispute,
  closeDispute,
  updateDisputeStatus,
  respondToDispute,
  getFreelancerDisputes,
  getDisputeResponses,
} from "../controllers/DisputeController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const disputeRoutes = Router();

// Create dispute with evidence files
disputeRoutes.post("/", verifyToken, uploadEvidenceFiles, createDispute);

// Get disputes for current user
disputeRoutes.get("/my-disputes", verifyToken, getMyDisputes);

// Get all disputes (admin only)
disputeRoutes.get("/all", verifyToken, getAllDisputes);

// Get single dispute details
disputeRoutes.get("/:id", verifyToken, getDisputeDetails);

// Admin: Resolve dispute
disputeRoutes.post("/:id/resolve", verifyToken, resolveDispute);

// Close dispute (accept resolution)
disputeRoutes.post("/:id/close", verifyToken, closeDispute);

// Admin: Update dispute status
disputeRoutes.patch("/:id/status", verifyToken, updateDisputeStatus);

// ============ FREELANCER ROUTES ============

// Respond to dispute (freelancer)
disputeRoutes.post("/:id/respond", verifyToken, uploadEvidenceFiles, respondToDispute);

// Get freelancer disputes
disputeRoutes.get("/freelancer/disputes", verifyToken, getFreelancerDisputes);

// Get dispute responses
disputeRoutes.get("/:id/responses", verifyToken, getDisputeResponses);

export default disputeRoutes;

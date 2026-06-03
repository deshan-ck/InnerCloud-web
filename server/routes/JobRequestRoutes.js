import { Router } from "express";
import { 
  createJobRequest,
  uploadAttachments,
  getMyJobRequests,
  getAllPublishedJobRequests,
  getJobRequest,
  updateJobRequest,
  closeJobRequest,
  cancelJobRequest,
  publishJobRequest,
  deleteJobRequest,
  applyToJobRequest,
  withdrawApplicationFromJobRequest,
} from "../controllers/JobRequestController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const jobRequestRoutes = Router();

// Get all published job requests (for sellers)
jobRequestRoutes.get("/published", verifyToken, getAllPublishedJobRequests);

// Create job request with attachments
jobRequestRoutes.post("/", verifyToken, uploadAttachments, createJobRequest);

// Get buyer's job requests
jobRequestRoutes.get("/", verifyToken, getMyJobRequests);

// Get single job request
jobRequestRoutes.get("/:id", verifyToken, getJobRequest);

// Update job request
jobRequestRoutes.put("/:id", verifyToken, uploadAttachments, updateJobRequest);

// Publish job request (draft to open)
jobRequestRoutes.post("/:id/publish", verifyToken, publishJobRequest);

// Close job request
jobRequestRoutes.post("/:id/close", verifyToken, closeJobRequest);

// Cancel job request
jobRequestRoutes.put("/:id/cancel", verifyToken, cancelJobRequest);

// Delete job request
jobRequestRoutes.delete("/:id", verifyToken, deleteJobRequest);

// Apply to job request
jobRequestRoutes.post("/:id/apply", verifyToken, applyToJobRequest);

// Withdraw application from job request
jobRequestRoutes.delete("/:id/apply", verifyToken, withdrawApplicationFromJobRequest);

export default jobRequestRoutes;

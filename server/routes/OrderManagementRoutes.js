import { Router } from "express";
import { 
  uploadOrderFiles,
  uploadFiles,
  getOrderFiles,
  downloadFile,
  deleteFile,
  requestRevision,
  getRevisions,
  acceptDelivery,
  updateOrderStatus,
  getOrderDetails,
  acceptOrder,
  rejectOrder,
  uploadDeliveryFiles,
  uploadDelivery,
  respondToRevision,
  getFreelancerOrders,
  getDeliveryFiles,
  submitRequirements,
  extendReviewTime,
  startWork,
} from "../controllers/OrderManagementController.js";
import { verifyToken } from "../middlewares/AuthMiddleware.js";

const orderManagementRoutes = Router();

// Get order details with all relations
orderManagementRoutes.get("/:id/details", verifyToken, getOrderDetails);

// Upload files to order workspace
orderManagementRoutes.post("/:id/files", verifyToken, uploadOrderFiles, uploadFiles);

// Get all files for an order
orderManagementRoutes.get("/:id/files", verifyToken, getOrderFiles);

// Download a file
orderManagementRoutes.get("/files/:fileId/download", verifyToken, downloadFile);

// Delete a file
orderManagementRoutes.delete("/files/:fileId", verifyToken, deleteFile);

// Request revision
orderManagementRoutes.post("/:id/revisions", verifyToken, requestRevision);

// Get revisions for order
orderManagementRoutes.get("/:id/revisions", verifyToken, getRevisions);

// Accept delivery (buyer)
orderManagementRoutes.post("/:id/accept", verifyToken, acceptDelivery);

// Submit requirements (buyer) - uses uploadOrderFiles for attachment uploads
orderManagementRoutes.post("/:id/submit-requirements", verifyToken, uploadOrderFiles, submitRequirements);

// Extend review time (buyer)
orderManagementRoutes.post("/:id/extend-review-time", verifyToken, extendReviewTime);

// Update order status (freelancer)
orderManagementRoutes.patch("/:id/status", verifyToken, updateOrderStatus);

// ============ FREELANCER ROUTES ============

// Accept order (freelancer)
orderManagementRoutes.post("/:id/accept-order", verifyToken, acceptOrder);

// Reject order (freelancer)
orderManagementRoutes.post("/:id/reject-order", verifyToken, rejectOrder);

// Start working on order (freelancer)
orderManagementRoutes.post("/:id/start-work", verifyToken, startWork);

// Upload delivery (freelancer)
orderManagementRoutes.post("/:id/delivery", verifyToken, uploadDeliveryFiles, uploadDelivery);

// Respond to revision (freelancer)
orderManagementRoutes.post("/revisions/:id/respond", verifyToken, respondToRevision);

// Get freelancer orders
orderManagementRoutes.get("/freelancer/orders", verifyToken, getFreelancerOrders);

// Get delivery files for an order
orderManagementRoutes.get("/:id/deliveries", verifyToken, getDeliveryFiles);

export default orderManagementRoutes;

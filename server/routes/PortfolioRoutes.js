import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import {
  uploadPortfolioFiles,
  createPortfolioItem,
  getMyPortfolio,
  getPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  verifyPortfolio,
  getAllPortfolioItems,
} from "../controllers/PortfolioController.js";

const router = Router();

// Create portfolio item (with file uploads)
router.post("/", verifyToken, uploadPortfolioFiles, createPortfolioItem);

// Get my portfolio
router.get("/my-portfolio", verifyToken, getMyPortfolio);

// Get portfolio item details
router.get("/:id", verifyToken, getPortfolioItem);

// Update portfolio item
router.put("/:id", verifyToken, uploadPortfolioFiles, updatePortfolioItem);

// Delete portfolio item
router.delete("/:id", verifyToken, deletePortfolioItem);

// Verify/reject portfolio item (admin only)
router.put("/:id/verify", verifyToken, verifyPortfolio);

// Get all portfolio items (admin only)
router.get("/admin/all", verifyToken, getAllPortfolioItems);

export default router;

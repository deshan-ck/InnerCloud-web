import { Router } from "express";
import {
  addGig,
  checkGigOrder,
  editGig,
  getGigData,
  getUserAuthGigs,
  searchGigs,
  addReview,
  toggleFavorite,
  getFavorites,
  getFavoriteIds,
} from "../controllers/GigsController.js";
import multer from "multer";
import { verifyToken } from "../middlewares/RoleMiddleware.js";

const upload = multer({ dest: "uploads/" });

export const gigRoutes = Router();

gigRoutes.post("/add", verifyToken, upload.array("images"), addGig);
gigRoutes.get("/get-user-gigs", verifyToken, getUserAuthGigs);
gigRoutes.get("/get-gig-data/:gigId", getGigData);
gigRoutes.put("/edit-gig/:gigId", verifyToken, upload.array("images"), editGig);
gigRoutes.get("/search-gigs", searchGigs);
gigRoutes.post("/add-review", verifyToken, addReview);
gigRoutes.get("/check-gig-order/:gigId", verifyToken, checkGigOrder);
gigRoutes.post("/add-review/:gigId", verifyToken, addReview);
gigRoutes.post("/toggle-favorite/:gigId", verifyToken, toggleFavorite);
gigRoutes.get("/get-favorites", verifyToken, getFavorites);
gigRoutes.get("/get-favorite-ids", verifyToken, getFavoriteIds);
